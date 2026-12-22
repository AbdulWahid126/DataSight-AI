import io
import re
from collections import OrderedDict
from threading import Lock
import numpy as np
import pandas as pd

# Bounded in-memory DataFrame cache keyed by (user_id, dataset_id).
# On cache miss (e.g. server restart), routers re-download the CSV from Supabase Storage.
_MAX_CACHED_DATASETS = 32
_CACHE_LOCK = Lock()
_DATASET_CACHE: OrderedDict[tuple[str, str], tuple[pd.DataFrame, str]] = OrderedDict()

_DATE_HINT_RE = re.compile(
    r"^(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})"
)


def _auto_parse_dates(df: pd.DataFrame) -> pd.DataFrame:
    """Safely convert string columns that clearly represent dates to datetime64."""
    for col in df.columns:
        if pd.api.types.is_object_dtype(df[col]) or pd.api.types.is_string_dtype(df[col]):
            sample = df[col].dropna().astype(str).str.strip()
            if len(sample) == 0:
                continue
            head = sample.head(50)
            date_like_ratio = head.apply(lambda v: bool(_DATE_HINT_RE.match(v))).mean()
            if date_like_ratio >= 0.8:
                parsed = pd.to_datetime(df[col], errors="coerce")
                if parsed.notna().mean() >= 0.8:
                    df[col] = parsed
    return df


def parse_csv_bytes(raw_bytes: bytes) -> tuple[bool, pd.DataFrame | str]:
    """Read CSV bytes into a pandas DataFrame (UTF-8 with latin1 fallback)."""
    try:
        try:
            df = pd.read_csv(io.BytesIO(raw_bytes), encoding="utf-8")
        except UnicodeDecodeError:
            df = pd.read_csv(io.BytesIO(raw_bytes), encoding="latin1")

        if df.empty or len(df.columns) == 0:
            return False, "The uploaded CSV file is empty."

        df = _auto_parse_dates(df)
        return True, df
    except pd.errors.EmptyDataError:
        return False, "The uploaded file is empty or corrupted."
    except pd.errors.ParserError:
        return False, "The uploaded file is not a valid CSV or is corrupted."
    except Exception as e:
        return False, f"Error processing file: {str(e)}"


def _json_safe_value(value):
    if value is None:
        return None
    if isinstance(value, (pd.Timestamp, np.datetime64)):
        return pd.Timestamp(value).strftime("%Y-%m-%d")
    if isinstance(value, float) and (np.isnan(value) or np.isinf(value)):
        return None
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        f = float(value)
        return None if (np.isnan(f) or np.isinf(f)) else f
    if isinstance(value, (np.bool_,)):
        return bool(value)
    return value


def build_summary_and_preview(df: pd.DataFrame) -> tuple[dict, list[dict]]:
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns

    summary = {
        "total_rows": int(len(df)),
        "total_columns": int(len(df.columns)),
        "columns": df.columns.tolist(),
        "missing_values": int(df.isnull().sum().sum()),
        "numeric_columns": int(len(numeric_cols)),
        "categorical_columns": int(len(categorical_cols)),
        "memory_usage_mb": round(float(df.memory_usage(deep=True).sum() / (1024 * 1024)), 2),
        "duplicate_rows": int(df.duplicated().sum()),
    }

    preview_df = df.head(10)
    preview: list[dict] = []
    for row in preview_df.to_dict(orient="records"):
        preview.append({str(k): _json_safe_value(v) for k, v in row.items()})

    return summary, preview


def cache_dataset(user_id: str, dataset_id: str, df: pd.DataFrame, filename: str) -> None:
    key = (user_id, dataset_id)
    with _CACHE_LOCK:
        _DATASET_CACHE[key] = (df, filename)
        _DATASET_CACHE.move_to_end(key)
        while len(_DATASET_CACHE) > _MAX_CACHED_DATASETS:
            _DATASET_CACHE.popitem(last=False)


def get_cached_dataset(user_id: str, dataset_id: str) -> tuple[pd.DataFrame | None, str | None]:
    key = (user_id, dataset_id)
    with _CACHE_LOCK:
        entry = _DATASET_CACHE.get(key)
        if entry is None:
            return None, None
        _DATASET_CACHE.move_to_end(key)
        return entry


def evict_dataset(user_id: str, dataset_id: str) -> None:
    key = (user_id, dataset_id)
    with _CACHE_LOCK:
        _DATASET_CACHE.pop(key, None)


def evict_user_datasets(user_id: str) -> None:
    with _CACHE_LOCK:
        keys = [k for k in _DATASET_CACHE if k[0] == user_id]
        for k in keys:
            _DATASET_CACHE.pop(k, None)

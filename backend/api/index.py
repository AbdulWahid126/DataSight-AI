import os
import sys

# Ensure backend/ root is importable on Vercel serverless runtime
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

# Matplotlib cache must live in writable /tmp on Vercel
os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
os.environ.setdefault("MPLBACKEND", "Agg")

from app.main import app  # noqa: E402, F401

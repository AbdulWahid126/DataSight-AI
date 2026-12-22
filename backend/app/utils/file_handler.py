ALLOWED_EXTENSIONS = {"csv"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def validate_upload_metadata(filename: str | None, size_bytes: int, max_bytes: int) -> tuple[bool, str]:
    if not filename:
        return False, "No file selected."
    if not allowed_file(filename):
        return False, "Invalid file type. Only .csv files are allowed."
    if size_bytes == 0:
        return False, "The uploaded CSV file is empty."
    if size_bytes > max_bytes:
        limit_mb = max_bytes // (1024 * 1024)
        return False, f"File exceeds the {limit_mb}MB limit."
    return True, "Valid file"

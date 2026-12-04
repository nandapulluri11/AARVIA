import io
from pathlib import Path
import re
import uuid
import zipfile
import xml.etree.ElementTree as ET
from pypdf import PdfReader

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx"}
ALLOWED_MIME_BY_EXT = {
    ".pdf": {"application/pdf", "application/octet-stream"},
    ".txt": {"text/plain", "application/octet-stream"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/octet-stream",
    },
}


class FileValidationError(ValueError):
    """Raised when an uploaded file fails type, signature, or extraction checks."""


def sanitize_display_filename(raw_name: str | None) -> str:
    base = Path(raw_name or "document.txt").name
    cleaned = re.sub(r"[^A-Za-z0-9._ -]", "_", base).strip(" .")
    return (cleaned or "document")[:200]


def validate_and_extract_text(
    raw_bytes: bytes,
    raw_filename: str | None,
    content_type: str | None,
    max_bytes: int,
    max_chars: int,
) -> tuple[str, str, str, str]:
    """
    Validate file extension, magic bytes/content, and extract normalized text safely.
    Returns (safe_display_name, ext_without_dot, normalized_mime, extracted_text).
    """
    if not raw_bytes:
        raise FileValidationError("Uploaded file is empty.")
    if len(raw_bytes) > max_bytes:
        raise FileValidationError(f"File exceeds maximum allowed size of {max_bytes} bytes.")

    safe_name = sanitize_display_filename(raw_filename)
    ext = Path(safe_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise FileValidationError("Unsupported file type. Only PDF, TXT, and DOCX are allowed.")

    mime = (content_type or "application/octet-stream").split(";")[0].strip().lower()
    if mime and mime not in ALLOWED_MIME_BY_EXT[ext]:
        raise FileValidationError("File MIME type does not match supported V1 formats.")

    if ext == ".txt":
        if b"\x00" in raw_bytes:
            raise FileValidationError("Binary content is not allowed in TXT files.")
        try:
            text = raw_bytes.decode("utf-8-sig")
        except UnicodeDecodeError as exc:
            raise FileValidationError("TXT file must be valid UTF-8 text.") from exc
        normalized_mime = "text/plain"

    elif ext == ".pdf":
        if not raw_bytes.lstrip().startswith(b"%PDF-"):
            raise FileValidationError("Invalid PDF signature.")
        try:
            reader = PdfReader(io.BytesIO(raw_bytes))
            pages = [(page.extract_text() or "") for page in reader.pages[:50]]
            text = "\n".join(pages)
        except Exception as exc:
            raise FileValidationError("Corrupted or unreadable PDF document.") from exc
        normalized_mime = "application/pdf"

    else:  # .docx
        if not raw_bytes.startswith(b"PK"):
            raise FileValidationError("Invalid DOCX archive signature.")
        try:
            with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
                if "word/document.xml" not in zf.namelist():
                    raise FileValidationError("DOCX missing word/document.xml.")
                xml_bytes = zf.read("word/document.xml")
                if b"<!DOCTYPE" in xml_bytes.upper() or b"<!ENTITY" in xml_bytes.upper():
                    raise FileValidationError("Unsafe XML declarations are not permitted in DOCX.")
                root = ET.fromstring(xml_bytes)
                text_parts = [elem.text for elem in root.iter() if elem.tag.endswith("}t") and elem.text]
                text = " ".join(text_parts)
        except FileValidationError:
            raise
        except Exception as exc:
            raise FileValidationError("Corrupted or unreadable DOCX document.") from exc
        normalized_mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    normalized_text = re.sub(r"\s+", " ", text).strip()
    if not normalized_text:
        raise FileValidationError("Document contains no extractable text.")

    return safe_name, ext.lstrip("."), normalized_mime, normalized_text[:max_chars]


def store_private_file(storage_dir: str, ext: str, raw_bytes: bytes) -> str:
    root = Path(storage_dir).resolve()
    root.mkdir(parents=True, exist_ok=True)
    storage_key = f"{uuid.uuid4()}.{ext}"
    dest = (root / storage_key).resolve()
    if not dest.is_relative_to(root):
        raise FileValidationError("Invalid storage path.")
    dest.write_bytes(raw_bytes)
    return storage_key


def delete_private_file(storage_dir: str, storage_key: str) -> None:
    root = Path(storage_dir).resolve()
    target = (root / Path(storage_key).name).resolve()
    if target.is_relative_to(root) and target.exists() and target.is_file():
        target.unlink()

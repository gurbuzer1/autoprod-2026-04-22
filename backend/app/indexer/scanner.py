import hashlib
import os
from pathlib import Path
from typing import Any

SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build"}

EXTENSION_LANGUAGE: dict[str, str] = {
    ".py": "python",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".js": "javascript",
    ".jsx": "javascript",
    ".go": "go",
    ".rs": "rust",
    ".java": "java",
    ".rb": "ruby",
}


def _sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def scan_directory(root: str) -> list[dict[str, Any]]:
    root_path = Path(root).resolve()
    results: list[dict[str, Any]] = []

    for dirpath, dirnames, filenames in os.walk(root_path):
        # Prune skipped directories in-place
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]

        for filename in filenames:
            # Skip minified JS
            if filename.endswith(".min.js"):
                continue

            ext = Path(filename).suffix.lower()
            if ext not in EXTENSION_LANGUAGE:
                continue

            abs_path = os.path.join(dirpath, filename)
            try:
                size_bytes = os.path.getsize(abs_path)
                checksum = _sha256(abs_path)
                rel_path = str(Path(abs_path).relative_to(root_path))
                results.append(
                    {
                        "path": rel_path,
                        "abs_path": abs_path,
                        "language": EXTENSION_LANGUAGE[ext],
                        "size_bytes": size_bytes,
                        "checksum": checksum,
                    }
                )
            except (OSError, PermissionError):
                continue

    return results

#!/usr/bin/env python3
"""Generate data/materials.json from the GEC-Sem-3 subject folders."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "data" / "materials.json"

SUBJECTS = [
    {"id": "DS", "name": "Data Structures", "code": "BE03000081"},
    {"id": "DBMS", "name": "Database Management System", "code": "BE03000091"},
    {"id": "DF", "name": "Digital Fundamentals", "code": "BE03000071"},
    {"id": "PS", "name": "Probability and Statistics", "code": "BE03000251"},
    {"id": "PCE", "name": "Professional Communication & Ethics", "code": "BE03000051"},
    {"id": "IC", "name": "Indian Constitution", "code": "BE03000061"},
]

SKIP_EXTENSIONS = {".exe", ".o", ".out", ".obj", ".a", ".so", ".dylib", ".tmp", ".log"}
SYLLABUS_CODES = {s["code"].lower() for s in SUBJECTS}


def infer_category(rel_path: str, filename: str) -> str:
    low_path = rel_path.lower()
    low_name = filename.lower()
    stem = Path(filename).stem.lower()

    if stem in SYLLABUS_CODES or "syllabus" in low_name:
        return "Syllabus"
    if "formula" in low_path or "normal-table" in low_name or "statistics-packet" in low_name:
        return "Formula"
    if "summer-" in low_name or "winter-" in low_name or "imp_ques" in low_path:
        return "Exam Paper"
    if "assignment" in low_name:
        return "Assignment"
    if "pbl" in low_path or "pbl" in low_name:
        return "PBL"
    if "practical" in low_path or "lab manual" in low_name or low_name == "p1.xlsx":
        return "Practical"
    if low_name in {"book.pdf", "digital principles and applications.pdf"}:
        return "Book"
    return "Notes"


def clean_title(filename: str) -> str:
    stem = Path(filename).stem
    title = re.sub(r"[_]+", " ", stem)
    title = re.sub(r"\s+", " ", title).strip()
    return title


def build_manifest() -> dict:
    items: list[dict] = []
    subject_counts: dict[str, int] = {s["id"]: 0 for s in SUBJECTS}

    for subj in SUBJECTS:
        subj_dir = ROOT / subj["id"]
        if not subj_dir.is_dir():
            continue

        for file_path in sorted(subj_dir.rglob("*")):
            if not file_path.is_file():
                continue
            ext = file_path.suffix.lower()
            if ext in SKIP_EXTENSIONS:
                continue

            rel_posix = file_path.relative_to(ROOT).as_posix()
            url_path = "/".join(quote(part) for part in file_path.relative_to(ROOT).parts)
            category = infer_category(rel_posix, file_path.name)
            size_bytes = file_path.stat().st_size

            items.append(
                {
                    "id": rel_posix,
                    "subject": subj["id"],
                    "subjectName": subj["name"],
                    "subjectCode": subj["code"],
                    "title": clean_title(file_path.name),
                    "filename": file_path.name,
                    "relPath": rel_posix,
                    "url": url_path,
                    "ext": ext.lstrip(".") or "file",
                    "category": category,
                    "sizeBytes": size_bytes,
                }
            )
            subject_counts[subj["id"]] += 1

    return {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "semester": "B.E. Semester 3 · Computer Engineering",
        "institution": "GEC Rajkot · GTU (2025–26)",
        "subjects": [
            {**s, "count": subject_counts.get(s["id"], 0)} for s in SUBJECTS
        ],
        "items": items,
    }


def main() -> None:
    manifest = build_manifest()
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(manifest['items'])} items across {len(manifest['subjects'])} subjects -> {OUT_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

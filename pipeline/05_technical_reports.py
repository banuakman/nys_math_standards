"""Step 2b-1: add the Grades 3-8 ELA and Mathematics technical reports to data/manifest.json.

www.nysed.gov could not be reached from the pipeline machines (the server omits its
intermediate TLS certificate, and the proxy refuses the device shell), so the files were
downloaded by hand in a browser into data/raw/technical-reports/. This script only
records them: URL, local path, page count, size, SHA-256.

Run it after pipeline/01_download.py, which rewrites the manifest. It replaces any
existing technical_report entries, so it is safe to re-run.

Usage:
  python3 -I pipeline/05_technical_reports.py
"""
import hashlib, json, os

import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
TR_DIR = os.path.join("data", "raw", "technical-reports")
INDEX_URL = "https://www.nysed.gov/state-assessment/grades-3-8-technical-information-and-reports"
BASE = "https://www.nysed.gov/sites/default/files/programs/state-assessment/"
DOWNLOAD_DATE = "2026-11-30"

# year -> (file name, link text on the index page or None if the file is not linked there)
REPORTS = {
    2016: ("3-8-technical-report-2016w.pdf", None),
    2017: ("3-8-technical-report-2017.pdf", "NYS Testing Program 2017: ELA and Mathematics Grades 3-8 Technical Report"),
    2018: ("3-8-technical-report-2018w.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2018 Technical Report"),
    2019: ("3-8-technical-report-2019w.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2019 Technical Report"),
    2021: ("3-8-technical-report-2021w.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2021 Technical Report"),
    2022: ("3-8-technical-report-2022w.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2022 Technical Report"),
    2023: ("3-8-technical-report-2023w.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2023 Technical Report"),
    2024: ("ei-ela-math-technical-report-2024.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2024 Technical Report"),
    2025: ("ei-ela-math-technical-report-2025.pdf", "NYS Grades 3-8 English Language Arts and Mathematics: 2025 Technical Report"),
}
NOTES = {
    2016: "Not linked on the index page (checked 2026-11-30). The URL follows the other years' "
          "pattern and the server returned the file.",
    2018: "The index page's '2018 Standards Review Report' link points to this same file.",
}
MISSING = {
    2026: "No 2026 technical report on the index page (checked 2026-11-30); "
          "ei-ela-math-technical-report-2026.pdf returned 404.",
}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    with open(MANIFEST) as f:
        manifest = json.load(f)
    files = [e for e in manifest["files"] if e.get("document_type") != "technical_report"]
    for year, (name, link_text) in sorted(REPORTS.items()):
        local = os.path.join(TR_DIR, name)
        path = os.path.join(ROOT, local)
        with pdfplumber.open(path) as pdf:
            pages = len(pdf.pages)
        entry = {
            "year": year,
            "document_type": "technical_report",
            "grades_covered": "3-8",
            "link_text": link_text,
            "index_url": INDEX_URL,
            "source_url": BASE + name,
            "local_file": local,
            "page_count": pages,
            "sha256": sha256(path),
            "bytes": os.path.getsize(path),
            "download_date": DOWNLOAD_DATE,
            "download_method": "by hand in a browser",
            "opens": True,
        }
        if year in NOTES:
            entry["note"] = NOTES[year]
        files.append(entry)
    for year, note in MISSING.items():
        files.append({
            "year": year, "document_type": "technical_report", "grades_covered": "3-8",
            "link_text": None, "index_url": INDEX_URL, "source_url": None, "local_file": None,
            "page_count": None, "sha256": None, "download_date": None, "opens": False,
            "note": note,
        })
    manifest["files"] = files
    with open(MANIFEST, "w") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=True)
        f.write("\n")
    print(f"technical_report entries: {len(REPORTS)} files + {len(MISSING)} missing")


if __name__ == "__main__":
    main()

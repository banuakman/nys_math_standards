"""Fail if any .json file under data/ does not parse.

Usage: python3 -I pipeline/check_json.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def main():
    files, bad = [], []
    for dirpath, dirnames, filenames in os.walk(DATA):
        dirnames[:] = sorted(d for d in dirnames if d != "raw")  # data/raw is gitignored PDFs
        for name in sorted(filenames):
            if name.endswith(".json"):
                path = os.path.join(dirpath, name)
                files.append(path)
                try:
                    with open(path, encoding="utf-8") as f:
                        json.load(f)
                except (OSError, ValueError) as e:
                    bad.append(f"{os.path.relpath(path, ROOT)}: {e}")
    for path in files:
        print("checked " + os.path.relpath(path, ROOT))
    for b in bad:
        print("FAIL " + b)
    if not files:
        print("FAIL no JSON files found under data/")
        sys.exit(1)
    print(f"{len(files)} JSON files; {'all parse' if not bad else f'{len(bad)} do not parse'}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()

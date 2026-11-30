"""Fail if a blocked name appears in any file tracked by git.

The names come from the NAME_BLOCKLIST environment variable (in CI, the repository
secret of the same name), one per line or comma-separated. Matching ignores case.
Matches are reported by file and line only; the name itself is never printed.
If NAME_BLOCKLIST is not set, the check prints a warning and passes.

Usage: NAME_BLOCKLIST="..." python3 -I pipeline/check_blocklist.py
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    raw = os.environ.get("NAME_BLOCKLIST", "")
    names = [n.strip() for n in re.split(r"[,\n]", raw) if n.strip()]
    if not names:
        warning = "NAME_BLOCKLIST is not set; skipping the name check."
        # GitHub Actions shows ::warning:: lines as annotations on the run.
        print(f"::warning::{warning}" if os.environ.get("GITHUB_ACTIONS") else f"WARNING {warning}")
        sys.exit(0)

    pattern = re.compile("|".join(re.escape(n) for n in names), re.IGNORECASE)
    files = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, check=True,
                           capture_output=True).stdout.decode("utf-8").split("\0")
    hits, scanned = [], 0
    for rel in filter(None, files):
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            continue
        scanned += 1
        with open(path, "rb") as f:
            text = f.read().decode("utf-8", errors="replace")
        if pattern.search(rel):
            hits.append(f"{rel}: in the file path")
        for n, line in enumerate(text.splitlines(), 1):
            if pattern.search(line):
                hits.append(f"{rel}:{n}")
    for h in hits:
        print("FAIL blocked name found at " + h)
    print(f"{scanned} tracked files scanned for {len(names)} blocked name(s); "
          f"{'none found' if not hits else f'{len(hits)} match(es)'}")
    sys.exit(1 if hits else 0)


if __name__ == "__main__":
    main()

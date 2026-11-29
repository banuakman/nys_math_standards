"""Step 1a: collect English Grade 7 links from the NYSED index page, download each once.

Usage:
  python3 -I pipeline/01_download.py list      # parse index, print links (no PDF downloads)
  python3 -I pipeline/01_download.py download  # download missing files, write data/manifest.json

URLs are taken from the page as printed (resolved against the page URL), never constructed.
"""
import hashlib, json, os, re, sys, time, datetime, urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_URL = "https://www.nysedregents.org/ei/ei-math.html"
RAW = os.path.join(ROOT, "data", "raw")
INDEX_CACHE = os.path.join(RAW, "ei-math.html")
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
PAUSE_SECONDS = 3
UA = "nys-math-question-bank-audit/0.1 (research; polite single download)"


class Tree(HTMLParser):
    """Builds a nested list tree: each <li> node = {'text': direct text, 'links': [(href, text)], 'children': [...]}"""
    def __init__(self):
        super().__init__()
        self.root = {"text": "", "links": [], "children": []}
        self.stack = [self.root]
        self.in_a = None

    def handle_starttag(self, tag, attrs):
        if tag == "li":
            node = {"text": "", "links": [], "children": []}
            self.stack[-1]["children"].append(node)
            self.stack.append(node)
        elif tag == "a":
            self.in_a = [dict(attrs).get("href"), ""]

    def handle_endtag(self, tag):
        if tag == "li" and len(self.stack) > 1:
            self.stack.pop()
        elif tag == "a" and self.in_a:
            href, text = self.in_a
            if href:
                self.stack[-1]["links"].append((href, " ".join(text.split())))
            self.in_a = None

    def handle_data(self, data):
        if self.in_a is not None:
            self.in_a[1] += data
        else:
            self.stack[-1]["text"] += data


def doc_type(link_text, href):
    t = link_text.lower()
    if "educator guide" in t or "guide" in t:
        return "educator_guide"
    if "scoring" in t:
        return "scoring_materials"
    if "item map" in t or "map" in t:
        return "item_map"
    if "annotated" in t or "released" in t or "sample" in t or re.fullmatch(r"grade 7", t):
        return "released_questions"
    return "unknown:" + link_text


def collect(html):
    p = Tree(); p.feed(html)
    out = []

    def walk(node, year=None, grade_ctx=None):
        txt = " ".join(node["text"].split())
        m = re.match(r"^(20\d\d)\b", txt)
        if m:
            year = int(m.group(1))
        g = re.match(r"^Grades? ([\d\-–]+)", txt)
        if g:
            grade_ctx = txt
        for href, ltext in node["links"]:
            if year is None or not href.lower().endswith(".pdf"):
                continue
            ctx = grade_ctx or ""
            is_g7 = ctx.startswith("Grade 7") or ltext.startswith("Grade 7") or "Grade 7" in ltext
            is_3_8 = "3-8" in ltext or "3–8" in ltext
            if is_g7 or is_3_8:
                out.append({"year": year, "link_text": ltext, "context": ctx,
                            "grades": "7" if is_g7 and not is_3_8 else "3-8",
                            "document_type": doc_type(ltext, href),
                            "source_url": urljoin(INDEX_URL, href)})
        for c in node["children"]:
            walk(c, year, grade_ctx)
    walk(p.root)
    return out


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def page_count(path):
    from pypdf import PdfReader
    return len(PdfReader(path).pages)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "list"
    os.makedirs(RAW, exist_ok=True)
    if not os.path.exists(INDEX_CACHE):
        with open(INDEX_CACHE, "wb") as f:
            f.write(fetch(INDEX_URL))
    links = collect(open(INDEX_CACHE, encoding="utf-8", errors="replace").read())
    if mode == "list":
        for l in links:
            print(l["year"], l["document_type"], l["grades"], "|", l["context"], "|", l["link_text"], "|", l["source_url"])
        print(len(links), "links")
        return
    old = {}
    if os.path.exists(MANIFEST):
        old = {e["source_url"]: e for e in json.load(open(MANIFEST))["files"]}
    entries, seen = [], set()
    for l in links:
        url = l["source_url"]
        if url in seen:
            continue
        seen.add(url)
        name = f'{l["year"]}_{url.rsplit("/", 1)[-1]}'
        path = os.path.join(RAW, name)
        downloaded = old.get(url, {}).get("download_date")
        if not os.path.exists(path):
            print("GET", url, flush=True)
            try:
                data = fetch(url)
            except Exception as ex:
                print("  FAILED:", repr(ex), flush=True)
                entries.append({"year": l["year"], "document_type": l["document_type"],
                                "grades_covered": l["grades"], "link_text": l["link_text"],
                                "source_url": url, "local_file": None, "page_count": None,
                                "sha256": None, "download_date": None, "opens": False,
                                "download_error": repr(ex)})
                time.sleep(PAUSE_SECONDS)
                continue
            with open(path, "wb") as f:
                f.write(data)
            downloaded = datetime.date.today().isoformat()
            time.sleep(PAUSE_SECONDS)
        sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
        try:
            pages, opens, err = page_count(path), True, None
        except Exception as e:
            pages, opens, err = None, False, repr(e)
        e = {"year": l["year"], "document_type": l["document_type"], "grades_covered": l["grades"],
             "link_text": l["link_text"], "source_url": url, "local_file": f"data/raw/{name}",
             "page_count": pages, "sha256": sha, "bytes": os.path.getsize(path),
             "download_date": downloaded or datetime.date.today().isoformat(), "opens": opens}
        if err:
            e["open_error"] = err
        entries.append(e)
    json.dump({"index_url": INDEX_URL, "note": "English editions only; URLs copied from the index page.",
               "files": entries}, open(MANIFEST, "w"), indent=2)
    print(len(entries), "entries written to", MANIFEST)


if __name__ == "__main__":
    main()

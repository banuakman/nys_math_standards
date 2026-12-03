"""Step 3 Part A: build data/standards.json from the NYS Next Generation Mathematics
Learning Standards (P-12) PDF.

Reads data/raw/standards/nys-next-generation-mathematics-p-12-standards.pdf (saved by hand;
www.nysed.gov is not reachable from the pipeline) and extracts:
  - every Grade 7 standard and lettered sub-standard (PDF pages 90-96), and
  - the Grade 6 standards that the data needs (NY-6.SP, PDF pages 86-88): every NY-6 code printed
    in data/items.json or data/operational_items.json, every NY-6 code the crosswalk points to,
    and their parent standards.

Each page has two columns. The left column holds the standard statements, numbered "1." and
lettered "a."; the right column holds "Coherence:" cross-references, "e.g.," examples and "Note:"
text. The description keeps the statement plus the examples and notes, as printed; the
Coherence cross-references are not part of a standard and are left out.

A few descriptions contain stacked fractions that the text layer cannot read in order
(e.g. "fract2io n"). Those are replaced by a transcription made from the rendered page
(TRANSCRIBED below); each such record says so in transcription_note.

short_description is a plain one-sentence summary written for this project (SHORT below).
It is not NYSED's wording and is labelled as a summary in the JSON.

former_standards lists the three Common Core standards that were tested before 2023 and are no
longer in Grade 7 (decision 18: 7.SP.1, 7.SP.2, 6.SP.4), each with a one-sentence summary
written for this project (FORMER_SHORT below; moved here from 07_operational_report.py on
2026-12-03). Their full Common Core text is ccss_text in data/crosswalk.json.

Run: python3 -I pipeline/08_standards.py
"""
import json
import os
import re

import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, "data", "raw", "standards", "nys-next-generation-mathematics-p-12-standards.pdf")
PDF_URL = ("https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/"
           "nys-next-generation-mathematics-p-12-standards.pdf")
OUT = os.path.join(ROOT, "data", "standards.json")

PAGES = {7: range(90, 97), 6: range(86, 89)}
COL_SPLIT = 465          # default x0 of the right-hand column; set per page from where "Coherence:" etc. start
RIGHT_MARKERS = ("Coherence:", "e.g.,", "Note:", "Notes:")
STOP = ("Within-Grade Connections", "Connecting the Standards", "Note on Fluency", "Linked Navigation")
DOMAIN_NAMES = {}        # filled from the page headings, e.g. "EE" -> "Expressions, Equations, and Inequalities"

# Grade 6 codes to keep (printed in the data, crosswalk targets, and their parents).
GRADE6_KEEP = {"NY-6.SP.2", "NY-6.SP.3", "NY-6.SP.5", "NY-6.SP.5a", "NY-6.SP.5b", "NY-6.SP.5c", "NY-6.SP.6", "NY-6.SP.7",
               "NY-6.SP.8", "NY-6.SP.8a", "NY-6.SP.8b"}

# Former standards (decision 18): Common Core codes tested before 2023 and no longer in Grade 7.
# One-sentence summaries written for this project, not NYSED's wording.
FORMER_SHORT = {
    "6.SP.4": ("Display numerical data in dot plots, histograms, and box plots.", 6),
    "7.SP.1": ("Understand random sampling and why representative samples support inferences.", 7),
    "7.SP.2": ("Use random samples to draw inferences about a population and gauge variation.", 7),
}

# Text-layer garbles from stacked fractions, transcribed from the rendered PDF page.
TRANSCRIBED = {
    "NY-6.SP.8a": ("Develop a uniform probability model by assigning equal probability to all outcomes, and use "
                   "the model to determine probabilities of simple events. e.g., The probability of rolling a "
                   "six-sided fair number cube and landing on a 2 is 1/6. The probability of landing on an even "
                   "number is 3/6."),
    "NY-6.SP.8b": ("Develop a probability model (which may not be uniform) by observing frequencies in data "
                   "generated from a chance process. e.g., Find the approximate probability that a spinning penny "
                   "will land heads up or that a tossed paper cup will land open-end down. Do the outcomes for the "
                   "spinning penny appear to be equally likely based on the observed frequencies?"),
    "NY-7.RP.1": ("Compute unit rates associated with ratios of fractions. e.g., If a person walks 1/2 mile in "
                  "each 1/4 hour, compute the rate as the complex fraction (1/2)/(1/4) miles per hour, "
                  "equivalently 2 miles per hour with 2 being the unit rate. Note: Problems may include ratios of "
                  "lengths, areas, and other quantities measured in like or different units, including across "
                  "measurement systems."),
    "NY-7.NS.2b": ("Understand that integers can be divided, provided that the divisor is not zero, and every "
                   "quotient of integers (with non-zero divisor) is a rational number. If p and q are integers, "
                   "then –(p/q) = (–p)/q = p/(–q). Interpret quotients of rational numbers by describing "
                   "real-world contexts."),
    "NY-7.NS.2c": "Apply properties of operations as strategies to multiply and divide rational numbers.",
    "NY-7.NS.3": ("Solve real-world and mathematical problems involving the four operations with rational "
                  "numbers. Note: Computations with rational numbers extend the rules for manipulating fractions "
                  "to complex fractions limited to (a/b)/(c/d) where a, b, c, and d are integers and b, c, and "
                  "d ≠ 0."),
    "NY-7.EE.3": ("Solve multi-step real-world and mathematical problems posed with positive and negative "
                  "rational numbers in any form (whole numbers, fractions, and decimals), using tools "
                  "strategically. Apply properties of operations to calculate with numbers in any form; convert "
                  "between forms as appropriate. Assess the reasonableness of answers using mental computation "
                  "and estimation strategies. e.g., • If a woman making $25 an hour gets a 10% raise, she will "
                  "make an additional 1/10 of her salary an hour, or $2.50, for a new salary of $27.50. • If you "
                  "want to place a towel bar 9 3/4 inches long in the center of a door that is 27 1/2 inches "
                  "wide, you will need to place the bar about 9 inches from each edge; this estimate can be used "
                  "as a check on the exact computation."),
}

# One plain sentence each, at most 20 words. A summary for this project, not the official wording.
SHORT = {
    "NY-7.RP.1": "Find unit rates when the ratios involve fractions.",
    "NY-7.RP.2": "Recognize and represent proportional relationships between two quantities.",
    "NY-7.RP.2a": "Decide whether two quantities are proportional.",
    "NY-7.RP.2b": "Find the constant of proportionality in tables, graphs, equations, diagrams, and words.",
    "NY-7.RP.2c": "Write an equation for a proportional relationship.",
    "NY-7.RP.2d": "Explain what a point on a proportional graph means, especially (0, 0) and (1, r).",
    "NY-7.RP.3": "Solve multistep ratio and percent problems such as tax, tips, discounts, and percent change.",
    "NY-7.NS.1": "Add and subtract rational numbers and show it on a number line.",
    "NY-7.NS.1a": "Describe situations where opposite quantities combine to make zero.",
    "NY-7.NS.1b": "Understand adding rational numbers as distance and direction on a number line.",
    "NY-7.NS.1c": "Understand subtraction as adding the opposite and distance as absolute value of a difference.",
    "NY-7.NS.1d": "Use properties of operations to add and subtract rational numbers.",
    "NY-7.NS.2": "Multiply and divide rational numbers.",
    "NY-7.NS.2a": "Understand the rules for multiplying signed numbers and interpret products in context.",
    "NY-7.NS.2b": "Understand dividing integers and where the negative sign can go in a quotient.",
    "NY-7.NS.2c": "Use properties of operations to multiply and divide rational numbers.",
    "NY-7.NS.2d": "Convert a fraction to a decimal by long division; decimals terminate or repeat.",
    "NY-7.NS.3": "Solve real-world problems using all four operations with rational numbers.",
    "NY-7.EE.1": "Add, subtract, factor, and expand linear expressions with rational coefficients.",
    "NY-7.EE.2": "Rewrite expressions in different forms to show how quantities are related.",
    "NY-7.EE.3": "Solve multi-step problems with rational numbers in any form and check answers by estimating.",
    "NY-7.EE.4": "Write and solve simple equations and inequalities for word problems.",
    "NY-7.EE.4a": "Solve word problems with equations like px + q = r and p(x + q) = r.",
    "NY-7.EE.4b": "Solve word problems with inequalities like px + q > r and graph the solutions.",
    "NY-7.G.1": "Solve scale drawing problems, including actual lengths and areas.",
    "NY-7.G.2": "Draw triangles from given angles or sides and decide if the triangle is unique.",
    "NY-7.G.3": "Describe the cross-sections from slicing prisms and pyramids parallel or perpendicular to the base.",
    "NY-7.G.4": "Use the area and circumference formulas for circles to solve problems.",
    "NY-7.G.5": "Use angle relationships to write and solve equations for an unknown angle.",
    "NY-7.G.6": "Solve area, surface area, and volume problems for figures made of triangles, trapezoids, and prisms.",
    "NY-7.SP.1": "Make and read box plots, find the interquartile range, and identify outliers.",
    "NY-7.SP.3": "Judge informally how much two data distributions overlap.",
    "NY-7.SP.4": "Compare two populations using measures of center and variability.",
    "NY-7.SP.8": "Find probabilities of compound events using lists, tables, tree diagrams, and simulation.",
    "NY-7.SP.8a": "Understand a compound event's probability as the fraction of outcomes where it occurs.",
    "NY-7.SP.8b": "Represent sample spaces for compound events and identify the outcomes in an event.",
    "NY-7.SP.8c": "Design and use a simulation to estimate compound event frequencies.",
    "NY-6.SP.2": "Understand that a quantitative data set has a center, spread, and overall shape.",
    "NY-6.SP.3": "Know a measure of center summarizes data in one number and variation describes spread.",
    "NY-6.SP.5": "Summarize quantitative data sets in relation to their context.",
    "NY-6.SP.5a": "Report the number of observations in a data set.",
    "NY-6.SP.5b": "Describe what was measured, how it was measured, and its units.",
    "NY-6.SP.5c": "Find range and measures of center and describe patterns and unusual values.",
    "NY-6.SP.6": "Understand probability as a number from 0 to 1 that shows how likely an event is.",
    "NY-6.SP.7": "Estimate a simple event's probability from long-run relative frequency, and predict frequencies.",
    "NY-6.SP.8": "Build a probability model for simple events and compare it to observed frequencies.",
    "NY-6.SP.8a": "Use a model with equally likely outcomes to find probabilities of simple events.",
    "NY-6.SP.8b": "Build a probability model from frequencies observed in data from a chance process.",
}


def lines_of(words):
    """Group words into lines by their top coordinate."""
    out = []
    for w in sorted(words, key=lambda w: (round(w["top"]), w["x0"])):
        if out and abs(out[-1]["top"] - w["top"]) < 3:
            out[-1]["words"].append(w)
        else:
            out.append({"top": w["top"], "words": [w]})
    for ln in out:
        ln["words"].sort(key=lambda w: w["x0"])
        ln["x0"] = ln["words"][0]["x0"]
        ln["text"] = " ".join(w["text"] for w in ln["words"])
    return out


def clean(s):
    s = re.sub(r"\s+", " ", s).strip()
    return s


def parse_grade(pdf, grade):
    """Return standards (in page order) for one grade."""
    recs, current, domain, cluster, cluster_lines = [], None, None, None, None
    for pno in PAGES[grade]:
        page = pdf.pages[pno - 1]
        words = [w for w in page.extract_words() if w["top"] > 40]   # skip the running header
        split = min([w["x0"] for w in words if w["text"] in RIGHT_MARKERS and w["x0"] > 300] or [COL_SPLIT]) - 2
        left = lines_of([w for w in words if w["x0"] < split])
        right = lines_of([w for w in words if w["x0"] >= split])
        skip = []                                     # [top, bottom) ranges of connection paragraphs and footer
        page_recs = []
        for ln in left:
            t = ln["text"]
            if any(t.startswith(s) for s in STOP):
                if not skip or skip[-1][1] is not None:
                    skip.append([ln["top"], None])
                current = None
                continue
            if skip and skip[-1][1] is None and not re.match(rf"NY-{grade}\.[A-Z]+\b", t):
                continue
            m = re.match(rf"^(NY-{grade})\.([A-Z]+)\s+(.+)$", t)
            if m:                                     # domain heading line
                if skip and skip[-1][1] is None:
                    skip[-1][1] = ln["top"]
                domain = m.group(2)
                DOMAIN_NAMES[domain] = m.group(3).strip()
                cluster_lines, current = [], None
                continue
            m_num = re.match(r"^(\d+)([a-h])?\.\s+(.*)$", t)
            m_let = re.match(r"^([a-h])\.\s+(.*)$", t)
            if m_num and ln["x0"] < 50:
                if cluster_lines is not None:
                    cluster, cluster_lines = clean(" ".join(cluster_lines)), None
                num, letter = m_num.group(1), m_num.group(2)
                code = f"NY-{grade}.{domain}.{num}"
                current = {"code": code + (letter or ""), "parent_code": code if letter else None, "num": num,
                           "domain_code": domain, "cluster_heading": cluster, "text": [m_num.group(3)],
                           "notes": [], "source_page": pno, "top": ln["top"]}
                recs.append(current)
                page_recs.append(current)
            elif m_let and ln["x0"] < 70 and current is not None:
                base = current["code"] if current["parent_code"] is None else current["parent_code"]
                current = {"code": base + m_let.group(1), "parent_code": base, "num": None,
                           "domain_code": domain, "cluster_heading": cluster, "text": [m_let.group(2)],
                           "notes": [], "source_page": pno, "top": ln["top"]}
                recs.append(current)
                page_recs.append(current)
            elif cluster_lines is not None:
                cluster_lines.append(t)
            elif current is not None:
                current["text"].append(t)
        # right column: examples and notes, assigned to the last standard starting at or above the line
        in_coherence = False
        for ln in right:
            if any(a - 1 <= ln["top"] < (b if b is not None else page.height) for a, b in skip):
                continue
            t = ln["text"]
            owner = None
            for r in page_recs:
                if r["top"] <= ln["top"] + 4:
                    owner = r
            if owner is None:
                if recs and recs[-1] not in page_recs:    # continuation from the previous page
                    owner = recs[-1]
                else:
                    continue
            if "Coherence:" in t or re.fullmatch(r"(NY-\S+|→|AI-\S+|\s)+", t):
                in_coherence = True
                continue
            if re.match(r"^(e\.g\.,|Note|Notes:|•)", t):
                in_coherence = False
            if in_coherence:
                continue
            owner["notes"].append(t)
    for r in recs:
        r["description"] = clean(" ".join(r["text"] + r["notes"]))
    return recs


def main():
    out = []
    with pdfplumber.open(PDF) as pdf:
        for grade in (7, 6):
            for r in parse_grade(pdf, grade):
                if grade == 6 and r["code"] not in GRADE6_KEEP:
                    continue
                desc, note = r["description"], None
                if r["code"] in TRANSCRIBED:
                    desc = TRANSCRIBED[r["code"]]
                    note = ("Stacked fractions in this standard do not read in order from the PDF text layer; "
                            "the description was transcribed from the rendered page.")
                out.append({
                    "code": r["code"],
                    "grade": grade,
                    "parent_code": r["parent_code"],
                    "domain_code": r["domain_code"],
                    "domain_name": DOMAIN_NAMES[r["domain_code"]],
                    "cluster_heading": r["cluster_heading"],
                    "description": desc,
                    "short_description": SHORT[r["code"]],
                    "short_description_is_summary": True,
                    "source_pdf_url": PDF_URL,
                    "source_page": r["source_page"],
                    "transcription_note": note,
                })
    missing = sorted(set(SHORT) - {r["code"] for r in out})
    assert not missing, f"standards not found in the PDF: {missing}"
    for r in out:
        assert len(r["short_description"].split()) <= 20, r["code"]
    former = [{
        "code": code,
        "framework": "CCSS",
        "grade": grade,
        "domain_code": "SP",
        "domain_name": DOMAIN_NAMES["SP"],
        "short_description": text,
        "short_description_is_summary": True,
    } for code, (text, grade) in sorted(FORMER_SHORT.items(), key=lambda kv: (-kv[1][1], kv[0]))]
    doc = {
        "about": ("NYS Next Generation Mathematics Learning Standards: every Grade 7 standard, plus the Grade 6 "
                  "standards that released or operational items map to (directly or through the crosswalk). "
                  "description is the text as printed (statement, examples and notes; Coherence references "
                  "left out). short_description is a one-sentence summary written for this project, not "
                  "NYSED's wording. source_page is the PDF page number. former_standards are the Common Core "
                  "standards tested before 2023 that are no longer in Grade 7 (decision 18), with a short_description "
                  "written for this project; their full Common Core text is ccss_text in data/crosswalk.json."),
        "source_pdf_url": PDF_URL,
        "standards": out,
        "former_standards": former,
    }
    with open(OUT, "w") as f:
        json.dump(doc, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"{len(out)} standards ({sum(r['grade'] == 7 for r in out)} Grade 7), {len(former)} former -> {OUT}")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
check_comparison.py - the Week 12 checker. DO NOT EDIT: the grader runs its own copy over your files.

    python tests/check_comparison.py          # from inside week-12/
    python tests/check_comparison.py --json   # machine-readable, for the grading pipeline

What it checks (18 checks):

    A1-A3    app/: source files with the six reason codes; app/ and lowcode/ clean; lowcode/: an
             export or a README saying why there is none
    E1-E3    evidence/: the baseline, the code build at desktop and narrow width, the low-code build
    L1-L12   lab-report.md: setup, the baseline, the contract, the code build, the low-code build,
             T1-T8 on both sides, the effort, the security review, the matrix, the comparison prompt
             and its claims, the recommendation, the reflection

It never runs your code, never opens your low-code builder and never talks to an assistant. It
reads files, in any language. A clean run is the floor, not the grade.

Verdicts:
    PASS   the check found what it was looking for
    FAIL   the content is there but wrong, or not enough of it
    ERROR  it could not check: a file, a folder or a section is missing

Exit codes: 0 = no FAIL and no ERROR - 1 = at least one FAIL or ERROR - 3 = wrong directory.
Standard library only.
"""

import argparse
import json
import os
import re
import struct
import sys

APP = "app"
LOWCODE = "lowcode"
EVIDENCE = "evidence"
REPORT = "lab-report.md"

MAX_APP_MB = 10
MIN_IMAGE_BYTES = 3000
WORDS_MIN, WORDS_MAX = 80, 150
RECOMMEND_MIN, NO_EXPORT_MIN, ANSWER_MIN, CLAIMS_MIN = 40, 15, 50, 3

REASON_CODES = ("invalid_time", "past_time", "too_long", "room_blocked", "overlap", "available")
# README section 3.5: the expected result of each case, by its reason code (T8: the data unchanged).
EXPECTED = {"T1": "available", "T2": "overlap", "T3": "room_blocked", "T4": "invalid_time",
            "T5": "too_long", "T6": "past_time", "T7": "available", "T8": "unchanged"}

IMPLEMENTATION_PROMPT = ("Act as a software engineering assistant. Implement the Smart Campus availability contract "
                         "in [environment]. Keep all six acceptance criteria unchanged. Use fictional data only. "
                         "Separate deterministic booking rules from presentation. Explain limitations and provide "
                         "tests. Do not invent successful test results.")
COMPARISON_PROMPT = ("Compare these code-based and low-code implementations against the same requirements and test "
                     "evidence. Assess correctness, maintainability, portability, cost, and security. Identify "
                     "unsupported assumptions. For each risk, provide the observable evidence needed to verify it. "
                     "Do not treat a platform as secure merely because it is low-code.")

IGNORED_DIRS = (".git", ".bolt", ".vscode", ".idea", "__pycache__", "node_modules", "dist", "build", "coverage",
                "venv", ".venv", "env", "target", ".gradle", ".pytest_cache", ".mypy_cache")
IGNORED_FILES = (".gitkeep", ".DS_Store")
CODE_EXT = (".py", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".java", ".kt", ".go", ".rs", ".cs", ".cpp", ".cc",
            ".c", ".h", ".hpp", ".rb", ".php", ".swift", ".dart", ".vue", ".svelte", ".html")
SECRET_LITERALS = re.compile(r"\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|\bAIza[0-9A-Za-z_-]{30,}|\bgh[pousr]_[A-Za-z0-9]{30,}|"
                             r"\bAKIA[0-9A-Z]{16}\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bxox[baprs]-[A-Za-z0-9-]{20,}")

STARTS = ("week-11", "week-10", "week-08", "new")
VERDICTS = {"pass": "PASS", "fail": "FAIL", "simulated": "SIMULATED", "not run": "NOT RUN", "not-run": "NOT RUN"}
SIMULATED_WORDS = re.compile(r"simulat|mock|fake|hard-?coded|by hand|pretend", re.I)
LABELS = {"confirmed": "confirmed", "plausible": "plausible", "unverified": "plausible", "unsupported": "unsupported"}
RESULTS = ("ok", "issue", "n/a")
KINDS = ("measured", "impression")
SECURITY_ROWS = ("input validation", "permissions", "secrets", "connector", "dependency", "safe manual")
MATRIX_ROWS = ("functional tests", "build and repair time", "customization", "security controls",
               "versioning", "ongoing cost")
SELECTED = {"code-based": "code-based", "code based": "code-based", "low-code": "low-code", "low code": "low-code",
            "no-code": "low-code", "no code": "low-code"}

TITLES = {
    "A1": "app/: source files with the six reason codes",
    "A2": "app/ and lowcode/ are clean: no .env, dependencies, nested .git or keys; app/ under %d MB" % MAX_APP_MB,
    "A3": "lowcode/: an export, or a README saying why there is none",
    "E1": "evidence/: a real baseline screenshot (baseline.png)",
    "E2": "evidence/: the code build at desktop and narrow width (code-desktop, code-narrow)",
    "E3": "evidence/: a real screenshot of the low-code build (lowcode-...)",
    "L1": "report 1: starting point, baseline commit, stack, builder, assistant, model",
    "L2": "report 2: version, booking data, expected behaviour, the existing checks",
    "L3": "report 3: user story, SC1-SC6 for both builds, inputs and outputs",
    "L4": "report 4: three parts in app/ files, run commands, the prompt as sent, files decided",
    "L5": "report 5: a free plan, the configuration, what it cannot do, what is simulated",
    "L6": "report 6: T1-T8 on both sides, expected as in the README, honest verdicts",
    "L7": "report 7: minutes per phase, counts as in 6, review and versioning, measured and impression",
    "L8": "report 8: six security rows on both builds, own systems only",
    "L9": "report 9.1: the six-row matrix, N/8 as in 6, build and repair time as in 7.1",
    "L10": "report 9.2-9.3: the comparison prompt as sent, the answer, %d+ claims labelled" % CLAIMS_MIN,
    "L11": "report 9.4: the recommendation, %d+ words" % RECOMMEND_MIN,
    "L12": "report 10: the reflection, %d-%d words, naming a test case" % (WORDS_MIN, WORDS_MAX),
}
ORDER = list(TITLES)

# --------------------------------------------------------------------------- small helpers


class Results:
    def __init__(self):
        self.rows = []

    def add(self, cid, verdict, message):
        self.rows.append({"id": cid, "title": TITLES[cid], "verdict": verdict, "message": message})

    def counts(self):
        return {v: sum(1 for r in self.rows if r["verdict"] == v) for v in ("PASS", "FAIL", "ERROR")}


def read(path):
    try:
        return open(path, encoding="utf-8", errors="replace").read()
    except (OSError, TypeError):
        return None


def rel(path):
    return path.replace(os.sep, "/") if path else path


def walk_files(root):
    if not os.path.isdir(root):
        return
    for here, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in IGNORED_DIRS)
        for name in sorted(files):
            if name not in IGNORED_FILES:
                yield os.path.join(here, name)


def norm(text):
    text = (text or "").replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    text = re.sub(r"[‐-―]", "-", text)
    return re.sub(r"\s+", " ", text).strip()


def image_info(path):
    """(width, height) for a real PNG or JPEG, else None."""
    try:
        data = open(path, "rb").read()
    except OSError:
        return None
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) > 24:
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
                i += 2
                continue
            length = struct.unpack(">H", data[i + 2:i + 4])[0]
            if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return (w, h)
            i += 2 + length
    return None


# --------------------------------------------------------------------------- lab-report.md parsing

# "yes / no" is not a marker here: it is roomBlocked's type in 3.3. Section 8's answer is read on its own.
PLACEHOLDER = re.compile(r"\(paste here\)|\(write here[^)]*\)|^<.*>$|code-based / low-code|^\s*#\?\s*$", re.I)


def sections(text):
    """{'1': body, '9.1': body, ...} - split on the numbered '## N.' and '### N.M' headings."""
    out, current = {}, None
    for line in text.splitlines():
        m = re.match(r"^#{2,3}\s+(\d+(?:\.\d+)?)[.\s]", line)
        if m:
            current = m.group(1)
            out[current] = []
            top = current.split(".")[0]
            if top != current:
                out.setdefault(top, [])
        elif current is not None:
            out[current].append(line)
            top = current.split(".")[0]
            if top != current:
                out[top].append(line)
    return {k: "\n".join(v) for k, v in out.items()}


def table_rows(body):
    rows, lines = [], [l.strip() for l in (body or "").splitlines()]
    for i, line in enumerate(lines):
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if all(re.match(r"^:?-{2,}:?$", c) for c in cells if c) and any(cells):
            continue
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        if nxt.startswith("|") and re.match(r"^\|[\s:|-]+\|?$", nxt):
            continue
        rows.append(cells)
    return rows


def clean_cell(cell):
    return re.sub(r"<!--.*?-->", "", cell or "").strip().strip("*`").strip()


def keyed(body):
    """{first cell, lower case: row} for a table keyed by its first column."""
    return {clean_cell(r[0]).lower(): r for r in table_rows(body) if r}


def row_for(rows, key):
    return next((v for k, v in rows.items() if k.startswith(key)), None)


def useful(cell):
    cell = clean_cell(cell)
    return bool(cell) and not PLACEHOLDER.search(cell)


def filled(rows, key, cols):
    """True when the row starting with `key` has useful cells in every column of `cols`."""
    r = row_for(rows, key)
    return bool(r) and len(r) > max(cols) and all(useful(r[c]) for c in cols)


def words_in(cell):
    return len(re.findall(r"[^\W_]+", clean_cell(cell)))


def blocks(body):
    return re.findall(r"```[^\n]*\n(.*?)```", body or "", re.S)


def strip_comments(body):
    return re.sub(r"<!--.*?-->", " ", body or "", flags=re.S)


def word_count(body):
    body = strip_comments(body)
    body = re.sub(r"```.*?```", " ", body, flags=re.S)
    body = "\n".join(l for l in body.splitlines() if not l.lstrip().startswith((">", "|", "#")))
    return len(re.findall(r"[^\W_]+(?:['’-][^\W_]+)*", body))


def after_marker(body, marker="Write below this line"):
    return body.split(marker, 1)[1] if marker in (body or "") else (body or "")


def as_int(cell):
    m = re.match(r"^\s*(\d+)\s*(?:min(?:utes?)?)?\s*$", clean_cell(cell), re.I)
    return int(m.group(1)) if m else None


def real_block(text, lines=1):
    text = (text or "").strip()
    return bool(text) and not PLACEHOLDER.search(text) and len([l for l in text.splitlines() if l.strip()]) >= lines


def verdict_of(cell):
    return VERDICTS.get(clean_cell(cell).lower())


def names_app_file(cell):
    """True when the cell names a file that exists in app/ (src/booking.ts, booking.ts:14, ./ui.js)."""
    names = set(os.path.relpath(p, APP).replace(os.sep, "/") for p in walk_files(APP))
    bases = set(os.path.basename(n) for n in names)
    for tok in re.findall(r"[\w./-]+\.[A-Za-z0-9]{1,5}\b", clean_cell(cell)):
        tok = tok.lstrip("./")
        if tok.startswith("app/"):
            tok = tok[4:]
        if tok in names or os.path.basename(tok) in bases or any(n.endswith("/" + tok) for n in names):
            return True
    return False


def prompt_sent(block, prompt, slot=None):
    """True when the block holds the deck's prompt unchanged; `slot` ([environment]) must be filled in."""
    have = norm(block).lower()
    if slot:
        if slot in have:
            return False
        head, tail = norm(prompt).lower().split(slot)
        i = have.find(head)
        return i >= 0 and have.find(tail, i + len(head) + 2) >= 0
    return norm(prompt).lower() in have


# --------------------------------------------------------------------------- A, E: the folders


def check_folders(res, measured):
    files = list(walk_files(APP))
    measured["app_files"] = len(files)
    source = [p for p in files if p.lower().endswith(CODE_EXT) and os.path.getsize(p) < 2 * 1024 * 1024]
    if not files:
        res.add("A1", "ERROR", "app/ is empty or missing - bring your project over in Part 0")
    elif not source:
        res.add("A1", "FAIL", "app/ holds no source files")
    else:
        text = "\n".join(read(p) or "" for p in source)
        lack = [c for c in REASON_CODES if not re.search(r"['\"`]%s['\"`]" % c, text)]
        res.add("A1", "FAIL" if lack else "PASS", "no reason code %s in app/ as a quoted string (README section 3.3)"
                % ", ".join(lack) if lack else "%d source files, all six reason codes" % len(source))

    probs, size = [], 0
    for root in (APP, LOWCODE):
        if not os.path.isdir(root):
            continue
        for here, dirs, names in os.walk(root):
            for d in list(dirs):
                if d in ("node_modules", "venv", ".venv", ".git", "target", ".gradle"):
                    probs.append("%s/%s must not be committed" % (rel(here), d))
                    dirs.remove(d)
                elif d in IGNORED_DIRS:
                    dirs.remove(d)
            for n in names:
                p = os.path.join(here, n)
                if n == ".env" or (n.startswith(".env.") and n not in (".env.example", ".env.sample")):
                    probs.append("%s must not be committed" % rel(p))
                try:
                    if root == APP:
                        size += os.path.getsize(p)
                    if os.path.getsize(p) < 2 * 1024 * 1024 and SECRET_LITERALS.search(read(p) or ""):
                        probs.append("a key-like string in %s" % rel(p))
                except OSError:
                    pass
    if size > MAX_APP_MB * 1024 * 1024:
        probs.append("app/ is %.1f MB - source, config and docs only" % (size / 1048576.0))
    if not files:
        res.add("A2", "ERROR", "nothing to check until app/ holds the code build")
    else:
        res.add("A2", "FAIL" if probs else "PASS", "; ".join(probs[:4]) if probs else "clean")

    low = list(walk_files(LOWCODE))
    exports = [p for p in low if not os.path.basename(p).lower().startswith("readme")]
    note = next((p for p in low if os.path.basename(p).lower().startswith("readme")), None)
    if not low:
        res.add("A3", "ERROR", "lowcode/ is empty - the export, or a README.md saying why none exists (Part 4)")
    elif exports:
        res.add("A3", "PASS", "%d export file(s), e.g. %s" % (len(exports), rel(exports[0])))
    else:
        n = word_count(read(note))
        res.add("A3", "PASS" if n >= NO_EXPORT_MIN else "FAIL", "no export, %s says why" % rel(note) if n >= NO_EXPORT_MIN
                else "%s: say in %d+ words why the builder has no export (found %d)" % (rel(note), NO_EXPORT_MIN, n))

    def shots(pattern):
        if not os.path.isdir(EVIDENCE):
            return [], []
        found = [os.path.join(EVIDENCE, n) for n in sorted(os.listdir(EVIDENCE))
                 if re.match(pattern, n, re.I) and n.lower().endswith((".png", ".jpg", ".jpeg"))]
        return found, [p for p in found if os.path.getsize(p) >= MIN_IMAGE_BYTES and image_info(p)]

    for cid, pattern, name in (("E1", r"^baseline\.", "evidence/baseline.png"),
                               ("E3", r"^lowcode[-_]", "evidence/lowcode-....png")):
        found, good = shots(pattern)
        if good:
            res.add(cid, "PASS", rel(good[0]) + (" (+%d more)" % (len(good) - 1) if len(good) > 1 else ""))
        else:
            res.add(cid, "FAIL", "%s is not a real PNG or JPEG screenshot" % rel(found[0]) if found else "no " + name)
    lack = []
    for which in ("desktop", "narrow"):
        found, good = shots(r"^code[-_]%s\." % which)
        if not good:
            lack.append("%s is not a real screenshot" % rel(found[0]) if found else "no evidence/code-%s.png" % which)
    res.add("E2", "FAIL" if lack else "PASS", "; ".join(lack) if lack else "desktop and narrow screenshots")


# --------------------------------------------------------------------------- L: the report


def check_setup(res, measured, sec):
    rows = keyed(sec.get("1", ""))
    need = (("starting point", "the starting point"), ("baseline commit", "the baseline commit"),
            ("code-based stack", "the code-based stack"), ("low-code builder", "the low-code builder"),
            ("assistant", "the assistant"), ("its exact model", "the exact model"), ("where the code", "where it ran"))
    lacking = [say for key, say in need if not filled(rows, key, (1,))]
    start = clean_cell(row_for(rows, "starting point")[1]).lower() if filled(rows, "starting point", (1,)) else ""
    measured["starting_point"] = start if start in STARTS else None
    if start and useful(start) and start not in STARTS:
        lacking.append("the starting point as " + ", ".join(STARTS))
    base = clean_cell(row_for(rows, "baseline commit")[1]) if filled(rows, "baseline commit", (1,)) else ""
    m = re.search(r"\b[0-9a-f]{7,40}\b", base)
    measured["baseline_commit"] = m.group(0) if m else None
    if base and not m:
        lacking.append("the baseline commit as a hash")
    res.add("L1", "FAIL" if lacking else "PASS", "section 1 needs: " + ", ".join(lacking) if lacking else "setup recorded")


def check_baseline(res, sec):
    probs = []
    rows = keyed(sec.get("2.1", ""))
    for key, say in (("current version", "the current version"), ("the availability function", "the availability function"),
                     ("the booking data", "the booking data"), ("the behaviour", "the expected behaviour")):
        if not filled(rows, key, (1,)):
            probs.append(say)
    if filled(rows, "current version", (1,)) and not re.search(r"\b[0-9a-f]{7,40}\b", row_for(rows, "current version")[1]):
        probs.append("the current version as a commit hash")
    b = blocks(sec.get("2.2", ""))
    run = b[0] if b else ""
    none = re.match(r"\s*none\b", run or "", re.I)
    if none:
        if word_count(run) < 11:
            probs.append("2.2: `none:` and why, 10+ words")
    elif not real_block(run, 3):
        probs.append("2.2: the real output of the existing checks (3+ lines), or none: and why")
    if word_count(after_marker(sec.get("2.3", ""))) < 4:
        probs.append("2.3: what the baseline screenshot shows")
    res.add("L2", "FAIL" if probs else "PASS", "section 2 needs: " + ", ".join(probs[:4]) if probs
            else "baseline frozen" + (", no existing checks" if none else ", existing checks run"))


def check_contract(res, sec):
    probs = []
    story = norm(strip_comments(sec.get("3.1", "")))
    if not re.search(r"\bas an?\b.+\bi want\b.+\bso that\b", story, re.I):
        probs.append("3.1: one user story, As a ... I want ... so that ...")
    rows = keyed(sec.get("3.2", ""))
    thin = [sc for sc in ("sc1", "sc2", "sc3", "sc4", "sc5", "sc6") if not filled(rows, sc, (2, 3))]
    if thin:
        probs.append("3.2: both builds for " + ", ".join(t.upper() for t in thin))
    rows = keyed(sec.get("3.3", ""))
    fields = ("start", "durationminutes", "roomblocked", "now", "bookings", "isavailable", "reasoncode", "message")
    thin = [f for f in fields if not filled(rows, f, (1, 2, 3))]
    if thin:
        probs.append("3.3: type and both controls for %d field(s), e.g. %s" % (len(thin), thin[0]))
    res.add("L3", "FAIL" if probs else "PASS", "section " + "; ".join(probs) if probs
            else "user story, SC1-SC6 for both builds, eight fields")


def check_code_report(res, sec):
    probs = []
    rows = keyed(sec.get("4.1", ""))
    for part in ("validation", "availability calculation", "ui display"):
        r = row_for(rows, part)
        if not r or len(r) < 3 or not useful(r[1]) or not useful(r[2]):
            probs.append("4.1: %s, its file and what it does" % part)
        elif not names_app_file(r[1]):
            probs.append("4.1: %s names \"%s\", not a file in app/" % (part, clean_cell(r[1])[:40]))
    if not any(real_block(b) for b in blocks(sec.get("4.2", ""))):
        probs.append("4.2: the run commands")
    b = blocks(sec.get("4.3", ""))
    sent = b[0] if b else ""
    if not prompt_sent(sent, IMPLEMENTATION_PROMPT, "[environment]"):
        probs.append("4.3: the deck's implementation prompt, word for word, with [environment] replaced")
    if len(b) < 2 or PLACEHOLDER.search(b[1]) or len(norm(b[1]).split()) < 30:
        probs.append("4.3: the answer (30+ words)")
    decided = [r for r in table_rows(sec.get("4.4", "")) if len(r) >= 4 and useful(r[0])
               and clean_cell(r[0]).lower() != "file" and clean_cell(r[2]).lower() in ("accept", "modify", "reject")
               and useful(r[3])]
    if not decided:
        probs.append("4.4: every changed file with accept / modify / reject and why")
    if word_count(after_marker(sec.get("4.5", ""))) < 5:
        probs.append("4.5: what the two screenshots show")
    res.add("L4", "FAIL" if probs else "PASS", "section " + "; ".join(probs[:3]) +
            (" (+%d more)" % (len(probs) - 3) if len(probs) > 3 else "") if probs
            else "three parts located, the prompt as sent, %d file(s) decided" % len(decided))


def check_lowcode_report(res, sec):
    probs = []
    rows = keyed(sec.get("5.1", ""))
    for key in ("builder", "plan", "built-in ai", "export"):
        if not filled(rows, key, (1,)):
            probs.append("5.1: " + key)
    if filled(rows, "plan", (1,)) and not re.search(r"\bfree\b", row_for(rows, "plan")[1], re.I):
        probs.append("5.1: the plan must be a free one, and say so")
    rows = keyed(sec.get("5.2", ""))
    thin = [p for p in ("start-time", "duration", "room-status", "current-time", "bookings", "availability workflow",
                        "expressions") if not filled(rows, p, (1,))]
    if thin:
        probs.append("5.2: " + ", ".join(thin))
    cannot = [r for r in table_rows(sec.get("5.3", "")) if len(r) >= 2 and useful(r[0]) and useful(r[1])
              and clean_cell(r[0]).lower() != "requirement"]
    if not cannot:
        probs.append("5.3: what it cannot implement and what you did, or none and how you know")
    if word_count(after_marker(sec.get("5.4", ""))) < 1:
        probs.append("5.4: what is incomplete, mocked or simulated, or none")
    res.add("L5", "FAIL" if probs else "PASS", "section " + "; ".join(probs[:3]) if probs
            else "free plan, configuration recorded, %d row(s) on what it cannot do" % len(cannot))


def check_suite(res, measured, sec):
    seen, probs = {}, []
    for r in table_rows(sec.get("6", "")):
        cid = clean_cell(r[0]).upper() if r else ""
        if len(r) < 7 or cid not in EXPECTED or not any(useful(c) for c in r[1:]):
            continue
        vc, vl = verdict_of(r[4]), verdict_of(r[6])
        miss = [n for n, ok in (("input", useful(r[1])), ("expected", useful(r[2])), ("code observed", useful(r[3])),
                                ("code verdict", vc), ("low-code observed", useful(r[5])), ("low-code verdict", vl)) if not ok]
        if miss:
            probs.append("%s: %s" % (cid, ", ".join(miss)))
            continue
        want = EXPECTED[cid]
        exp = clean_cell(r[2]).lower()
        if not re.search(r"(?<![\w])%s(?![\w])" % want, exp) or (want == "available" and "unavailable" in exp):
            probs.append("%s: the expected result is `%s` (README 3.5)" % (cid, want))
        for side, obs, v in (("code", r[3], vc), ("low-code", r[5], vl)):
            if v == "PASS" and SIMULATED_WORDS.search(obs):
                probs.append("%s: a simulated %s result is counted as PASS" % (cid, side))
        seen[cid] = (vc, vl)
    lack = [c for c in EXPECTED if c not in seen]
    measured["cases"] = len(seen)
    measured["code_pass"] = sum(1 for vc, _ in seen.values() if vc == "PASS")
    measured["lowcode_pass"] = sum(1 for _, vl in seen.values() if vl == "PASS")
    measured["lowcode_simulated"] = sum(1 for _, vl in seen.values() if vl == "SIMULATED")
    measured["code_failing"] = [c for c, (vc, _) in sorted(seen.items()) if vc == "FAIL"]
    if lack and not [p for p in probs if p[:2] in lack]:
        probs.insert(0, "no complete row for " + ", ".join(lack))
    res.add("L6", "FAIL" if probs else "PASS", "section 6: " + "; ".join(probs[:3]) +
            (" (+%d more)" % (len(probs) - 3) if len(probs) > 3 else "") if probs
            else "T1-T8 on both sides; code %d/8, low-code %d/8 PASS" % (measured["code_pass"], measured["lowcode_pass"]))


def pass_count(cell):
    m = re.search(r"(\d+)\s*/\s*(\d+)", clean_cell(cell))
    return (int(m.group(1)), int(m.group(2))) if m else None


def check_effort(res, measured, sec):
    probs = []
    rows = keyed(sec.get("7.1", ""))
    minutes = {}
    for phase in ("setup", "implementation", "debugging", "testing"):
        r = row_for(rows, phase)
        if not r or len(r) < 3 or as_int(r[1]) is None or as_int(r[2]) is None:
            probs.append("7.1: whole minutes for both builds in " + phase)
        else:
            minutes[phase] = (as_int(r[1]), as_int(r[2]))
    measured["minutes"] = minutes
    rows = keyed(sec.get("7.2", ""))
    r = row_for(rows, "acceptance tests")
    if not r or len(r) < 3:
        probs.append("7.2: acceptance tests passed for both builds, N/8")
    elif "cases" in measured:
        for side, cell, want in (("code-based", r[1], measured.get("code_pass")), ("low-code", r[2], measured.get("lowcode_pass"))):
            got = pass_count(cell)
            if not got:
                probs.append("7.2: the %s count as N/8" % side)
            elif got != (want, 8):
                probs.append("7.2: %s says %d/%d, section 6 counts %d/8" % (side, got[0], got[1], want))
    r = row_for(rows, "unresolved defects")
    if not r or len(r) < 3 or as_int(r[1]) is None or as_int(r[2]) is None:
        probs.append("7.2: unresolved defects as a number for both builds")
    rows = keyed(sec.get("7.3", ""))
    thin = [k for k in ("how a change is reviewed", "how it is exported", "how it is version") if not filled(rows, k, (1, 2))]
    if thin:
        probs.append("7.3: both builds for " + ", ".join(t.replace("how a change is ", "").replace("how it is ", "") for t in thin))
    kinds = set(clean_cell(r[1]).lower() for r in table_rows(sec.get("7.4", ""))
                if len(r) >= 2 and useful(r[0]) and clean_cell(r[0]).lower() != "statement")
    if not set(KINDS) <= kinds:
        probs.append("7.4: at least one measured and one impression statement")
    res.add("L7", "FAIL" if probs else "PASS", "section " + "; ".join(probs[:3]) +
            (" (+%d more)" % (len(probs) - 3) if len(probs) > 3 else "") if probs
            else "four phases timed, counts match, measured kept apart from impressions")


def check_security(res, sec):
    probs = []
    rows = keyed(sec.get("8", ""))
    bad = []
    for area in SECURITY_ROWS:
        r = row_for(rows, area)
        if not r or len(r) < 5 or not useful(r[1]) or clean_cell(r[2]).lower() not in RESULTS \
                or clean_cell(r[3]).lower() not in RESULTS or not useful(r[4]):
            bad.append(area)
    if bad:
        probs.append("what you inspected, ok / issue / n/a on each build, and the evidence for " + ", ".join(bad))
    m = re.search(r"Only my own builds and my own account were tested:\**\s*(yes|no)\b(?!\s*/)", strip_comments(sec.get("8", "")), re.I)
    if not m:
        probs.append("answer yes or no: only my own builds and my own account were tested")
    elif m.group(1).lower() != "yes":
        probs.append("only your own builds and account may be tested (README Part 7)")
    res.add("L8", "FAIL" if probs else "PASS", "section 8: " + "; ".join(probs) if probs
            else "six rows on both builds, own systems only")


def check_matrix(res, measured, sec):
    probs = []
    rows = keyed(sec.get("9.1", ""))
    for crit in MATRIX_ROWS:
        r = row_for(rows, crit)
        if not r or len(r) < 4 or not all(useful(c) for c in r[1:4]):
            probs.append("%s for both, with evidence" % crit)
    r = row_for(rows, "functional tests")
    if r and len(r) >= 3 and "cases" in measured:
        for side, cell, want in (("code-based", r[1], measured.get("code_pass")), ("low-code", r[2], measured.get("lowcode_pass"))):
            got = pass_count(cell)
            if not got:
                probs.append("functional tests, %s, as N/8" % side)
            elif got != (want, 8):
                probs.append("functional tests: %s says %d/%d, section 6 counts %d/8" % (side, got[0], got[1], want))
    r = row_for(rows, "build and repair time")
    mins = measured.get("minutes") or {}
    if r and len(r) >= 3 and "implementation" in mins and "debugging" in mins:
        for i, side, cell in ((0, "code-based", r[1]), (1, "low-code", r[2])):
            want = mins["implementation"][i] + mins["debugging"][i]
            m = re.search(r"\d+", clean_cell(cell))
            if not m or int(m.group(0)) != want:
                probs.append("build and repair time, %s: implementation + debugging in 7.1 is %d min" % (side, want))
    res.add("L9", "FAIL" if probs else "PASS", "section 9.1: " + "; ".join(probs[:3]) if probs
            else "six rows with evidence, counts and minutes match")


def check_comparison(res, measured, sec):
    probs = []
    b = blocks(sec.get("9.2", ""))
    if not prompt_sent(b[0] if b else "", COMPARISON_PROMPT):
        probs.append("9.2: the deck's comparison prompt, exactly as written")
    if len(b) < 2 or PLACEHOLDER.search(b[1]) or len(norm(b[1]).split()) < ANSWER_MIN:
        probs.append("9.2: the answer (%d+ words)" % ANSWER_MIN)
    claims = [r for r in table_rows(sec.get("9.3", "")) if len(r) >= 3 and useful(r[0]) and useful(r[1])
              and clean_cell(r[0]).lower() != "claim (from the answer)" and LABELS.get(clean_cell(r[2]).lower())]
    measured["claims_checked"] = len(claims)
    if len(claims) < CLAIMS_MIN:
        probs.append("9.3: %d+ claims with what you checked and a label (found %d)" % (CLAIMS_MIN, len(claims)))
    res.add("L10", "FAIL" if probs else "PASS", "section " + "; ".join(probs) if probs
            else "prompt as sent, answer pasted, %d claims labelled" % len(claims))

    body = strip_comments(sec.get("9.4", ""))
    m = re.search(r"Recommended:\**\s*\**\s*(code[- ]based|low[- ]code|no[- ]code)\b(?!\s*/)", body, re.I)
    measured["recommended"] = SELECTED.get(m.group(1).lower()) if m else None
    probs = []
    if not m:
        probs.append("one answer after **Recommended:** - code-based or low-code")
    n = word_count(after_marker(sec.get("9.4", "")))
    if n < RECOMMEND_MIN:
        probs.append("why, %d+ words (found %d)" % (RECOMMEND_MIN, n))
    res.add("L11", "FAIL" if probs else "PASS", "section 9.4: " + "; ".join(probs) if probs
            else "%s recommended, %d words" % (measured["recommended"], n))


def check_reflection(res, measured, sec):
    body = after_marker(sec.get("10", ""), "Write your reflection below this line")
    words = word_count(body)
    measured["reflection_words"] = words
    probs = []
    if not WORDS_MIN <= words <= WORDS_MAX:
        probs.append("%d words, the task asks for %d-%d" % (words, WORDS_MIN, WORDS_MAX))
    if not re.search(r"\bT[1-8]\b", strip_comments(body)):
        probs.append("name at least one test case (T1-T8)")
    res.add("L12", "FAIL" if probs else "PASS", "section 10: " + "; ".join(probs) if probs
            else "%d words, a test case named" % words)


# --------------------------------------------------------------------------- main


def run():
    res, measured = Results(), {}
    check_folders(res, measured)
    text = read(REPORT)
    if text is None:
        for cid in ORDER:
            if cid[0] == "L":
                res.add(cid, "ERROR", "lab-report.md not found")
    else:
        sec = sections(text)
        check_setup(res, measured, sec)
        check_baseline(res, sec)
        check_contract(res, sec)
        check_code_report(res, sec)
        check_lowcode_report(res, sec)
        check_suite(res, measured, sec)
        check_effort(res, measured, sec)
        check_security(res, sec)
        check_matrix(res, measured, sec)
        check_comparison(res, measured, sec)
        check_reflection(res, measured, sec)
    res.rows = sorted(res.rows, key=lambda r: ORDER.index(r["id"]))
    return res, measured


def print_human(res, measured):
    counts = res.counts()
    print("Week 12 - code-based vs low-code: one contract, two builds\n")
    width = max(len(r["title"]) for r in res.rows)
    for r in res.rows:
        print(("%-6s %-4s %-*s  %s" % (r["verdict"], r["id"], width, r["title"], r["message"])).rstrip())
    print("-" * 78)
    print("SUMMARY pass=%d fail=%d error=%d   (%d checks)"
          % (counts["PASS"], counts["FAIL"], counts["ERROR"], len(res.rows)))
    if counts["FAIL"] or counts["ERROR"]:
        print("Every FAIL or ERROR you keep goes in lab-report.md section 9.5 and in submission.yml known_fails.")
        print("One you report and explain costs you nothing extra. One you hide costs the whole criterion.")
    else:
        print("Files and shape are clean. Whether your verdicts and your recommendation are right is the grader's reading, not this.")


def main():
    parser = argparse.ArgumentParser(description="Week 12 checker - run from inside week-12/")
    parser.add_argument("--json", action="store_true", help="machine-readable output")
    args = parser.parse_args()

    if not os.path.isdir("tests") and not os.path.exists(REPORT) and not os.path.isdir(APP):
        message = "run this from inside your week-12/ folder:  cd week-12 && python tests/check_comparison.py"
        print(json.dumps({"ok": False, "error": message}) if args.json else "ERROR: " + message)
        return 3

    res, measured = run()
    counts = res.counts()
    ok = counts["FAIL"] == 0 and counts["ERROR"] == 0
    if args.json:
        print(json.dumps({"ok": ok, "counts": counts, "total": len(res.rows),
                          "rows": res.rows, "measured": measured}, ensure_ascii=False, indent=2))
    else:
        print_human(res, measured)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

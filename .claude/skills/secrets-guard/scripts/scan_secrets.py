#!/usr/bin/env python3
"""scan_secrets.py — find accidentally staged/committed API keys. Exit 1 on hits.

Usage: scan_secrets.py --staged | --worktree | PATH [PATH ...]
Prints truncated values only (first 6 chars).
"""
import argparse
import bisect
import math
import os
import re
import subprocess
import sys

_DECL_PREFIX = r"(?:export[ \t]+)?(?:(?:const|let|var)[ \t]+)?"
_TYPE_ANN = r"(?:[ \t]*:[ \t]*[A-Za-z0-9_<>\[\]|.?](?:[A-Za-z0-9_<>\[\]|.? \t]{0,38}[A-Za-z0-9_<>\[\]|.?])?)?"
_ASSIGN_OP = r"(?:" + _TYPE_ANN + r"[ \t]*=|[ \t]*:)"

PATTERNS = [
    ("NCBI key", re.compile(r"(?i)ncbi[^\n]{0,24}[0-9a-f]{32,36}")),
    ("S2 key", re.compile(r"\bs2k-[A-Za-z0-9]{20,}")),
    ("Jina key", re.compile(r"\bjina_[A-Za-z0-9]{20,}")),
    ("Firecrawl key", re.compile(r"\bfc-[0-9a-f]{16,}")),
    ("NVIDIA key", re.compile(r"\bnvapi-[A-Za-z0-9\-_]{20,}")),
    ("OMTX key", re.compile(r"\bomtx_[A-Za-z0-9\-_]{16,}")),
    ("JapanFold key", re.compile(r"\bjf_(live|test)_[A-Za-z0-9]{16,}")),
    ("Modal token", re.compile(r"\b(a[ks])-[A-Za-z0-9]{20,}")),
    ("Brave key", re.compile(r"\bBSA[A-Za-z0-9_\-]{20,}")),
    ("GitHub token", re.compile(r"\b(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})")),
    ("AWS key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("OpenAI/Anthropic key", re.compile(r"\b(sk-[A-Za-z0-9_\-]{24,}|sk-ant-[A-Za-z0-9_\-]{24,})")),
    ("xAI key", re.compile(r"\bxai-[A-Za-z0-9_\-]{20,}")),
    ("ORCID secret", re.compile(r"(?i)orcid[^\n]{0,24}[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")),
    ("PEM private key", re.compile(r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    (
        "Exa/UUID key assign",
        re.compile(
            r"(?i)(api[_-]?key|secret|token|password)" + _ASSIGN_OP + r"\s*[\"']?[0-9a-f]{32}[\"']?"
        ),
    ),
]

ASSIGN = re.compile(
    r"^[ \t]*"
    + _DECL_PREFIX
    + r"([A-Z][A-Z0-9_]{2,30})"
    + _ASSIGN_OP
    + r"[ \t]*[\"']?([^\s\"';,]{16,})[\"']?"
)

SECRET_NAMED_RE = re.compile(r"(KEY|SECRET|TOKEN|PASS|AUTH|CREDENTIAL)")
CHECKSUMISH_RE = re.compile(
    r"(SHA|HASH|CHECKSUM|DIGEST|CRC|FINGERPRINT|COMMIT|SCHEMA|SEQUENCE|DATASET|_ID$)"
)
NON_SECRET_SUFFIX_RE = re.compile(r"(_MODE|_STATUS|_TIER)$")
PURE_SNAKE_CASE_RE = re.compile(r"^[a-z]+(?:_[a-z]+){2,}$")
IN_TESTS_RE = re.compile(r"(^|/)(tests?|fixtures?)(/|$)|(^|/)test_")

_Q_LIT = r'(?:"(?:[^"\\\r\n]|\\(?:\r?\n|[^\r\n]))+"|\'(?:[^\'\\\r\n]|\\(?:\r?\n|[^\r\n]))+\')'
_CONCAT_SEP = r"(?:[ \t]*\+[ \t]*(?:\r?\n[ \t]*)?|[ \t]*\r?\n[ \t]*(?:\+[ \t]*)?|[ \t]*\\\r?\n[ \t]*)"
_CONCAT_SEP_FULL_RE = re.compile(_CONCAT_SEP)
_ASSIGN_RHS_PREFIX = r"(?:\\?\r?\n[ \t]*)*"
_MULTILINE_VAR_PREFIX = (
    r"(?m)^[ \t]*"
    + _DECL_PREFIX
    + r"([A-Z][A-Z0-9_]{2,30})"
    + _ASSIGN_OP
    + r"[ \t]*"
    + _ASSIGN_RHS_PREFIX
)

# Unified assignment expression matcher (handles optional TS/Python type annotations,
# newline after '=', backslash continuations, single/multiline parenthesized string
# tuples, and '+' concatenation).
STRING_ASSIGN_RE = re.compile(
    _MULTILINE_VAR_PREFIX
    + r"(?:\(\s*)?("
    + _Q_LIT
    + r"(?:"
    + _CONCAT_SEP
    + _Q_LIT
    + r")*)(?:\s*\))?"
)
_Q_LIT_RE = re.compile(_Q_LIT)
_LINE_CONT_RE = re.compile(r"\\\r?\n")

DUMMY = re.compile(r"(?i)abcd|12345678|xxxx|fake|dummy|example|placeholder|your[_-]?key")


def is_dummy(val):
    return bool(DUMMY.search(val))


def entropy(s):
    if not s:
        return 0.0
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    return -sum(c / len(s) * math.log2(c / len(s)) for c in counts.values())


def trunc(v):
    return v[:6] + "..." + ("(%d chars)" % len(v))


def _is_high_entropy_secret_assign(file_name, var_name, val):
    if var_name in ("PATH", "PYTHONPATH", "LD_LIBRARY_PATH") or len(val) < 16:
        return False
    if any(ch.isspace() for ch in val):
        return False
    secret_named = bool(SECRET_NAMED_RE.search(var_name))
    checksumish = bool(CHECKSUMISH_RE.search(var_name))
    non_secret_suffix = (not secret_named) and bool(NON_SECRET_SUFFIX_RE.search(var_name))
    pure_snake_case = (not secret_named) and bool(PURE_SNAKE_CASE_RE.match(val))
    in_tests = bool(IN_TESTS_RE.search(file_name))
    looks_like_code = any(c in val for c in "()[]{}<>")
    return (
        not looks_like_code
        and not checksumish
        and not non_secret_suffix
        and not pure_snake_case
        and not in_tests
        and not is_dummy(val)
        and entropy(val) > 3.6
        and not val.startswith(("http", "$", "/"))
    )


def _join_quoted_literals(expr):
    parts = []
    for lit in _Q_LIT_RE.findall(expr):
        inner = lit[1:-1]
        inner = _LINE_CONT_RE.sub("", inner)
        parts.append(inner)
    return "".join(parts)


def _build_lines_and_starts(text):
    raw_lines = text.splitlines(keepends=True)
    lines = []
    starts = []
    offset = 0
    for raw in raw_lines:
        starts.append(offset)
        lines.append(raw.rstrip("\r\n\v\f\x1c\x1d\x1e\x85\u2028\u2029"))
        offset += len(raw)
    return lines, starts


def _offset_to_line(line_starts, offset):
    if not line_starts:
        return 1
    return bisect.bisect_right(line_starts, offset)


def _span_ignored(lines, start_line, end_line):
    return any("SECRETS-GUARD-IGNORE" in line for line in lines[start_line - 1 : end_line])


def _record_hit(hits, covered, name, start_line, end_line, label, summary):
    for ln in range(start_line, end_line + 1):
        if (ln, label) in covered:
            return
    hits.append((name, start_line, label, summary))
    for ln in range(start_line, end_line + 1):
        covered.add((ln, label))


def _iter_concat_literals(text):
    """Yield (start, end, joined) for >=2 concatenated quoted literals in strict O(N) time."""
    n = len(text)
    i = 0
    run_start = -1
    run_end = -1
    run_parts = []
    while i < n:
        ch = text[i]
        if ch == '"' or ch == "'":
            quote = ch
            lit_start = i
            i += 1
            buf = []
            closed = False
            while i < n:
                c = text[i]
                if c == "\n" or c == "\r":
                    break
                if c == "\\":
                    if i + 1 < n and text[i + 1] == "\n":
                        i += 2
                        continue
                    if i + 2 < n and text[i + 1] == "\r" and text[i + 2] == "\n":
                        i += 3
                        continue
                    if i + 1 < n:
                        buf.append(text[i : i + 2])
                        i += 2
                        continue
                    break
                if c == quote:
                    closed = True
                    i += 1
                    break
                buf.append(c)
                i += 1
            if closed:
                lit_end = i
                val = "".join(buf)
                if run_parts and _CONCAT_SEP_FULL_RE.fullmatch(text[run_end:lit_start]):
                    run_end = lit_end
                    run_parts.append(val)
                else:
                    if len(run_parts) >= 2:
                        yield run_start, run_end, "".join(run_parts)
                    run_start = lit_start
                    run_end = lit_end
                    run_parts = [val]
            else:
                if len(run_parts) >= 2:
                    yield run_start, run_end, "".join(run_parts)
                run_parts = []
        else:
            i += 1
    if len(run_parts) >= 2:
        yield run_start, run_end, "".join(run_parts)


def scan_text(name, text):
    hits = []
    covered = set()
    lines, line_starts = _build_lines_and_starts(text)
    for i, line in enumerate(lines, 1):
        if "SECRETS-GUARD-IGNORE" in line:
            continue
        for label, pat in PATTERNS:
            m = pat.search(line)
            if m and not is_dummy(m.group(0)):
                _record_hit(hits, covered, name, i, i, label, trunc(m.group(0)))
                break
        else:
            m = ASSIGN.match(line)
            if m:
                name_, val = m.group(1), m.group(2)
                if _is_high_entropy_secret_assign(name, name_, val):
                    _record_hit(
                        hits,
                        covered,
                        name,
                        i,
                        i,
                        "high-entropy assignment",
                        "%s=%s" % (name_, trunc(val)),
                    )

    for m in STRING_ASSIGN_RE.finditer(text):
        start_line = _offset_to_line(line_starts, m.start())
        end_line = _offset_to_line(line_starts, max(m.start(), m.end() - 1))
        if _span_ignored(lines, start_line, end_line):
            continue
        var_name = m.group(1)
        joined = _join_quoted_literals(m.group(2))
        if not joined:
            continue
        matched = False
        candidate = "%s=%s" % (var_name, joined)
        for label, pat in PATTERNS:
            pm = pat.search(candidate) or pat.search(joined)
            if pm and not is_dummy(pm.group(0)):
                _record_hit(hits, covered, name, start_line, end_line, label, trunc(pm.group(0)))
                matched = True
                break
        if not matched and _is_high_entropy_secret_assign(name, var_name, joined):
            _record_hit(
                hits,
                covered,
                name,
                start_line,
                end_line,
                "high-entropy assignment",
                "%s=%s" % (var_name, trunc(joined)),
            )

    for start_off, end_off, joined in _iter_concat_literals(text):
        if not joined:
            continue
        start_line = _offset_to_line(line_starts, start_off)
        end_line = _offset_to_line(line_starts, max(start_off, end_off - 1))
        if _span_ignored(lines, start_line, end_line):
            continue
        for label, pat in PATTERNS:
            pm = pat.search(joined)
            if pm and not is_dummy(pm.group(0)):
                _record_hit(hits, covered, name, start_line, end_line, label, trunc(pm.group(0)))
                break

    return hits


def git_files(mode):
    if mode == "--staged":
        cmd = ["git", "diff", "--cached", "--name-only", "--diff-filter=ACM"]
    else:
        cmd = ["git", "ls-files"]
    out = subprocess.run(cmd, capture_output=True, text=True)
    return [f for f in out.stdout.splitlines() if f]


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--staged", action="store_true")
    ap.add_argument("--worktree", action="store_true")
    ap.add_argument("paths", nargs="*")
    args = ap.parse_args()

    targets = []
    if args.staged or args.worktree:
        for f in git_files("--staged" if args.staged else "--worktree"):
            if os.path.isfile(f):
                targets.append(f)
    for path in args.paths:
        if os.path.isdir(path):
            for root, dirs, files in os.walk(path):
                dirs[:] = [
                    d
                    for d in dirs
                    if d
                    not in (".git", "node_modules", "__pycache__", ".nitro", ".tanstack", ".vercel")
                ]
                for f in files:
                    targets.append(os.path.join(root, f))
        else:
            targets.append(path)
    if not targets:
        ap.error("nothing to scan (use --staged, --worktree, or paths)")

    hits = []
    for path in targets:
        try:
            if os.path.getsize(path) > 2_000_000:
                continue
            with open(path, "r", encoding="utf-8", errors="replace") as fh:
                hits.extend(scan_text(path, fh.read()))
        except OSError:
            continue

    for name, line, label, val in hits:
        print("SECRETS-GUARD: %s:%d %s: %s" % (name, line, label, val))
    if hits:
        print("SECRETS-GUARD: %d hit(s) — rotate if committed, move to "
              "~/.config/ai-keys.env, then re-run." % len(hits))
        return 1
    print("secrets-guard: clean (%d file(s))" % len(targets))
    return 0


if __name__ == "__main__":
    sys.exit(main())

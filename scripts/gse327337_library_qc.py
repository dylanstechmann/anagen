"""Audit the deposited GSE327337 count matrices and render a library summary."""

import argparse
import gzip
import hashlib
import json
import statistics
import sys
import tarfile
from contextlib import contextmanager
from pathlib import Path


ARCHIVE_URL = (
    "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE327nnn/GSE327337/"
    "suppl/GSE327337_RAW.tar"
)
ARCHIVE_SHA256 = "3cdf2220bfd5bc5dafb3027877640cd9c7b0603252fd8e3d8adce5c6b6e29217"
LIBRARIES = (
    ("GSM9653908", "CP", "Control"),
    ("GSM9653909", "PP3D", "Pressure day 3"),
    ("GSM9653910", "PP7D", "Pressure day 7"),
    ("GSM9653911", "TP3D", "Tension day 3"),
    ("GSM9653912", "TP7D", "Tension day 7"),
)


@contextmanager
def open_member(archive, name):
    entry = archive.getmember(name)
    if not entry.isfile():
        raise ValueError(f"Expected a regular file: {name}")
    with archive.extractfile(entry) as source, gzip.GzipFile(fileobj=source) as content:
        yield content


def quartiles(values):
    lower, median, upper = statistics.quantiles(values, n=4, method="inclusive")
    return {"q1": lower, "median": median, "q3": upper}


def summarize_library(archive, accession, library, condition):
    prefix = f"{accession}_{library}"
    with open_member(archive, f"{prefix}_barcodes.tsv.gz") as source:
        barcodes = [line.rstrip() for line in source]
    if b"" in barcodes or len(set(barcodes)) != len(barcodes):
        raise ValueError(f"Duplicate or empty barcodes in {prefix}")

    with open_member(archive, f"{prefix}_features.tsv.gz") as source:
        features = [line.rstrip().split(b"\t") for line in source]
    if any(len(fields) != 3 or fields[2] != b"Gene Expression" for fields in features):
        raise ValueError(f"Expected gene expression features in {prefix}")
    if len({fields[0] for fields in features}) != len(features):
        raise ValueError(f"Duplicate feature IDs in {prefix}")

    with open_member(archive, f"{prefix}_matrix.mtx.gz") as matrix:
        if matrix.readline().strip() != b"%%MatrixMarket matrix coordinate integer general":
            raise ValueError(f"Unexpected matrix format in {prefix}")
        dimensions = matrix.readline()
        while dimensions.startswith(b"%"):
            dimensions = matrix.readline()
        feature_count, barcode_count, expected_entries = map(int, dimensions.split())
        if (feature_count, barcode_count) != (len(features), len(barcodes)):
            raise ValueError(f"Matrix dimensions and indexes disagree in {prefix}")

        detected = [0] * barcode_count
        totals = [0] * barcode_count
        previous_column, previous_row = 0, 0
        entries = 0
        for entries, line in enumerate(matrix, start=1):
            row, column, count = map(int, line.split())
            if not (1 <= row <= feature_count and 1 <= column <= barcode_count and count > 0):
                raise ValueError(f"Invalid matrix entry {entries} in {prefix}")
            if column < previous_column or (column == previous_column and row <= previous_row):
                raise ValueError(f"Duplicate or out-of-order coordinate at entry {entries} in {prefix}")
            detected[column - 1] += 1
            totals[column - 1] += count
            previous_column, previous_row = column, row

    if entries != expected_entries or sum(detected) != expected_entries:
        raise ValueError(f"Matrix entry count disagrees with header in {prefix}")
    return {
        "geo_sample": accession,
        "library": library,
        "condition": condition,
        "barcode_columns": barcode_count,
        "feature_rows": feature_count,
        "nonzero_entries": entries,
        "empty_barcode_columns": detected.count(0),
        "detected_genes_per_barcode": quartiles(detected),
        "umis_per_barcode": quartiles(totals),
    }


def render_figure(libraries):
    left, right = 200, 680
    tick_step = 500
    q3_max = max(library["detected_genes_per_barcode"]["q3"] for library in libraries)
    limit = (int(q3_max) // tick_step + 1) * tick_step

    def x(value):
        return left + (right - left) * value / limit

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 330" role="img"'
        ' aria-labelledby="title description">',
        '  <title id="title">Detected genes per barcode in GSE327337</title>',
        '  <desc id="description">Medians and interquartile ranges for five deposited libraries.</desc>',
        '  <rect width="720" height="330" fill="#f8fafc"/>',
        '  <g font-family="sans-serif" fill="#182639">',
        '    <text x="24" y="35" font-size="22" font-weight="700">Detected genes per barcode</text>',
        '    <text x="24" y="60" font-size="15">GSE327337 · median and middle 50% in each library</text>',
    ]
    for tick in range(0, limit + 1, tick_step):
        tick_x = x(tick)
        lines.extend([
            f'    <path d="M {tick_x:.1f} 83 V 272" stroke="#d4dde7"/>',
            f'    <text x="{tick_x:.1f}" y="296" font-size="14" text-anchor="middle">{tick:,}</text>',
        ])
    for index, library in enumerate(libraries):
        y = 103 + 37 * index
        stats = library["detected_genes_per_barcode"]
        lines.extend([
            f'    <text x="24" y="{y + 5}" font-size="16">{library["condition"]}</text>',
            f'    <path d="M {x(stats["q1"]):.1f} {y} H {x(stats["q3"]):.1f}" '
            'stroke="#28727b" stroke-width="6" stroke-linecap="round"/>',
            f'    <circle cx="{x(stats["median"]):.1f}" cy="{y}" r="6" fill="#143140"/>',
        ])
    lines.extend(["  </g>", "</svg>", ""])
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="downloaded GSE327337_RAW.tar")
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()

    with args.archive.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    if digest != ARCHIVE_SHA256:
        parser.error(f"expected SHA-256 {ARCHIVE_SHA256}, got {digest}")

    libraries = []
    with tarfile.open(args.archive, "r:") as archive:
        for accession, code, condition in LIBRARIES:
            print(f"Reading {accession} ({condition})", file=sys.stderr, flush=True)
            libraries.append(summarize_library(archive, accession, code, condition))
    result = {
        "geo_series": "GSE327337",
        "archive_url": ARCHIVE_URL,
        "archive_sha256": digest,
        "barcode_columns_total": sum(library["barcode_columns"] for library in libraries),
        "libraries": libraries,
    }
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "library-qc.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    (args.out_dir / "genes-per-barcode.svg").write_text(render_figure(libraries), encoding="utf-8")


if __name__ == "__main__":
    main()

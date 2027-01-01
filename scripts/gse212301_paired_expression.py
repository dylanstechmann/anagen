"""Summarize a fixed gene panel across ten paired GSE212301 follicle samples."""

import argparse
import csv
import gzip
import hashlib
import json
import math
import statistics
from pathlib import Path


SAMPLE_MAP = Path(__file__).resolve().parents[1] / "docs/analyses/gse212301/sample-map.tsv"
SOURCE = "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE212nnn/GSE212301/suppl/"
MATRICES = {
    "lncRNA": "01b320da95f710f3ecbfbcb80b0cc667e2e72281dc925b2c0ecefbc4bf585a6b",
    "mRNA": "daa4ce628d3a9ccb64926cd76021a93f5b5da0f18fb92104c095cf584b068a19",
}
PANEL = {
    "AL136131.3": "lncRNA",
    "PPARG": "mRNA",
    "PKM": "mRNA",
    "MPC1": "mRNA",
    "MPC2": "mRNA",
    "LDHA": "mRNA",
    "AR": "mRNA",
    "SRD5A2": "mRNA",
}
PSEUDOCOUNT_CPM = 0.5


def load_samples():
    with SAMPLE_MAP.open(encoding="utf-8", newline="") as source:
        samples = list(csv.DictReader(source, delimiter="\t"))
    donors = {sample["donor"] for sample in samples}
    accessions = {sample[f"{site}_accession"] for sample in samples for site in ("occipital", "vertex")}
    columns = {sample[f"{site}_column"] for sample in samples for site in ("occipital", "vertex")}
    if len(samples) != 10 or len(donors) != 10 or len(accessions) != 20 or len(columns) != 20:
        raise ValueError("Expected ten distinct donors and twenty distinct sample accessions and columns")
    return samples, columns


def load_matrix(path, expected_digest, expected_columns, genes):
    with path.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    if digest != expected_digest:
        raise ValueError(f"Unexpected SHA-256 for {path.name}: {digest}")

    counts = {}
    totals = [0.0] * len(expected_columns)
    row_count = 0
    with gzip.open(path, "rt", encoding="utf-8", newline="") as source:
        reader = csv.reader(source)
        feature_label, *labels = next(reader)
        labels = [label.strip() for label in labels]
        if feature_label or len(labels) != len(expected_columns) or set(labels) != expected_columns:
            raise ValueError(f"Sample columns disagree with the GEO map in {path.name}")

        for row_count, (feature, *values) in enumerate(reader, start=1):
            if len(values) != len(labels):
                raise ValueError(f"Wrong column count on data row {row_count} in {path.name}")
            values = tuple(map(float, values))
            if any(not math.isfinite(value) or value < 0 for value in values):
                raise ValueError(f"Invalid counts on data row {row_count} in {path.name}")
            for index, value in enumerate(values):
                totals[index] += value
            feature = feature.strip()
            if feature in genes:
                if feature in counts:
                    raise ValueError(f"Repeated panel feature {feature} in {path.name}")
                counts[feature] = values

    if set(counts) != genes or any(total <= 0 for total in totals):
        raise ValueError(f"Missing panel genes or empty sample columns in {path.name}")
    cpm = {
        gene: {
            label: value * 1_000_000 / total
            for label, value, total in zip(labels, values, totals, strict=True)
        }
        for gene, values in counts.items()
    }
    return row_count, cpm


def summarize_gene(gene, matrix_type, cpm, samples):
    ratios = [
        math.log2(
            (cpm[sample["vertex_column"]] + PSEUDOCOUNT_CPM)
            / (cpm[sample["occipital_column"]] + PSEUDOCOUNT_CPM)
        )
        for sample in samples
    ]
    medians_without_one = [
        statistics.median(ratios[:index] + ratios[index + 1 :]) for index in range(len(ratios))
    ]
    return {
        "gene": gene,
        "matrix": matrix_type,
        "median_log2_ratio": round(statistics.median(ratios), 6),
        "higher_in_vertex": sum(ratio > 0 for ratio in ratios),
        "higher_in_occipital": sum(ratio < 0 for ratio in ratios),
        "ties": sum(ratio == 0 for ratio in ratios),
        "leave_one_out_median_range": [round(min(medians_without_one), 6), round(max(medians_without_one), 6)],
        "donor_log2_ratios": {sample["donor"]: round(ratio, 6) for sample, ratio in zip(samples, ratios, strict=True)},
    }


def render_figure(results):
    limit = max(
        1,
        math.ceil(max(abs(value) for gene in results for value in gene["donor_log2_ratios"].values())),
    )
    step = max(1, math.ceil(limit / 4))
    limit = math.ceil(limit / step) * step

    def x(value):
        return 430 + 264 * value / limit

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 414" role="img" aria-labelledby="title desc">',
        '  <title id="title">Paired follicle expression by scalp site</title>',
        '  <desc id="desc">Teal dots show the ten donor ratios. The dark diamond marks their median.</desc>',
        '  <rect width="720" height="414" fill="#f8fafc"/>',
        '  <g font-family="sans-serif" fill="#182639">',
        '    <text x="24" y="35" font-size="22" font-weight="700">Paired follicle expression by scalp site</text>',
        '    <text x="24" y="61" font-size="15">GSE212301 · dots are donors, diamonds are medians</text>',
    ]
    for tick in range(-limit, limit + 1, step):
        position = x(tick)
        color = "#607586" if tick == 0 else "#d4dde7"
        lines.extend([
            f'    <path d="M {position:.1f} 83 V 345" stroke="{color}"/>',
            f'    <text x="{position:.1f}" y="369" font-size="14" text-anchor="middle">{tick}</text>',
        ])
    for index, result in enumerate(results):
        y = 101 + index * 33
        lines.append(f'    <text x="24" y="{y + 5}" font-size="16">{result["gene"]}</text>')
        for donor_index, ratio in enumerate(result["donor_log2_ratios"].values()):
            dot_y = y + (donor_index % 5 - 2) * 3
            lines.append(f'    <circle cx="{x(ratio):.1f}" cy="{dot_y}" r="3.5" fill="#25858b" fill-opacity=".72"/>')
        center = x(result["median_log2_ratio"])
        lines.append(f'    <path d="M {center:.1f} {y - 6} l 6 6 -6 6 -6 -6 Z" fill="#143140"/>')
    lines.extend([
        '    <text x="430" y="396" text-anchor="middle" font-size="15">log₂ ratio: vertex / occipital</text>',
        "  </g>",
        "</svg>",
        "",
    ])
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", required=True, type=Path)
    parser.add_argument("--out-dir", required=True, type=Path)
    args = parser.parse_args()

    samples, columns = load_samples()
    matrices = {}
    cpm_by_matrix = {}
    for matrix_type, digest in MATRICES.items():
        filename = f"GSE212301_counts_{matrix_type}.csv.gz"
        genes = {gene for gene, kind in PANEL.items() if kind == matrix_type}
        row_count, cpm = load_matrix(args.data_dir / filename, digest, columns, genes)
        cpm_by_matrix[matrix_type] = cpm
        matrices[matrix_type] = {"source_url": SOURCE + filename, "sha256": digest, "feature_rows": row_count}
    results = [
        summarize_gene(gene, matrix, cpm_by_matrix[matrix][gene], samples)
        for gene, matrix in PANEL.items()
    ]
    summary = {
        "geo_series": "GSE212301",
        "donor_pairs": len(samples),
        "normalization": "Counts per million within each source matrix and sample",
        "pseudocount_cpm": PSEUDOCOUNT_CPM,
        "inputs": matrices,
        "genes": results,
    }
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "paired-expression.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    (args.out_dir / "paired-expression.svg").write_text(render_figure(results), encoding="utf-8")


if __name__ == "__main__":
    main()

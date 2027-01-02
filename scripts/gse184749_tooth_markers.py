"""Summarize pre-specified tooth development and ameloblast markers in GSE184749."""

import argparse
import csv
import gzip
import hashlib
import json
import math
import statistics
from pathlib import Path


GEO_SERIES = "GSE184749"
SCHEMA_VERSION = "anagen-gse184749-tooth-markers/1"
ANALYSIS_DATE = "2027-01-02"
SUPPL_BASE = "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE184nnn/GSE184749/suppl/"
BULK_PSEUDOCOUNT_CPM = 0.5
KNOWN_BULK_MALFORMED_GENE = "ENSG00000145362"
KNOWN_BULK_MALFORMED_LINES = 3

INPUTS = {
    "GSE184749_dental_epithelium_cell_annotations.csv.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_epithelium_cell_annotations.csv.gz",
        "sha256": "84a667f90a0402dd9d64adb81c3ec284bbab888e89bc0cc8e80a62a51faba16e",
        "bytes": 99342,
    },
    "GSE184749_dental_epithelium_gene_annotations.csv.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_epithelium_gene_annotations.csv.gz",
        "sha256": "b9106ddb1b4e54d5bf0f82d8121a0bcdbb4a6f95be8ec6ef96388521e039fa90",
        "bytes": 668452,
    },
    "GSE184749_dental_epithelium_counts.mtx.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_epithelium_counts.mtx.gz",
        "sha256": "4ffb82d7d47345fd25e6b9deba43be2295367d5186ad03b8fc49efb78b3bdc24",
        "bytes": 9374232,
    },
    "GSE184749_dental_mesenchyme_cell_annotations.csv.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_mesenchyme_cell_annotations.csv.gz",
        "sha256": "fadbe4fc10fc2af6098a1ec2d510214a06e61b96a67ea3f16e0577d579887757",
        "bytes": 92115,
    },
    "GSE184749_dental_mesenchyme_gene_annotations.csv.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_mesenchyme_gene_annotations.csv.gz",
        "sha256": "4a3ffca37ac27cb1cfd7209558dda9233402523c885cbd47ab0ed1599e0e6108",
        "bytes": 800455,
    },
    "GSE184749_dental_mesenchyme_counts.mtx.gz": {
        "source_url": SUPPL_BASE + "GSE184749_dental_mesenchyme_counts.mtx.gz",
        "sha256": "8c9adf07abef747769eb6c1874ac8843064c45fbf5f8f197a30420d770d63ee4",
        "bytes": 18256085,
    },
    "GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz": {
        "source_url": SUPPL_BASE
        + "GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz",
        "sha256": "10d5cbdcbb09011358731f475bcbe16066bebabd9d617c9771197bdfa0d95c6d",
        "bytes": 5276929,
    },
}

PANEL = (
    ("AMELX", "ameloblast_enamel", "ENSG00000125363"),
    ("AMBN", "ameloblast_enamel", "ENSG00000178522"),
    ("ENAM", "ameloblast_enamel", "ENSG00000132464"),
    ("MMP20", "ameloblast_enamel", "ENSG00000137674"),
    ("KLK4", "ameloblast_enamel", "ENSG00000167749"),
    ("ODAM", "ameloblast_enamel", "ENSG00000109205"),
    ("PITX2", "epithelium_tf", "ENSG00000164093"),
    ("SOX2", "epithelium_tf", "ENSG00000181449"),
    ("DSPP", "odontoblast_mesenchyme", "ENSG00000152591"),
    ("DMP1", "odontoblast_mesenchyme", "ENSG00000152592"),
    ("MSX1", "odontoblast_mesenchyme", "ENSG00000163132"),
    ("PAX9", "odontoblast_mesenchyme", "ENSG00000198807"),
    ("SOSTDC1", "trg035_signaling", "ENSG00000171243"),
    ("BMP4", "trg035_signaling", "ENSG00000125378"),
    ("SHH", "trg035_signaling", "ENSG00000164690"),
    ("WNT10A", "trg035_signaling", "ENSG00000135925"),
    ("AXIN2", "trg035_signaling", "ENSG00000168646"),
)

EPITHELIUM_CLUSTERS = (
    "OE",
    "DE",
    "OEE",
    "CL",
    "EK",
    "SRO",
    "SRI",
    "SIO",
    "SII",
    "IEE",
    "PA",
    "AM",
    "SAM",
)
MESENCHYME_CLUSTERS = ("DEM", "SOBP", "SOB", "POB", "OB")
AGE_ORDER = ("9_11w", "12_13w", "14_16w", "17_19w", "20_22w")
FIGURE_EPITHELIUM_COLS = ("DE", "OEE", "IEE", "PA", "AM", "SAM")
FIGURE_MESENCHYME_COLS = ("POB", "OB")


def normalize_age_group(raw):
    cleaned = raw.strip()
    if cleaned == "09_11w":
        cleaned = "9_11w"
    if cleaned not in AGE_ORDER:
        raise ValueError(f"Unexpected gestational age_group value: {raw!r}")
    return cleaned


def verify_inputs(data_dir):
    verified = {}
    for filename, meta in INPUTS.items():
        path = data_dir / filename
        with path.open("rb") as source:
            digest = hashlib.file_digest(source, "sha256").hexdigest()
        size = path.stat().st_size
        if digest != meta["sha256"]:
            raise ValueError(
                f"Unexpected SHA-256 for {filename}: expected {meta['sha256']}, got {digest}"
            )
        if size != meta["bytes"]:
            raise ValueError(
                f"Unexpected byte size for {filename}: expected {meta['bytes']}, got {size}"
            )
        verified[filename] = dict(meta)
    return verified


def summarize_single_cell(cell_path, gene_path, mtx_path, expected_clusters, include_age_det=False):
    with gzip.open(cell_path, "rt", encoding="utf-8", newline="") as source:
        cells = list(csv.DictReader(source))
    if not cells:
        raise ValueError(f"Empty cell annotations in {cell_path.name}")
    cell_ids = [row["cell_id"] for row in cells]
    if len(set(cell_ids)) != len(cell_ids):
        raise ValueError(f"Duplicate cell_id entries in {cell_path.name}")

    cell_clusters = [row["cluster"].strip() for row in cells]
    cell_ages = [normalize_age_group(row["age_group"]) for row in cells]
    observed_clusters = set(cell_clusters)
    if observed_clusters != set(expected_clusters):
        raise ValueError(
            f"Unexpected cluster labels in {cell_path.name}: {sorted(observed_clusters)}"
        )

    panel_by_ens = {ens: idx for idx, (_, _, ens) in enumerate(PANEL)}
    with gzip.open(gene_path, "rt", encoding="utf-8", newline="") as source:
        gene_reader = csv.DictReader(source)
        gene_count = 0
        row_to_panel = {}
        seen_ids = set()
        for row_idx, row in enumerate(gene_reader, start=1):
            gene_count = row_idx
            gid = row["id"].strip()
            if gid in seen_ids:
                raise ValueError(f"Duplicate gene ID {gid} in {gene_path.name}")
            seen_ids.add(gid)
            if gid in panel_by_ens:
                pidx = panel_by_ens[gid]
                expected_sym = PANEL[pidx][0]
                if row["gene_short_name"].strip() != expected_sym:
                    raise ValueError(
                        f"Gene symbol mismatch for {gid} in {gene_path.name}: "
                        f"expected {expected_sym}, got {row['gene_short_name']!r}"
                    )
                row_to_panel[row_idx] = pidx

    if len(row_to_panel) != len(PANEL):
        missing = [PANEL[i][0] for i in range(len(PANEL)) if i not in row_to_panel.values()]
        raise ValueError(f"Missing panel genes in {gene_path.name}: {missing}")

    n_cells = len(cells)
    n_panel = len(PANEL)
    cell_totals = [0] * n_cells
    panel_counts = [[0] * n_cells for _ in range(n_panel)]

    with gzip.open(mtx_path, "rt", encoding="utf-8") as matrix:
        header = matrix.readline().strip()
        if header != "%%MatrixMarket matrix coordinate integer general":
            raise ValueError(f"Unexpected MatrixMarket header in {mtx_path.name}: {header!r}")
        dim_line = matrix.readline()
        while dim_line.startswith("%"):
            dim_line = matrix.readline()
        n_rows, n_cols, expected_nnz = map(int, dim_line.split())
        if (n_rows, n_cols) != (gene_count, n_cells):
            raise ValueError(
                f"Matrix dimensions {(n_rows, n_cols)} disagree with annotations "
                f"{(gene_count, n_cells)} in {mtx_path.name}"
            )
        entries = 0
        for entries, line in enumerate(matrix, start=1):
            parts = line.split()
            r_idx = int(parts[0])
            c_idx = int(parts[1])
            val = int(parts[2])
            if not (1 <= r_idx <= n_rows and 1 <= c_idx <= n_cols and val > 0):
                raise ValueError(f"Invalid matrix entry at line {entries} in {mtx_path.name}")
            cell_totals[c_idx - 1] += val
            pidx = row_to_panel.get(r_idx)
            if pidx is not None:
                if panel_counts[pidx][c_idx - 1] != 0:
                    raise ValueError(
                        f"Duplicate coordinate ({r_idx}, {c_idx}) in {mtx_path.name}"
                    )
                panel_counts[pidx][c_idx - 1] = val

    if entries != expected_nnz:
        raise ValueError(
            f"Matrix entry count {entries} disagrees with header {expected_nnz} in {mtx_path.name}"
        )
    if any(total <= 0 for total in cell_totals):
        raise ValueError(f"Found zero-UMI cell(s) in {mtx_path.name}")

    cluster_indices = {cluster: [] for cluster in expected_clusters}
    age_indices = {age: [] for age in AGE_ORDER}
    for c_idx, (cluster, age) in enumerate(zip(cell_clusters, cell_ages, strict=True)):
        cluster_indices[cluster].append(c_idx)
        age_indices[age].append(c_idx)

    inv_totals = [10000.0 / total for total in cell_totals]
    gene_summaries = []
    for pidx, (symbol, group, ens_id) in enumerate(PANEL):
        counts = panel_counts[pidx]
        log2_cp10k = [
            math.log2(c * scale + 1.0) if c else 0.0
            for c, scale in zip(counts, inv_totals, strict=True)
        ]
        overall_det = round(100.0 * sum(1 for c in counts if c > 0) / n_cells, 2)
        overall_expr = round(sum(log2_cp10k) / n_cells, 3)

        det_by_cluster = []
        expr_by_cluster = []
        best_cluster = expected_clusters[0]
        best_det = 0.0
        best_expr = 0.0
        best_key = (-1.0, -1.0)
        for cluster in expected_clusters:
            idxs = cluster_indices[cluster]
            n_cl = len(idxs)
            det = round(100.0 * sum(1 for i in idxs if counts[i] > 0) / n_cl, 2)
            expr = round(sum(log2_cp10k[i] for i in idxs) / n_cl, 2)
            det_by_cluster.append(det)
            expr_by_cluster.append(expr)
            if (expr, det) > best_key:
                best_key = (expr, det)
                best_cluster = cluster
                best_det = det
                best_expr = expr

        entry = {
            "gene": symbol,
            "overall_det_pct": overall_det,
            "overall_log2_cp10k": overall_expr,
            "peak_cluster": best_cluster,
            "peak_det_pct": best_det,
            "peak_log2_cp10k": best_expr,
            "cluster_det_pct": det_by_cluster,
            "cluster_log2_cp10k": expr_by_cluster,
        }
        if include_age_det:
            entry["age_det_pct"] = [
                round(100.0 * sum(1 for i in age_indices[age] if counts[i] > 0) / len(age_indices[age]), 2)
                if age_indices[age]
                else 0.0
                for age in AGE_ORDER
            ]
        gene_summaries.append(entry)

    result = {
        "cells_total": n_cells,
        "feature_rows": gene_count,
        "nonzero_entries": entries,
        "median_umis_per_cell": round(float(statistics.median(cell_totals)), 1),
        "age_order": list(AGE_ORDER),
        "age_group_cells": [len(age_indices[age]) for age in AGE_ORDER],
        "cluster_order": list(expected_clusters),
        "cluster_cells": [len(cluster_indices[cluster]) for cluster in expected_clusters],
        "genes": gene_summaries,
    }
    return result


def summarize_bulk(bulk_path, *, allow_known_malformed=True):
    expected_header = [
        "Geneid",
        "Chr",
        "Start",
        "End",
        "Strand",
        "Length",
        "Day16_AM_Differentiation_rep_1",
        "Day16_AM_Differentiation_rep_2",
        "Day0_undifferentiated_iPSCs_rep_1",
        "Day0_undifferentiated_iPSCs_rep_2",
    ]
    panel_by_ens = {ens: (symbol, group) for symbol, group, ens in PANEL}
    totals = [0, 0, 0, 0]
    counts_by_gene = {}
    valid_rows = 0
    skipped_lines = 0
    in_known_wrap = False

    with gzip.open(bulk_path, "rt", encoding="utf-8") as source:
        header = source.readline().rstrip("\r\n").split("\t")
        if header != expected_header:
            raise ValueError(f"Unexpected bulk RNA-seq header in {bulk_path.name}: {header}")
        for line_no, raw in enumerate(source, start=2):
            parts = raw.rstrip("\r\n").split("\t")
            is_valid = (
                len(parts) == 10
                and parts[0].startswith("ENSG")
                and all(part.isdigit() for part in parts[5:10])
            )
            if not is_valid:
                if allow_known_malformed and (
                    parts[0] == KNOWN_BULK_MALFORMED_GENE or in_known_wrap
                ):
                    in_known_wrap = True
                    skipped_lines += 1
                    if skipped_lines == KNOWN_BULK_MALFORMED_LINES:
                        in_known_wrap = False
                    continue
                raise ValueError(
                    f"Unexpected malformed bulk row at line {line_no} in {bulk_path.name}: "
                    f"{parts[0][:32]!r}"
                )
            if in_known_wrap:
                raise ValueError(
                    f"Incomplete wrapped record before line {line_no} in {bulk_path.name}"
                )
            valid_rows += 1
            vals = [int(part) for part in parts[6:10]]
            for idx, val in enumerate(vals):
                totals[idx] += val
            gid = parts[0].split(".")[0]
            if gid in panel_by_ens:
                symbol, _ = panel_by_ens[gid]
                if symbol in counts_by_gene:
                    raise ValueError(f"Duplicate panel gene {symbol} in {bulk_path.name}")
                counts_by_gene[symbol] = vals

    if allow_known_malformed and skipped_lines not in (0, KNOWN_BULK_MALFORMED_LINES):
        raise ValueError(f"Unexpected skipped malformed line count: {skipped_lines}")
    if len(counts_by_gene) != len(PANEL):
        missing = [symbol for symbol, _, _ in PANEL if symbol not in counts_by_gene]
        raise ValueError(f"Missing panel genes in {bulk_path.name}: {missing}")
    if any(total <= 0 for total in totals):
        raise ValueError(f"Zero total reads in bulk library: {totals}")

    genes = []
    for symbol, group, ens_id in PANEL:
        d16_1, d16_2, d0_1, d0_2 = counts_by_gene[symbol]
        d16_cpm_1 = d16_1 * 1_000_000.0 / totals[0]
        d16_cpm_2 = d16_2 * 1_000_000.0 / totals[1]
        d0_cpm_1 = d0_1 * 1_000_000.0 / totals[2]
        d0_cpm_2 = d0_2 * 1_000_000.0 / totals[3]
        d0_mean = 0.5 * (d0_cpm_1 + d0_cpm_2)
        d16_mean = 0.5 * (d16_cpm_1 + d16_cpm_2)
        log2_fc = math.log2(
            (d16_mean + BULK_PSEUDOCOUNT_CPM) / (d0_mean + BULK_PSEUDOCOUNT_CPM)
        )
        genes.append(
            {
                "gene": symbol,
                "day0_counts": [d0_1, d0_2],
                "day16_counts": [d16_1, d16_2],
                "day0_cpm": [round(d0_cpm_1, 2), round(d0_cpm_2, 2)],
                "day16_cpm": [round(d16_cpm_1, 2), round(d16_cpm_2, 2)],
                "day0_mean_cpm": round(d0_mean, 2),
                "day16_mean_cpm": round(d16_mean, 2),
                "log2_fc_day16_vs_day0": round(log2_fc, 3),
            }
        )

    return {
        "replicates_per_condition": 2,
        "pseudocount_cpm": BULK_PSEUDOCOUNT_CPM,
        "valid_feature_rows": valid_rows,
        "skipped_malformed_lines": skipped_lines,
        "skipped_note": (
            f"Deposited featureCounts file wraps {KNOWN_BULK_MALFORMED_GENE} (ANK2, not in panel) "
            "across lines 15468-15470 at 32,759 chars; excluded from library totals (<0.012% of reads)."
            if skipped_lines
            else "No malformed lines skipped."
        ),
        "library_total_reads": {
            "day0_rep1": totals[2],
            "day0_rep2": totals[3],
            "day16_rep1": totals[0],
            "day16_rep2": totals[1],
        },
        "genes": genes,
    }


def _shade_color(mean_expr, max_expr=7.5):
    t = max(0.0, min(1.0, mean_expr / max_expr))
    # Interpolate from pale slate-teal (#d7eaec) through teal (#25858b) to deep navy (#143140)
    if t <= 0.5:
        u = t * 2.0
        r = round(215 + (37 - 215) * u)
        g = round(234 + (133 - 234) * u)
        b = round(236 + (139 - 236) * u)
    else:
        u = (t - 0.5) * 2.0
        r = round(37 + (20 - 37) * u)
        g = round(133 + (49 - 133) * u)
        b = round(139 + (64 - 139) * u)
    return f"#{r:02x}{g:02x}{b:02x}"


def render_svg(summary):
    group_colors = {
        "ameloblast_enamel": "#1e7680",
        "epithelium_tf": "#4f5d95",
        "odontoblast_mesenchyme": "#9a6324",
        "trg035_signaling": "#7c3f6e",
    }
    epi_genes = {g["gene"]: g for g in summary["fetal_dental_epithelium"]["genes"]}
    epi_idx = {c: i for i, c in enumerate(summary["fetal_dental_epithelium"]["cluster_order"])}
    mes_genes = {g["gene"]: g for g in summary["fetal_dental_mesenchyme"]["genes"]}
    mes_idx = {c: i for i, c in enumerate(summary["fetal_dental_mesenchyme"]["cluster_order"])}
    bulk_genes = {g["gene"]: g for g in summary["ipsc_bulk_day0_vs_day16"]["genes"]}

    epi_x = [165 + i * 46 for i in range(len(FIGURE_EPITHELIUM_COLS))]
    mes_x = [455 + i * 46 for i in range(len(FIGURE_MESENCHYME_COLS))]
    divider_x = 425

    row_ys = []
    separators = []
    y = 134
    prev_group = None
    for _, group, _ in PANEL:
        if prev_group is not None and group != prev_group:
            separators.append(y - 5)
            y += 12
        row_ys.append(y)
        y += 25
        prev_group = group
    bottom_y = row_ys[-1] + 18

    lfcs = [bulk_genes[symbol]["log2_fc_day16_vs_day0"] for symbol, _, _ in PANEL]
    min_tick = min(-4, int(math.floor(min(lfcs) / 2.0) * 2))
    max_tick = max(10, int(math.ceil(max(lfcs) / 2.0) * 2))
    bar_left = 584.0
    bar_right = 884.0

    def bx(val):
        return bar_left + (bar_right - bar_left) * (val - min_tick) / (max_tick - min_tick)

    zero_x = bx(0.0)
    epi_n = summary["fetal_dental_epithelium"]["cells_total"]
    mes_n = summary["fetal_dental_mesenchyme"]["cells_total"]

    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 664" role="img" '
        'aria-labelledby="title desc">',
        '  <title id="title">Tooth development and iPSC ameloblast marker expression in GSE184749</title>',
        '  <desc id="desc">Left: dot plot of detection percentage and mean log2(CP10K+1) across '
        "six fetal dental epithelium and two mesenchyme compartments. Right: Day 16 versus Day 0 "
        "iPSC ameloblast differentiation bulk RNA-seq log2 fold change.</desc>",
        '  <rect width="940" height="664" fill="#f8fafc"/>',
        '  <g font-family="sans-serif" fill="#182639">',
        '    <text x="24" y="34" font-size="20" font-weight="700">'
        "Human tooth development and iPSC ameloblast markers (GSE184749)</text>",
        f'    <text x="24" y="56" font-size="13" fill="#475569">'
        f"Fetal tooth sci-RNA-seq ({epi_n:,} epithelial + {mes_n:,} mesenchymal cells, 9–22 gw) "
        f"vs. Day 16 / Day 0 iPSC bulk RNA-seq</text>",
        '    <text x="280" y="88" font-size="11.5" font-weight="600" text-anchor="middle" '
        'fill="#475569">Fetal epithelium</text>',
        '    <text x="478" y="88" font-size="11.5" font-weight="600" text-anchor="middle" '
        'fill="#475569">Mesenchyme</text>',
        '    <text x="734" y="88" font-size="11.5" font-weight="600" text-anchor="middle" '
        'fill="#475569">iPSC bulk Day 16 vs. Day 0 (log₂FC)</text>',
        f'    <path d="M {divider_x} 96 V {bottom_y}" stroke="#94a3b8" stroke-dasharray="3 3"/>',
    ]

    for col, cx in zip(FIGURE_EPITHELIUM_COLS, epi_x, strict=True):
        lines.append(
            f'    <text x="{cx}" y="110" font-size="12" font-weight="600" text-anchor="middle">{col}</text>'
        )
    for col, cx in zip(FIGURE_MESENCHYME_COLS, mes_x, strict=True):
        lines.append(
            f'    <text x="{cx}" y="110" font-size="12" font-weight="600" text-anchor="middle">{col}</text>'
        )

    for tick in range(min_tick, max_tick + 1, 2):
        tx = bx(tick)
        stroke = "#607586" if tick == 0 else "#d4dde7"
        lines.extend(
            [
                f'    <path d="M {tx:.1f} 116 V {bottom_y}" stroke="{stroke}"/>',
                f'    <text x="{tx:.1f}" y="{bottom_y + 18}" font-size="12" '
                f'text-anchor="middle" fill="#475569">{tick:+d}</text>'
                if tick != 0
                else f'    <text x="{tx:.1f}" y="{bottom_y + 18}" font-size="12" '
                f'text-anchor="middle" fill="#182639">0</text>',
            ]
        )

    for sep_y in separators:
        lines.append(f'    <path d="M 24 {sep_y} H 916" stroke="#e2e8f0"/>')

    for (symbol, group, _), ry in zip(PANEL, row_ys, strict=True):
        gcolor = group_colors[group]
        lines.extend(
            [
                f'    <rect x="20" y="{ry - 8}" width="4" height="16" rx="2" fill="{gcolor}"/>',
                f'    <text x="32" y="{ry + 4}" font-size="13" font-weight="600">{symbol}</text>',
            ]
        )
        eg = epi_genes[symbol]
        for col, cx in zip(FIGURE_EPITHELIUM_COLS, epi_x, strict=True):
            ci = epi_idx[col]
            det = eg["cluster_det_pct"][ci]
            expr = eg["cluster_log2_cp10k"][ci]
            if det <= 0.0:
                lines.append(f'    <circle cx="{cx}" cy="{ry}" r="1.4" fill="#cbd5e1"/>')
            else:
                rad = 2.0 + 7.5 * math.sqrt(min(det, 100.0) / 100.0)
                fill = _shade_color(expr)
                lines.append(
                    f'    <circle cx="{cx}" cy="{ry}" r="{rad:.1f}" fill="{fill}" '
                    f'stroke="#143140" stroke-opacity=".22" stroke-width="0.7"/>'
                )
        mg = mes_genes[symbol]
        for col, cx in zip(FIGURE_MESENCHYME_COLS, mes_x, strict=True):
            ci = mes_idx[col]
            det = mg["cluster_det_pct"][ci]
            expr = mg["cluster_log2_cp10k"][ci]
            if det <= 0.0:
                lines.append(f'    <circle cx="{cx}" cy="{ry}" r="1.4" fill="#cbd5e1"/>')
            else:
                rad = 2.0 + 7.5 * math.sqrt(min(det, 100.0) / 100.0)
                fill = _shade_color(expr)
                lines.append(
                    f'    <circle cx="{cx}" cy="{ry}" r="{rad:.1f}" fill="{fill}" '
                    f'stroke="#143140" stroke-opacity=".22" stroke-width="0.7"/>'
                )

        lfc = bulk_genes[symbol]["log2_fc_day16_vs_day0"]
        x_end = bx(lfc)
        if abs(lfc) < 0.05:
            lines.append(f'    <circle cx="{zero_x:.1f}" cy="{ry}" r="3.2" fill="#64748b"/>')
            lines.append(
                f'    <text x="{zero_x + 7:.1f}" y="{ry + 4}" font-size="11" fill="#475569">{lfc:+.1f}</text>'
            )
        elif lfc > 0:
            w = max(1.5, x_end - zero_x)
            lines.append(
                f'    <rect x="{zero_x:.1f}" y="{ry - 6}" width="{w:.1f}" height="12" rx="2" fill="#25858b"/>'
            )
            lines.append(
                f'    <text x="{x_end + 5:.1f}" y="{ry + 4}" font-size="11" fill="#143140">{lfc:+.1f}</text>'
            )
        else:
            w = max(1.5, zero_x - x_end)
            lines.append(
                f'    <rect x="{x_end:.1f}" y="{ry - 6}" width="{w:.1f}" height="12" rx="2" fill="#b4533c"/>'
            )
            lines.append(
                f'    <text x="{x_end - 5:.1f}" y="{ry + 4}" font-size="11" text-anchor="end" '
                f'fill="#7c2d12">{lfc:+.1f}</text>'
            )

    # Compact legend
    ly = bottom_y + 42
    lines.extend(
        [
            f'    <text x="24" y="{ly + 4}" font-size="11.5" fill="#475569">Detected %:</text>',
            f'    <circle cx="105" cy="{ly}" r="{2.0 + 7.5 * math.sqrt(0.1):.1f}" fill="#64748b"/>',
            f'    <text x="115" y="{ly + 4}" font-size="11" fill="#475569">10%</text>',
            f'    <circle cx="155" cy="{ly}" r="{2.0 + 7.5 * math.sqrt(0.5):.1f}" fill="#64748b"/>',
            f'    <text x="167" y="{ly + 4}" font-size="11" fill="#475569">50%</text>',
            f'    <circle cx="209" cy="{ly}" r="{2.0 + 7.5 * math.sqrt(0.9):.1f}" fill="#64748b"/>',
            f'    <text x="223" y="{ly + 4}" font-size="11" fill="#475569">90%</text>',
            f'    <text x="270" y="{ly + 4}" font-size="11.5" fill="#475569">Mean log₂(CP10K+1):</text>',
        ]
    )
    for idx, (val, lbl) in enumerate(((0.5, "0.5"), (2.5, "2.5"), (5.0, "5.0"), (7.5, "7.5"))):
        sx = 398 + idx * 36
        lines.extend(
            [
                f'    <rect x="{sx}" y="{ly - 6}" width="12" height="12" rx="2" fill="{_shade_color(val)}"/>',
                f'    <text x="{sx + 15}" y="{ly + 4}" font-size="10.5" fill="#475569">{lbl}</text>',
            ]
        )

    legend_groups = (
        ("ameloblast_enamel", "Ameloblast"),
        ("epithelium_tf", "Epi TF"),
        ("odontoblast_mesenchyme", "Odonto/Mes"),
        ("trg035_signaling", "TRG035/Signal"),
    )
    gx = 564
    for gkey, glabel in legend_groups:
        lines.extend(
            [
                f'    <rect x="{gx}" y="{ly - 6}" width="8" height="12" rx="2" fill="{group_colors[gkey]}"/>',
                f'    <text x="{gx + 12}" y="{ly + 4}" font-size="11" fill="#475569">{glabel}</text>',
            ]
        )
        gx += 18 + len(glabel) * 6 + 14

    lines.extend(
        [
            f'    <text x="24" y="{ly + 32}" font-size="11" fill="#64748b">'
            "Agent-run reanalysis of NCBI GEO GSE184749 (Alghadeer et al., Dev Cell 2023) · "
            "descriptive RNA abundance, not clinical proof</text>",
            "  </g>",
            "</svg>",
            "",
        ]
    )
    return "\n".join(lines)


def build_summary(data_dir, *, verify_hashes=True):
    inputs = verify_inputs(data_dir) if verify_hashes else {k: dict(v) for k, v in INPUTS.items()}
    epithelium = summarize_single_cell(
        data_dir / "GSE184749_dental_epithelium_cell_annotations.csv.gz",
        data_dir / "GSE184749_dental_epithelium_gene_annotations.csv.gz",
        data_dir / "GSE184749_dental_epithelium_counts.mtx.gz",
        EPITHELIUM_CLUSTERS,
        include_age_det=True,
    )
    mesenchyme = summarize_single_cell(
        data_dir / "GSE184749_dental_mesenchyme_cell_annotations.csv.gz",
        data_dir / "GSE184749_dental_mesenchyme_gene_annotations.csv.gz",
        data_dir / "GSE184749_dental_mesenchyme_counts.mtx.gz",
        MESENCHYME_CLUSTERS,
        include_age_det=False,
    )
    bulk = summarize_bulk(
        data_dir / "GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz",
    )
    return {
        "schema": SCHEMA_VERSION,
        "geo_series": GEO_SERIES,
        "analysis_date": ANALYSIS_DATE,
        "attribution": "Agent-run public-dataset reanalysis for Anagen; not clinical proof",
        "citations": {
            "geo": "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE184749",
            "alghadeer_2023_dev_cell": {
                "pmid": "37582367",
                "pmcid": "PMC10629594",
                "doi": "10.1016/j.devcel.2023.07.013",
            },
            "patni_2026_ijos": {
                "pmid": "41765949",
                "pmcid": "PMC12950815",
                "doi": "10.1038/s41368-026-00429-4",
            },
        },
        "normalization": {
            "single_cell": "Per-cell CP10K (UMI * 10,000 / total_cell_UMI); mean log2(CP10K + 1) and % cells > 0 UMI",
            "bulk_rnaseq": "CPM across valid featureCounts rows; log2((mean_day16_cpm + 0.5) / (mean_day0_cpm + 0.5))",
        },
        "inputs": inputs,
        "panel": [
            {"gene": symbol, "group": group, "ensembl_id": ens_id}
            for symbol, group, ens_id in PANEL
        ],
        "fetal_dental_epithelium": epithelium,
        "fetal_dental_mesenchyme": mesenchyme,
        "ipsc_bulk_day0_vs_day16": bulk,
    }


def format_compact_json(value, level=0):
    pad = "  " * level
    child_pad = "  " * (level + 1)
    if isinstance(value, list):
        if all(isinstance(item, (int, float, str, bool)) or item is None for item in value):
            return "[" + ", ".join(json.dumps(item) for item in value) + "]"
        items = ",\n".join(f"{child_pad}{format_compact_json(item, level + 1)}" for item in value)
        return f"[\n{items}\n{pad}]"
    if isinstance(value, dict):
        if not value:
            return "{}"
        if all(isinstance(v, (int, float, str, bool)) or v is None for v in value.values()) and len(
            value
        ) <= 3 and all(len(str(v)) < 28 for v in value.values()):
            pairs = ", ".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in value.items())
            return "{ " + pairs + " }"
        pairs = ",\n".join(
            f"{child_pad}{json.dumps(k)}: {format_compact_json(v, level + 1)}"
            for k, v in value.items()
        )
        return "{\n" + pairs + "\n" + pad + "}"
    return json.dumps(value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", required=True, type=Path)
    parser.add_argument("--out-dir", required=True, type=Path)
    args = parser.parse_args()

    summary = build_summary(args.data_dir, verify_hashes=True)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "tooth-markers.json").write_text(
        format_compact_json(summary) + "\n", encoding="utf-8"
    )
    (args.out_dir / "tooth-markers.svg").write_text(render_svg(summary), encoding="utf-8")


if __name__ == "__main__":
    main()

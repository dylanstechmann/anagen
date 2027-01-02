"""Stratify scalp/follicle target expression across adult human hair-follicle compartments in GSE129611."""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import math
import sys
import tarfile
from pathlib import Path
from typing import Any
from xml.sax.saxutils import escape

import numpy as np

ARCHIVE_URL = (
    "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE129nnn/GSE129611/"
    "suppl/GSE129611_RAW.tar"
)
ARCHIVE_SHA256 = "c16d9a850aa803ef5ce07b5d5b6bd1c06c290996117c63cfad8ef2728e7c94b6"
ARCHIVE_SIZE_BYTES = 21893120

HCA_PROJECT_ID = "8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f"
HCA_PROJECT_URL = f"https://explore.data.humancellatlas.org/projects/{HCA_PROJECT_ID}"
ANALYZED_DATE = "2027-01-02"

MIN_DETECTED_GENES = 200
MAX_MITOCHONDRIAL_PCT = 5.0
ZSCORE_ASSIGNMENT_THRESHOLD = 0.5
SCALE_FACTOR = 10_000.0

TARGET_PANEL = ("LDHA", "MPC1", "MPC2", "AR", "SRD5A2", "PPARG", "PKM")

LIBRARIES = (
    {
        "geo_sample": "GSM3717034",
        "library": "DS1",
        "platform_key": "drop_seq",
        "platform_label": "Drop-seq",
        "member_name": "GSM3717034_DS1-Rie_4_comb_clean.dge.txt.gz",
        "sha256": "11c985bbe2d6a43e1fd71e16c983e961e3cf7f509dd4df4fc23b769ebde30767",
        "size_bytes": 529064,
        "gene_prefix": "",
    },
    {
        "geo_sample": "GSM3717035",
        "library": "DS2",
        "platform_key": "drop_seq",
        "platform_label": "Drop-seq",
        "member_name": "GSM3717035_DS2-Rie_5_comb_clean.dge.txt.gz",
        "sha256": "0c34741734087cf472c82d49cee9ec2e3d65abfbbe454b8ac2cbfc2fa352262f",
        "size_bytes": 722727,
        "gene_prefix": "",
    },
    {
        "geo_sample": "GSM3717036",
        "library": "DS3",
        "platform_key": "drop_seq",
        "platform_label": "Drop-seq",
        "member_name": "GSM3717036_DS3-Rie_6_comb_clean.dge.txt.gz",
        "sha256": "554a8c4c14938c858b1a71a14009e215b6c21066e53f98f055782cf91291a5fa",
        "size_bytes": 1101791,
        "gene_prefix": "",
    },
    {
        "geo_sample": "GSM3717037",
        "library": "10X1",
        "platform_key": "10x_v2",
        "platform_label": "10x 3' v2",
        "member_name": "GSM3717037_10X1data.HFU13.tsv.gz",
        "sha256": "d9ef94f8d99dd9b21ebf7d45d38e6eb502f0989a33b4b7907622f3d3e5072dff",
        "size_bytes": 13742204,
        "gene_prefix": "hg19_",
    },
    {
        "geo_sample": "GSM3717038",
        "library": "10X2",
        "platform_key": "10x_v2",
        "platform_label": "10x 3' v2",
        "member_name": "GSM3717038_10X2-data.HFU14.tsv.gz",
        "sha256": "124682585c3993793db0b7829cf95e58b3315ac9232f6dd858dea71401ea9229",
        "size_bytes": 5784196,
        "gene_prefix": "hg19_",
    },
)

COMPARTMENT_SPECS = (
    ("bulge_hfsc", "Bulge / HFSC", ("KRT15", "CD200", "LHX2", "TNC", "DIO2")),
    ("ors_companion", "ORS / companion", ("KRT6A", "KRT16", "KRT17", "KRT75", "SOX9")),
    ("matrix_irs_shaft", "Matrix / IRS / shaft", ("KRT85", "KRT35", "TCHH", "KRT71", "LEF1", "MSX2")),
    ("interfollicular_epi", "Interfollicular epi.", ("KRT1", "KRT10", "IVL", "FLG")),
    ("sweat_apocrine", "Sweat / apocrine", ("DCD", "SCGB1D2", "MUCL1", "PIP", "KRT7")),
    (
        "mesenchymal_dp_fib",
        "Mesenchymal / DP-like",
        ("COL1A1", "COL1A2", "DCN", "LUM", "VCAN", "CORIN", "SOX2", "ACTA2"),
    ),
    ("melanocyte", "Melanocyte", ("PMEL", "DCT", "MLANA", "TYRP1")),
    ("immune", "Immune", ("PTPRC", "CD3D", "CD68", "LYZ", "HLA-DRA", "CD207")),
    ("endothelial", "Endothelial", ("VWF", "CDH5", "CLDN5", "PECAM1")),
)
UNASSIGNED_SPEC = ("basal_other_unassigned", "Other basal / unass.")

WATCH_GENES = frozenset(TARGET_PANEL) | frozenset(
    gene for _, _, markers in COMPARTMENT_SPECS for gene in markers
) | frozenset({"KRT14", "KRT5"})


def strip_gene_prefix(raw_gene: str, expected_prefix: str = "") -> str:
    """Strip quotes and an optional genome prefix (such as 'hg19_') from a gene symbol."""
    cleaned = raw_gene.strip().strip('"')
    if expected_prefix:
        if not cleaned.startswith(expected_prefix):
            raise ValueError(f"Expected gene prefix {expected_prefix!r} on {cleaned!r}")
        return cleaned[len(expected_prefix) :]
    return cleaned


def compute_qc_mask(
    detected_genes: np.ndarray,
    total_umis: np.ndarray,
    mt_umis: np.ndarray,
    min_genes: int = MIN_DETECTED_GENES,
    max_mt_pct: float = MAX_MITOCHONDRIAL_PCT,
) -> tuple[np.ndarray, np.ndarray]:
    """Return mitochondrial percentage per barcode and boolean QC-pass mask."""
    mt_pct = np.zeros_like(total_umis, dtype=np.float64)
    np.divide(mt_umis * 100.0, total_umis, out=mt_pct, where=total_umis > 0)
    mask = (detected_genes >= min_genes) & (total_umis > 0) & (mt_pct <= max_mt_pct)
    return mt_pct, mask


def normalize_log1p_cp10k(raw_counts: np.ndarray, total_umis: np.ndarray) -> np.ndarray:
    """Compute log1p(counts per 10,000 UMIs) for each cell."""
    scaled = np.zeros_like(raw_counts, dtype=np.float64)
    np.divide(raw_counts * SCALE_FACTOR, total_umis, out=scaled, where=total_umis > 0)
    return np.log1p(scaled)


def assign_compartments(
    raw_by_gene: dict[str, np.ndarray],
    expr_by_gene: dict[str, np.ndarray],
    n_cells: int,
    threshold: float = ZSCORE_ASSIGNMENT_THRESHOLD,
) -> np.ndarray:
    """Assign each cell exclusively to its top z-scored canonical compartment signature."""
    if n_cells == 0:
        return np.empty(0, dtype=np.int64)

    score_rows = []
    marker_detected_rows = []
    for _, _, markers in COMPARTMENT_SPECS:
        z_vectors = []
        detected_any = np.zeros(n_cells, dtype=bool)
        for gene in markers:
            raw = raw_by_gene.get(gene)
            expr = expr_by_gene.get(gene)
            if raw is None or expr is None:
                continue
            detected_any |= raw > 0
            sd = float(np.std(expr))
            if sd > 0.0:
                z_vectors.append((expr - float(np.mean(expr))) / sd)
        if z_vectors:
            score_rows.append(np.mean(z_vectors, axis=0))
        else:
            score_rows.append(np.full(n_cells, -np.inf, dtype=np.float64))
        marker_detected_rows.append(detected_any)

    score_matrix = np.vstack(score_rows)
    detected_matrix = np.vstack(marker_detected_rows)
    best_idx = np.argmax(score_matrix, axis=0)
    best_score = score_matrix[best_idx, np.arange(n_cells)]
    best_has_marker = detected_matrix[best_idx, np.arange(n_cells)]
    return np.where((best_score >= threshold) & best_has_marker, best_idx, -1)


def summarize_target_subset(
    raw_by_gene: dict[str, np.ndarray],
    expr_by_gene: dict[str, np.ndarray],
    present_by_gene: dict[str, bool],
    mask: np.ndarray,
    *,
    compact: bool = True,
) -> dict[str, dict[str, Any]]:
    """Summarize detection fraction and mean log1p(CP10K) for every gene in TARGET_PANEL."""
    n = int(np.sum(mask))
    out: dict[str, dict[str, Any]] = {}
    for gene in TARGET_PANEL:
        present = bool(present_by_gene.get(gene, False))
        if n == 0 or not present:
            if compact:
                out[gene] = {"det": 0.0, "mean": 0.0}
            else:
                out[gene] = {
                    "in_matrix": present,
                    "detected_cells": 0,
                    "detection_pct": 0.0,
                    "mean_log1p_cp10k": 0.0,
                    "mean_log1p_cp10k_positive": 0.0,
                }
            continue
        raw = raw_by_gene[gene][mask]
        expr = expr_by_gene[gene][mask]
        pos = raw > 0
        pos_count = int(np.sum(pos))
        det_pct = round(100.0 * pos_count / n, 2)
        mean_all = round(float(np.mean(expr)), 4)
        if compact:
            out[gene] = {"det": det_pct, "mean": mean_all}
        else:
            mean_pos = round(float(np.mean(expr[pos])), 4) if pos_count > 0 else 0.0
            out[gene] = {
                "in_matrix": True,
                "detected_cells": pos_count,
                "detection_pct": det_pct,
                "mean_log1p_cp10k": mean_all,
                "mean_log1p_cp10k_positive": mean_pos,
            }
    return out


def read_library_matrix(
    archive: tarfile.TarFile,
    spec: dict[str, Any],
    *,
    verify_member_sha256: bool = True,
) -> dict[str, Any]:
    """Stream one compressed dense gene-by-barcode TSV/DGE matrix from the GEO tar archive."""
    entry = archive.getmember(spec["member_name"])
    if not entry.isfile():
        raise ValueError(f"Expected regular file in archive: {spec['member_name']}")

    with archive.extractfile(entry) as raw_stream:
        if raw_stream is None:
            raise ValueError(f"Unable to read archive member: {spec['member_name']}")
        payload = raw_stream.read()

    digest = hashlib.sha256(payload).hexdigest()
    if verify_member_sha256 and digest != spec["sha256"]:
        raise ValueError(
            f"Unexpected SHA-256 for {spec['member_name']}: {digest} (expected {spec['sha256']})"
        )

    prefix = spec["gene_prefix"]
    with gzip.GzipFile(fileobj=_BytesReader(payload)) as gz:
        header_raw = gz.readline()
        if not header_raw:
            raise ValueError(f"Empty matrix file: {spec['member_name']}")
        header_cols = [col.strip().strip('"') for col in header_raw.decode("utf-8").rstrip("\r\n").split("\t")]
        barcodes = header_cols[1:]
        n_cells = len(barcodes)
        if n_cells == 0 or "" in barcodes or len(set(barcodes)) != n_cells:
            raise ValueError(f"Invalid or duplicate cell barcodes in {spec['member_name']}")

        totals = np.zeros(n_cells, dtype=np.float64)
        detected = np.zeros(n_cells, dtype=np.int64)
        mt_totals = np.zeros(n_cells, dtype=np.float64)
        seen_genes: set[str] = set()
        watch_counts: dict[str, np.ndarray] = {}
        present_watch: dict[str, bool] = {gene: False for gene in WATCH_GENES}
        n_genes = 0
        mt_gene_count = 0

        for line_no, raw_line in enumerate(gz, start=2):
            tab_idx = raw_line.find(b"\t")
            if tab_idx <= 0:
                raise ValueError(f"Malformed row {line_no} in {spec['member_name']}")
            gene = strip_gene_prefix(raw_line[:tab_idx].decode("utf-8"), prefix)
            if not gene or gene in seen_genes:
                raise ValueError(f"Empty or duplicate gene {gene!r} on row {line_no} in {spec['member_name']}")
            seen_genes.add(gene)
            n_genes += 1
            if gene in present_watch:
                present_watch[gene] = True
            if gene.startswith("MT-"):
                mt_gene_count += 1

            rest = raw_line[tab_idx + 1 :]
            if not rest.translate(None, b"0\t\r\n"):
                if rest.count(b"\t") + 1 != n_cells:
                    raise ValueError(f"Column count mismatch on zero row {line_no} in {spec['member_name']}")
                if gene in WATCH_GENES:
                    watch_counts[gene] = np.zeros(n_cells, dtype=np.float64)
                continue

            vals = np.fromstring(rest.decode("ascii"), dtype=np.float64, sep="\t")
            if vals.size != n_cells:
                raise ValueError(
                    f"Expected {n_cells} counts on row {line_no} ({gene}) in {spec['member_name']}, got {vals.size}"
                )
            if not np.all(np.isfinite(vals)) or np.any(vals < 0):
                raise ValueError(f"Invalid counts on row {line_no} ({gene}) in {spec['member_name']}")
            totals += vals
            detected += vals > 0
            if gene.startswith("MT-"):
                mt_totals += vals
            if gene in WATCH_GENES:
                watch_counts[gene] = vals

    mt_pct, qc_mask = compute_qc_mask(detected, totals, mt_totals)
    qc_n = int(np.sum(qc_mask))
    qc_totals = totals[qc_mask]
    qc_detected = detected[qc_mask]
    qc_mt = mt_pct[qc_mask]

    qc_raw = {
        gene: (watch_counts[gene][qc_mask] if gene in watch_counts else np.zeros(qc_n, dtype=np.float64))
        for gene in WATCH_GENES
    }
    qc_expr = {gene: normalize_log1p_cp10k(qc_raw[gene], qc_totals) for gene in WATCH_GENES}

    target_in_matrix = {gene: bool(present_watch[gene]) for gene in TARGET_PANEL}
    lib_summary = {
        "geo_sample": spec["geo_sample"],
        "library": spec["library"],
        "platform_key": spec["platform_key"],
        "platform": spec["platform_label"],
        "member_name": spec["member_name"],
        "sha256": digest,
        "size_bytes": len(payload),
        "gene_prefix_stripped": prefix or None,
        "feature_rows": n_genes,
        "mitochondrial_genes_detected": mt_gene_count,
        "barcode_columns": n_cells,
        "qc_cells": qc_n,
        "qc_umis_median": round(float(np.median(qc_totals)), 1) if qc_n else 0.0,
        "qc_detected_genes_median": round(float(np.median(qc_detected)), 1) if qc_n else 0.0,
        "qc_mt_pct_median": round(float(np.median(qc_mt)), 2) if qc_n else 0.0,
        "target_panel_in_matrix": target_in_matrix,
        "target_panel_qc": summarize_target_subset(
            qc_raw, qc_expr, target_in_matrix, np.ones(qc_n, dtype=bool), compact=True
        ),
    }

    return {
        "spec": spec,
        "summary": lib_summary,
        "qc_totals": qc_totals,
        "qc_detected": qc_detected,
        "qc_raw": qc_raw,
        "qc_expr": qc_expr,
        "present_watch": present_watch,
    }


class _BytesReader:
    """Minimal file-like bytes wrapper for gzip.GzipFile without extra copies."""

    def __init__(self, data: bytes) -> None:
        self._buf = memoryview(data)
        self._pos = 0

    def read(self, size: int = -1) -> bytes:
        if size is None or size < 0:
            out = self._buf[self._pos :].tobytes()
            self._pos = len(self._buf)
            return out
        end = min(len(self._buf), self._pos + size)
        out = self._buf[self._pos : end].tobytes()
        self._pos = end
        return out

    def seek(self, offset: int, whence: int = 0) -> int:
        if whence == 0:
            self._pos = max(0, min(len(self._buf), offset))
        elif whence == 1:
            self._pos = max(0, min(len(self._buf), self._pos + offset))
        elif whence == 2:
            self._pos = max(0, min(len(self._buf), len(self._buf) + offset))
        return self._pos

    def tell(self) -> int:
        return self._pos


def summarize_platform(loaded_libs: list[dict[str, Any]], platform_label: str) -> tuple[dict[str, Any], dict[str, Any]]:
    """Pool QC-passing cells within one platform and compute compartment summaries."""
    totals = np.concatenate([item["qc_totals"] for item in loaded_libs])
    detected = np.concatenate([item["qc_detected"] for item in loaded_libs])
    lib_labels = np.concatenate(
        [np.full(item["qc_totals"].size, item["spec"]["library"], dtype=object) for item in loaded_libs]
    )
    n_cells = int(totals.size)

    raw_by_gene = {
        gene: np.concatenate([item["qc_raw"][gene] for item in loaded_libs]) for gene in WATCH_GENES
    }
    expr_by_gene = {
        gene: np.concatenate([item["qc_expr"][gene] for item in loaded_libs]) for gene in WATCH_GENES
    }
    present_by_gene = {
        gene: any(item["present_watch"][gene] for item in loaded_libs) for gene in WATCH_GENES
    }

    assignments = assign_compartments(raw_by_gene, expr_by_gene, n_cells)
    all_mask = np.ones(n_cells, dtype=bool)
    overall_targets = summarize_target_subset(
        raw_by_gene, expr_by_gene, present_by_gene, all_mask, compact=False
    )

    compartments_out = []
    lib_names = [item["spec"]["library"] for item in loaded_libs]
    for idx, (comp_id, comp_label, _) in enumerate(COMPARTMENT_SPECS):
        mask = assignments == idx
        comp_n = int(np.sum(mask))
        compartments_out.append(
            {
                "id": comp_id,
                "label": comp_label,
                "cells": comp_n,
                "share_pct": round(100.0 * comp_n / n_cells, 2) if n_cells else 0.0,
                "library_counts": {
                    lib_name: int(np.sum(mask & (lib_labels == lib_name))) for lib_name in lib_names
                },
                "targets": summarize_target_subset(
                    raw_by_gene, expr_by_gene, present_by_gene, mask, compact=True
                ),
            }
        )

    unassigned_mask = assignments == -1
    unassigned_n = int(np.sum(unassigned_mask))
    compartments_out.append(
        {
            "id": UNASSIGNED_SPEC[0],
            "label": UNASSIGNED_SPEC[1],
            "cells": unassigned_n,
            "share_pct": round(100.0 * unassigned_n / n_cells, 2) if n_cells else 0.0,
            "library_counts": {
                lib_name: int(np.sum(unassigned_mask & (lib_labels == lib_name))) for lib_name in lib_names
            },
            "targets": summarize_target_subset(
                raw_by_gene, expr_by_gene, present_by_gene, unassigned_mask, compact=True
            ),
        }
    )

    platform_summary = {
        "platform_label": platform_label,
        "libraries": [item["spec"]["geo_sample"] for item in loaded_libs],
        "barcode_columns_total": sum(item["summary"]["barcode_columns"] for item in loaded_libs),
        "qc_cells_total": n_cells,
        "qc_umis_median": round(float(np.median(totals)), 1) if n_cells else 0.0,
        "qc_detected_genes_median": round(float(np.median(detected)), 1) if n_cells else 0.0,
        "overall_target_panel": overall_targets,
        "compartments": compartments_out,
    }
    workspace = {
        "raw_by_gene": raw_by_gene,
        "expr_by_gene": expr_by_gene,
        "present_by_gene": present_by_gene,
        "n_cells": n_cells,
    }
    return platform_summary, workspace


def build_marker_gated_sensitivity(workspace: dict[str, Any]) -> list[dict[str, Any]]:
    """Evaluate unscaled canonical marker-positive subsets (overlapping sensitivity check)."""
    raw = workspace["raw_by_gene"]
    expr = workspace["expr_by_gene"]
    present = workspace["present_by_gene"]

    gates = (
        ("bulge_krt15_cd200", "Bulge (KRT15+ & CD200+)", (raw["KRT15"] > 0) & (raw["CD200"] > 0)),
        ("ife_krt1_krt10", "Interfollicular epi. (KRT1+ & KRT10+)", (raw["KRT1"] > 0) & (raw["KRT10"] > 0)),
        (
            "matrix_irs_shaft_markers",
            "Matrix / IRS / shaft (KRT85+ | KRT35+ | TCHH+)",
            (raw["KRT85"] > 0) | (raw["KRT35"] > 0) | (raw["TCHH"] > 0),
        ),
        (
            "mesenchymal_dp_markers",
            "Mesenchymal / DP-like ((SOX2+|CORIN+|VCAN+|COL1A1+) & DCN+)",
            ((raw["SOX2"] > 0) | (raw["CORIN"] > 0) | (raw["VCAN"] > 0) | (raw["COL1A1"] > 0))
            & (raw["DCN"] > 0),
        ),
        ("melanocyte_pmel_mlana", "Melanocyte (PMEL+ & MLANA+)", (raw["PMEL"] > 0) & (raw["MLANA"] > 0)),
        (
            "immune_markers",
            "Immune (PTPRC+ | CD3D+ | CD207+ | LYZ+)",
            (raw["PTPRC"] > 0) | (raw["CD3D"] > 0) | (raw["CD207"] > 0) | (raw["LYZ"] > 0),
        ),
        (
            "endothelial_markers",
            "Endothelial (VWF+ | CDH5+ | CLDN5+ | PECAM1+)",
            (raw["VWF"] > 0) | (raw["CDH5"] > 0) | (raw["CLDN5"] > 0) | (raw["PECAM1"] > 0),
        ),
        ("sweat_apocrine_dcd_krt7", "Sweat / apocrine (DCD+ & KRT7+)", (raw["DCD"] > 0) & (raw["KRT7"] > 0)),
    )

    out = []
    for gate_id, label, mask in gates:
        targets = summarize_target_subset(raw, expr, present, mask, compact=True)
        out.append(
            {
                "id": gate_id,
                "label": label,
                "cells": int(np.sum(mask)),
                "targets": {g: targets[g] for g in ("LDHA", "MPC1", "MPC2", "AR", "PPARG", "PKM")},
            }
        )
    return out


def build_per_library_10x_check(libs_10x: list[dict[str, Any]]) -> dict[str, Any]:
    """Run independent within-library compartment assignment on each 10x library for LDHA/MPC1/MPC2."""
    focus_compartments = ("bulge_hfsc", "ors_companion", "matrix_irs_shaft", "interfollicular_epi", "melanocyte")
    out: dict[str, Any] = {}
    for item in libs_10x:
        plat_summary, _ = summarize_platform([item], item["spec"]["platform_label"])
        by_id = {c["id"]: c for c in plat_summary["compartments"]}
        out[item["spec"]["library"]] = {
            "geo_sample": item["spec"]["geo_sample"],
            "qc_cells": plat_summary["qc_cells_total"],
            "compartments": {
                cid: {
                    "cells": by_id[cid]["cells"],
                    "LDHA": by_id[cid]["targets"]["LDHA"],
                    "MPC1": by_id[cid]["targets"]["MPC1"],
                    "MPC2": by_id[cid]["targets"]["MPC2"],
                }
                for cid in focus_compartments
            },
        }
    return out


def _lerp_color(t: float) -> str:
    """Interpolate a readable light-teal to deep-slate ramp matching Anagen's SVG palette."""
    t = max(0.0, min(1.0, t))
    stops = (
        (0.0, (226, 239, 241)),  # #e2eff1
        (0.5, (42, 138, 145)),   # #2a8a91
        (1.0, (20, 49, 64)),     # #143140
    )
    if t <= 0.5:
        local = t / 0.5
        c0, c1 = stops[0][1], stops[1][1]
    else:
        local = (t - 0.5) / 0.5
        c0, c1 = stops[1][1], stops[2][1]
    r = round(c0[0] + (c1[0] - c0[0]) * local)
    g = round(c0[1] + (c1[1] - c0[1]) * local)
    b = round(c0[2] + (c1[2] - c0[2]) * local)
    return f"#{r:02x}{g:02x}{b:02x}"


def render_figure(result: dict[str, Any]) -> str:
    """Render a deterministic dot-plot SVG of 10x 3' v2 target expression by scalp compartment."""
    plat_10x = result["platforms"]["10x_v2"]
    plat_ds = result["platforms"]["drop_seq"]
    compartments = plat_10x["compartments"]
    overall_10x = plat_10x["overall_target_panel"]

    col_genes = ("LDHA", "PKM", "MPC2", "MPC1", "AR", "PPARG", "SRD5A2")
    max_expr = max(
        (
            comp["targets"][gene]["mean"]
            for comp in compartments
            for gene in col_genes
            if overall_10x[gene]["in_matrix"]
        ),
        default=1.0,
    )
    color_cap = max(2.2, math.ceil(max_expr * 10.0) / 10.0)

    width = 820
    row_h = 33
    top_y = 114
    height = top_y + len(compartments) * row_h + 98
    col_x0 = 264
    col_step = 66
    callout_x = col_x0 + len(col_genes) * col_step + 14

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img"'
        ' aria-labelledby="title desc">',
        '  <title id="title">Adult scalp hair-follicle compartment expression in GSE129611</title>',
        '  <desc id="desc">Dot plot of target-gene detection percentage (dot area) and mean log1p(CP10K)'
        " expression (dot color) across marker-defined adult scalp compartments in GSE129611 10x 3' v2"
        ' libraries. SRD5A2 is absent from all deposited matrices.</desc>',
        f'  <rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>',
        '  <g font-family="sans-serif" fill="#182639">',
        '    <text x="24" y="34" font-size="20" font-weight="700">'
        "Target expression across adult scalp follicle compartments</text>",
        f'    <text x="24" y="56" font-size="13" fill="#475569">'
        f"GSE129611 · 10x 3' v2 (n = {plat_10x['qc_cells_total']:,} QC cells) · "
        "dot area = % detected · color = mean log₁p(CP10K)</text>",
    ]

    # Column headers
    for c_idx, gene in enumerate(col_genes):
        cx = col_x0 + c_idx * col_step
        label_fill = "#64748b" if not overall_10x[gene]["in_matrix"] else "#182639"
        lines.append(
            f'    <text x="{cx}" y="92" font-size="13" font-weight="600" text-anchor="middle"'
            f' fill="{label_fill}">{escape(gene)}</text>'
        )
    lines.append(
        f'    <text x="{callout_x}" y="92" font-size="12" font-weight="600" fill="#475569">LDHA mean</text>'
    )
    lines.append(f'    <path d="M 24 100 H {width - 24}" stroke="#cbd5e1"/>')

    # Rows
    for r_idx, comp in enumerate(compartments):
        cy = top_y + r_idx * row_h + 14
        if r_idx % 2 == 1:
            lines.append(
                f'    <rect x="24" y="{cy - 16}" width="{width - 48}" height="{row_h}" fill="#f1f5f9" rx="3"/>'
            )
        lines.append(
            f'    <text x="30" y="{cy + 4}" font-size="13" font-weight="500">{escape(comp["label"])}</text>'
        )
        lines.append(
            f'    <text x="224" y="{cy + 4}" font-size="12" fill="#475569" text-anchor="end">'
            f'n={comp["cells"]:,}</text>'
        )

        for c_idx, gene in enumerate(col_genes):
            cx = col_x0 + c_idx * col_step
            if not overall_10x[gene]["in_matrix"]:
                lines.append(
                    f'    <text x="{cx}" y="{cy + 4}" font-size="11" fill="#94a3b8" text-anchor="middle">—</text>'
                )
                continue
            stats = comp["targets"][gene]
            det = stats["det"]
            mean_val = stats["mean"]
            if det <= 0.0:
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="2.0" fill="none" stroke="#cbd5e1" stroke-width="1"/>'
                )
            else:
                radius = max(2.4, 11.2 * math.sqrt(det / 100.0))
                fill = _lerp_color(mean_val / color_cap)
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="{radius:.2f}" fill="{fill}"'
                    ' stroke="#143140" stroke-opacity="0.35" stroke-width="0.7"/>'
                )

        ldha = comp["targets"]["LDHA"]
        lines.append(
            f'    <text x="{callout_x}" y="{cy + 4}" font-size="12" fill="#182639">'
            f'{ldha["mean"]:.2f} ({ldha["det"]:.0f}%)</text>'
        )

    # Legend and footnote
    leg_y = top_y + len(compartments) * row_h + 24
    lines.append(f'    <path d="M 24 {leg_y - 16} H {width - 24}" stroke="#cbd5e1"/>')
    lines.append(f'    <text x="24" y="{leg_y + 4}" font-size="12" font-weight="600" fill="#475569">Detected %</text>')
    for idx, pct in enumerate((10, 50, 90)):
        lx = 114 + idx * 62
        r = 11.2 * math.sqrt(pct / 100.0)
        lines.append(
            f'    <circle cx="{lx}" cy="{leg_y}" r="{r:.2f}" fill="#2a8a91"'
            ' stroke="#143140" stroke-opacity="0.35" stroke-width="0.7"/>'
        )
        lines.append(f'    <text x="{lx + r + 5:.1f}" y="{leg_y + 4}" font-size="11" fill="#475569">{pct}%</text>')

    bar_x = 340
    lines.append(
        f'    <text x="{bar_x}" y="{leg_y + 4}" font-size="12" font-weight="600" fill="#475569">'
        "Mean log₁p(CP10K)</text>"
    )
    sw_x = 468
    sw_w = 16
    for i in range(7):
        t = i / 6.0
        lines.append(
            f'    <rect x="{sw_x + i * sw_w}" y="{leg_y - 7}" width="{sw_w}" height="12"'
            f' fill="{_lerp_color(t)}" stroke="#cbd5e1" stroke-width="0.4"/>'
        )
    lines.append(f'    <text x="{sw_x}" y="{leg_y + 18}" font-size="10" fill="#475569">0.0</text>')
    lines.append(
        f'    <text x="{sw_x + 7 * sw_w}" y="{leg_y + 18}" font-size="10" fill="#475569"'
        f' text-anchor="end">{color_cap:.1f}</text>'
    )
    lines.append(
        f'    <text x="598" y="{leg_y + 4}" font-size="11" fill="#64748b">'
        "— absent in matrices (SRD5A2)</text>"
    )

    foot_y = leg_y + 42
    lines.append(
        f'    <text x="24" y="{foot_y}" font-size="11" fill="#475569">'
        f"Drop-seq (3 libs, n = {plat_ds['qc_cells_total']:,} QC cells, median "
        f"{plat_ds['qc_umis_median']:.0f} vs {plat_10x['qc_umis_median']:,.0f} UMIs in 10x) "
        "summarized separately in JSON. Agent-run reanalysis; not clinical proof.</text>"
    )
    lines.extend(["  </g>", "</svg>", ""])
    return "\n".join(lines)


def format_compact_json(value: Any, indent: int = 0) -> str:
    """Serialize JSON deterministically, keeping small primitive/metric containers on one line."""
    pad = " " * indent
    next_pad = " " * (indent + 2)
    if isinstance(value, dict):
        if not value:
            return "{}"
        if all(not isinstance(v, (dict, list)) for v in value.values()):
            one_line = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            if len(one_line) <= 140:
                return one_line
        if all(
            isinstance(v, dict)
            and len(v) <= 2
            and all(not isinstance(inner, (dict, list)) for inner in v.values())
            for v in value.values()
        ):
            return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        items = [
            f"{next_pad}{json.dumps(k, ensure_ascii=False)}: {format_compact_json(v, indent + 2)}"
            for k, v in value.items()
        ]
        return "{\n" + ",\n".join(items) + f"\n{pad}}}"
    if isinstance(value, list):
        if not value:
            return "[]"
        if all(not isinstance(v, (dict, list)) for v in value):
            one_line = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            if len(one_line) <= 140:
                return one_line
        items = [f"{next_pad}{format_compact_json(v, indent + 2)}" for v in value]
        return "[\n" + ",\n".join(items) + f"\n{pad}]"
    return json.dumps(value, ensure_ascii=False)


def analyze_archive(archive_path: Path, *, verify_sha256: bool = True) -> dict[str, Any]:
    """Run the full deterministic GSE129611 compartment analysis from a downloaded GEO tar archive."""
    with archive_path.open("rb") as source:
        archive_digest = hashlib.file_digest(source, "sha256").hexdigest()
    archive_size = archive_path.stat().st_size
    if verify_sha256 and archive_digest != ARCHIVE_SHA256:
        raise ValueError(f"Expected archive SHA-256 {ARCHIVE_SHA256}, got {archive_digest}")

    loaded: list[dict[str, Any]] = []
    with tarfile.open(archive_path, "r:") as archive:
        for spec in LIBRARIES:
            print(
                f"Reading {spec['geo_sample']} ({spec['library']} · {spec['platform_label']})",
                file=sys.stderr,
                flush=True,
            )
            loaded.append(read_library_matrix(archive, spec, verify_member_sha256=verify_sha256))

    libs_10x = [item for item in loaded if item["spec"]["platform_key"] == "10x_v2"]
    libs_ds = [item for item in loaded if item["spec"]["platform_key"] == "drop_seq"]

    plat_10x, ws_10x = summarize_platform(libs_10x, "10x 3' v2")
    plat_ds, _ = summarize_platform(libs_ds, "Drop-seq")

    return {
        "geo_series": "GSE129611",
        "hca_project_id": HCA_PROJECT_ID,
        "hca_project_url": HCA_PROJECT_URL,
        "publication": {
            "citation": "Takahashi et al., J Invest Dermatol 2020;140(4):764-773.e4",
            "pmid": "31676413",
            "pmcid": "PMC7093259",
            "doi": "10.1016/j.jid.2019.07.726",
        },
        "analyzed_date": ANALYZED_DATE,
        "attribution": "Agent-run public-dataset reanalysis for Anagen; not clinical proof and not owner-reviewed.",
        "archive": {
            "url": ARCHIVE_URL,
            "sha256": archive_digest,
            "size_bytes": archive_size,
        },
        "qc_and_method": {
            "min_detected_genes": MIN_DETECTED_GENES,
            "max_mitochondrial_pct": MAX_MITOCHONDRIAL_PCT,
            "normalization": "log1p(counts_per_10000_UMIs)",
            "target_metric_fields": {
                "det": "percent of QC cells with >0 UMIs",
                "mean": "mean log1p(CP10K) across QC cells",
            },
            "compartment_assignment": (
                "Exclusive assignment within each platform to the highest mean z-scored canonical "
                f"marker signature (z >= {ZSCORE_ASSIGNMENT_THRESHOLD} and >= 1 signature marker detected); "
                "remaining QC cells are grouped as basal_other_unassigned."
            ),
        },
        "target_panel": list(TARGET_PANEL),
        "compartment_markers": {cid: list(markers) for cid, _, markers in COMPARTMENT_SPECS},
        "libraries": [item["summary"] for item in loaded],
        "platforms": {
            "10x_v2": plat_10x,
            "drop_seq": plat_ds,
        },
        "per_library_10x_check": build_per_library_10x_check(libs_10x),
        "marker_gated_sensitivity_10x": build_marker_gated_sensitivity(ws_10x),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="downloaded GSE129611_RAW.tar")
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()

    result = analyze_archive(args.archive, verify_sha256=True)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "follicle-states.json").write_text(
        format_compact_json(result) + "\n", encoding="utf-8"
    )
    (args.out_dir / "follicle-states.svg").write_text(
        render_figure(result), encoding="utf-8"
    )


if __name__ == "__main__":
    main()

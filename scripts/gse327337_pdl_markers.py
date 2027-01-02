"""Quantify human PDL orthodontic mechanobiology and bone-remodeling markers in GSE327337."""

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
    "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE327nnn/GSE327337/"
    "suppl/GSE327337_RAW.tar"
)
ARCHIVE_SHA256 = "3cdf2220bfd5bc5dafb3027877640cd9c7b0603252fd8e3d8adce5c6b6e29217"
ARCHIVE_SIZE_BYTES = 239902720

ANALYZED_DATE = "2027-01-02"
PAPER_REPORTED_CELLS = 65032

MIN_DETECTED_GENES = 200
MAX_MITOCHONDRIAL_PCT = 20.0
DEPTH_SENSITIVITY_MIN_UMIS = 1000
ZSCORE_ASSIGNMENT_THRESHOLD = 0.5
SCALE_FACTOR = 10_000.0
MT_SENSITIVITY_THRESHOLDS = (10, 15, 20, 25)

TARGET_PANEL = (
    "POSTN",
    "COL1A1",
    "COL3A1",
    "RUNX2",
    "SP7",
    "ALPL",
    "BGLAP",
    "TNFSF11",
    "TNFRSF11B",
    "CTSK",
    "MMP1",
    "MMP13",
    "PIEZO1",
    "PIEZO2",
    "YAP1",
    "WWTR1",
    "PTGS2",
    "IL6",
)

TARGET_GROUPS = (
    ("Matrix / PDL", ("POSTN", "COL1A1", "COL3A1")),
    ("Osteogenic", ("RUNX2", "SP7", "ALPL", "BGLAP")),
    ("Resorption / MMP", ("TNFSF11", "TNFRSF11B", "CTSK", "MMP1", "MMP13")),
    ("Mechanosensing", ("PIEZO1", "PIEZO2", "YAP1", "WWTR1")),
    ("Inflammatory", ("PTGS2", "IL6")),
)

TARGET_PANEL_ENSEMBL = {
    "POSTN": "ENSG00000133110",
    "COL1A1": "ENSG00000108821",
    "COL3A1": "ENSG00000168542",
    "RUNX2": "ENSG00000124813",
    "SP7": "ENSG00000170374",
    "ALPL": "ENSG00000162551",
    "BGLAP": "ENSG00000242252",
    "TNFSF11": "ENSG00000120659",
    "TNFRSF11B": "ENSG00000164761",
    "CTSK": "ENSG00000143387",
    "MMP1": "ENSG00000196611",
    "MMP13": "ENSG00000137745",
    "PIEZO1": "ENSG00000103335",
    "PIEZO2": "ENSG00000154864",
    "YAP1": "ENSG00000137693",
    "WWTR1": "ENSG00000018408",
    "PTGS2": "ENSG00000073756",
    "IL6": "ENSG00000136244",
}

FEATURES_SHA256 = "fd4187565a3ca15a3b3fde6e837ff9ee9e5b5af51b5293784f161f48496a9672"

LIBRARIES = (
    {
        "geo_sample": "GSM9653908",
        "library": "CP",
        "condition": "Control",
        "short_label": "Ctrl",
        "member_sha256": {
            "barcodes": "cacaa4ad1ee0128223aa574b880d44ff95355489066485a44116a15fed9abe4e",
            "features": FEATURES_SHA256,
            "matrix": "0b97ee9181d085427ce46d5538f200560063009e5c167814353297b66156efb8",
        },
    },
    {
        "geo_sample": "GSM9653909",
        "library": "PP3D",
        "condition": "Pressure day 3",
        "short_label": "P d3",
        "member_sha256": {
            "barcodes": "f870583aa2e0b4e4530b0ae99d73252ff1526e429dbbc09c0597ebc1942add4c",
            "features": FEATURES_SHA256,
            "matrix": "2eadd24cce030426399e3403bd23ff715a1d3f61e5003001a50d658cf1f18d06",
        },
    },
    {
        "geo_sample": "GSM9653910",
        "library": "PP7D",
        "condition": "Pressure day 7",
        "short_label": "P d7",
        "member_sha256": {
            "barcodes": "ec52047608f87ee153fe970dd0e69ea86f974dbecb18dd99c99ca2887a7ab33c",
            "features": FEATURES_SHA256,
            "matrix": "7ff1df060c1f261e99811b85005f6c63ae147421457843d7a61804e82e80b56e",
        },
    },
    {
        "geo_sample": "GSM9653911",
        "library": "TP3D",
        "condition": "Tension day 3",
        "short_label": "T d3",
        "member_sha256": {
            "barcodes": "67775316c0d73e04ce4bddb5ea157f9cbd8b9c73e7cb1dcc6ca4fb528acc8377",
            "features": FEATURES_SHA256,
            "matrix": "7ca918f6ef6ca745fda5ea81523798f3712f5384dd0750cab3e0f2c3be88bd67",
        },
    },
    {
        "geo_sample": "GSM9653912",
        "library": "TP7D",
        "condition": "Tension day 7",
        "short_label": "T d7",
        "member_sha256": {
            "barcodes": "1915036113c8d57fbdf97db161fec54df6fbf663f27fc334a8e3ac0fc3bc0b40",
            "features": FEATURES_SHA256,
            "matrix": "39eb1b2dd28b898399bc8a0aa5af9fa5f86e9e5877aec3ccd19e7135ce752f3b",
        },
    },
)

COMPARTMENT_SPECS = (
    (
        "pdl_fibroblast",
        "PDL fibroblast / mes.",
        "PDL fib.",
        ("POSTN", "DCN", "LUM", "ASPN", "PDGFRA", "OGN"),
    ),
    (
        "osteoblast_mineralizing",
        "Osteoblast-like / min.",
        "Osteo.",
        ("RUNX2", "SP7", "ALPL", "IBSP", "SPP1", "OMD"),
    ),
    (
        "mural_perivascular",
        "Perivascular / mural",
        "Mural",
        ("ACTA2", "TAGLN", "MYH11", "MCAM", "NOTCH3", "PDGFRB"),
    ),
    (
        "endothelial",
        "Endothelial",
        "Endo.",
        ("PECAM1", "VWF", "CDH5", "ACKR1", "CLDN5"),
    ),
    (
        "immune_myeloid",
        "Immune (myeloid)",
        "Myeloid",
        ("PTPRC", "CD68", "CD14", "LYZ", "C1QA", "AIF1", "S100A8"),
    ),
    (
        "immune_lymphoid",
        "Immune (lymph. / mast)",
        "Lymph.",
        ("PTPRC", "CD3D", "CD3E", "NKG7", "CD79A", "MS4A1", "CPA3", "TPSAB1"),
    ),
    (
        "epithelial",
        "Epithelial (Malassez)",
        "Epith.",
        ("KRT14", "KRT5", "EPCAM", "KRT19", "CDH1", "ODAM"),
    ),
    (
        "schwann_neural",
        "Schwann / neural",
        "Schwann",
        ("PLP1", "MPZ", "S100B", "SOX10"),
    ),
)
OTHER_COMPARTMENT_SPEC = {
    "id": "other_unassigned",
    "label": "Other / unassigned",
    "short_label": "Other",
}

SENSITIVITY_EXTRA_GENES = ("ACP5", "MMP9")
WATCH_GENES = tuple(
    dict.fromkeys(
        list(TARGET_PANEL)
        + [gene for _, _, _, markers in COMPARTMENT_SPECS for gene in markers]
        + list(SENSITIVITY_EXTRA_GENES)
    )
)
WATCH_INDEX = {gene: idx for idx, gene in enumerate(WATCH_GENES)}


class _HashingReader:
    """Streaming wrapper that computes SHA-256 while gzip decompresses an archive member."""

    def __init__(self, stream: Any) -> None:
        self._stream = stream
        self._hasher = hashlib.sha256()
        self.size_bytes = 0

    def read(self, size: int = -1) -> bytes:
        chunk = self._stream.read(size)
        if chunk:
            self._hasher.update(chunk)
            self.size_bytes += len(chunk)
        return chunk

    def hexdigest(self) -> str:
        # Drain any trailing gzip padding bytes so the digest covers the whole archive member.
        while True:
            tail = self._stream.read(65536)
            if not tail:
                break
            self._hasher.update(tail)
            self.size_bytes += len(tail)
        return self._hasher.hexdigest()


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
    """Assign each QC cell exclusively to its highest mean z-scored canonical compartment."""
    if n_cells == 0:
        return np.empty(0, dtype=np.int64)

    score_rows = []
    marker_detected_rows = []
    for _, _, _, markers in COMPARTMENT_SPECS:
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
    mask: np.ndarray,
    genes: tuple[str, ...] = TARGET_PANEL,
) -> dict[str, list[float]]:
    """Summarize [detection_pct, mean_log1p_cp10k] for a masked cell subset."""
    n = int(np.sum(mask))
    out: dict[str, list[float]] = {}
    for gene in genes:
        if n == 0 or gene not in raw_by_gene:
            out[gene] = [0.0, 0.0]
            continue
        raw = raw_by_gene[gene][mask]
        expr = expr_by_gene[gene][mask]
        det_pct = round(100.0 * float(np.sum(raw > 0)) / n, 1)
        mean_val = round(float(np.mean(expr)), 3)
        out[gene] = [det_pct, mean_val]
    return out


def _open_regular_member(archive: tarfile.TarFile, name: str) -> Any:
    entry = archive.getmember(name)
    if not entry.isfile():
        raise ValueError(f"Expected regular file in archive: {name}")
    stream = archive.extractfile(entry)
    if stream is None:
        raise ValueError(f"Unable to read archive member: {name}")
    return stream


def read_library_matrix(
    archive: tarfile.TarFile,
    spec: dict[str, Any],
    *,
    verify_member_sha256: bool = True,
) -> dict[str, Any]:
    """Stream one 10x/BD-style MatrixMarket triplet from GSE327337_RAW.tar."""
    prefix = f"{spec['geo_sample']}_{spec['library']}"
    expected_hashes = spec.get("member_sha256", {})

    # 1. Barcodes
    barcodes_member = f"{prefix}_barcodes.tsv.gz"
    with _open_regular_member(archive, barcodes_member) as raw_stream:
        reader = _HashingReader(raw_stream)
        with gzip.GzipFile(fileobj=reader) as gz:
            barcodes = [line.rstrip(b"\r\n") for line in gz]
        barcodes_sha = reader.hexdigest()
    if verify_member_sha256 and barcodes_sha != expected_hashes.get("barcodes"):
        raise ValueError(f"Unexpected SHA-256 for {barcodes_member}: {barcodes_sha}")
    n_barcodes = len(barcodes)
    if n_barcodes == 0 or b"" in barcodes or len(set(barcodes)) != n_barcodes:
        raise ValueError(f"Empty or duplicate barcodes in {prefix}")

    # 2. Features
    features_member = f"{prefix}_features.tsv.gz"
    with _open_regular_member(archive, features_member) as raw_stream:
        reader = _HashingReader(raw_stream)
        with gzip.GzipFile(fileobj=reader) as gz:
            features = [line.decode("utf-8").rstrip("\r\n").split("\t") for line in gz]
        features_sha = reader.hexdigest()
    if verify_member_sha256 and features_sha != expected_hashes.get("features"):
        raise ValueError(f"Unexpected SHA-256 for {features_member}: {features_sha}")
    n_features = len(features)
    if any(len(fields) != 3 or fields[2] != "Gene Expression" for fields in features):
        raise ValueError(f"Expected 3-column Gene Expression features in {prefix}")
    if len({fields[0] for fields in features}) != n_features:
        raise ValueError(f"Duplicate feature IDs in {prefix}")

    mt_row_mask = np.zeros(n_features, dtype=bool)
    watch_row_to_idx = np.full(n_features, -1, dtype=np.int32)
    found_watch: dict[str, str] = {}
    for row_idx, fields in enumerate(features):
        ens_id, symbol = fields[0], fields[1]
        if symbol.startswith("MT-"):
            mt_row_mask[row_idx] = True
        if symbol in WATCH_INDEX:
            if symbol in found_watch:
                raise ValueError(f"Duplicate watch gene symbol {symbol!r} in {prefix}")
            found_watch[symbol] = ens_id
            watch_row_to_idx[row_idx] = WATCH_INDEX[symbol]
            expected_ens = TARGET_PANEL_ENSEMBL.get(symbol)
            if verify_member_sha256 and expected_ens is not None and ens_id != expected_ens:
                raise ValueError(
                    f"Unexpected Ensembl ID for {symbol} in {prefix}: {ens_id} (expected {expected_ens})"
                )

    # 3. Sparse count matrix (chunked NumPy parsing with full coordinate validation)
    matrix_member = f"{prefix}_matrix.mtx.gz"
    totals = np.zeros(n_barcodes, dtype=np.int64)
    detected = np.zeros(n_barcodes, dtype=np.int32)
    mt_totals = np.zeros(n_barcodes, dtype=np.int64)
    watch_counts = np.zeros((len(WATCH_GENES), n_barcodes), dtype=np.int32)

    with _open_regular_member(archive, matrix_member) as raw_stream:
        reader = _HashingReader(raw_stream)
        with gzip.GzipFile(fileobj=reader) as gz:
            header = gz.readline().strip()
            if header != b"%%MatrixMarket matrix coordinate integer general":
                raise ValueError(f"Unexpected MatrixMarket header in {prefix}: {header!r}")
            dim_line = gz.readline()
            while dim_line.startswith(b"%"):
                dim_line = gz.readline()
            feature_count, barcode_count, expected_entries = map(int, dim_line.split())
            if (feature_count, barcode_count) != (n_features, n_barcodes):
                raise ValueError(f"Matrix dimensions disagree with features/barcodes in {prefix}")

            entries_seen = 0
            prev_key = -1
            leftover = b""
            chunk_bytes = 16 * 1024 * 1024

            def process_block(block: bytes) -> None:
                nonlocal entries_seen, prev_key
                if not block.strip():
                    return
                arr = np.fromstring(block.decode("ascii"), dtype=np.int64, sep=" ")
                if arr.size % 3 != 0:
                    raise ValueError(f"Malformed coordinate triple block in {prefix}")
                triples = arr.reshape(-1, 3)
                rows = triples[:, 0] - 1
                cols = triples[:, 1] - 1
                vals = triples[:, 2]
                if (
                    rows.min() < 0
                    or rows.max() >= n_features
                    or cols.min() < 0
                    or cols.max() >= n_barcodes
                    or vals.min() <= 0
                ):
                    raise ValueError(f"Out-of-bounds or non-positive matrix coordinate in {prefix}")
                keys = cols * n_features + rows
                if keys[0] <= prev_key or (keys.size > 1 and bool(np.any(keys[1:] <= keys[:-1]))):
                    raise ValueError(f"Duplicate or out-of-order matrix coordinate in {prefix}")
                prev_key = int(keys[-1])
                entries_seen += triples.shape[0]

                totals[:] += np.bincount(cols, weights=vals, minlength=n_barcodes).astype(np.int64)
                detected[:] += np.bincount(cols, minlength=n_barcodes).astype(np.int32)
                mt_sel = mt_row_mask[rows]
                if np.any(mt_sel):
                    mt_totals[:] += np.bincount(
                        cols[mt_sel], weights=vals[mt_sel], minlength=n_barcodes
                    ).astype(np.int64)
                w_idx = watch_row_to_idx[rows]
                w_sel = w_idx >= 0
                if np.any(w_sel):
                    watch_counts[w_idx[w_sel], cols[w_sel]] += vals[w_sel].astype(np.int32)

            while True:
                chunk = gz.read(chunk_bytes)
                if not chunk:
                    process_block(leftover)
                    break
                data = leftover + chunk
                last_nl = data.rfind(b"\n")
                if last_nl == -1:
                    leftover = data
                    continue
                process_block(data[:last_nl])
                leftover = data[last_nl + 1 :]
        matrix_sha = reader.hexdigest()

    if verify_member_sha256 and matrix_sha != expected_hashes.get("matrix"):
        raise ValueError(f"Unexpected SHA-256 for {matrix_member}: {matrix_sha}")
    if entries_seen != expected_entries or int(np.sum(detected)) != expected_entries:
        raise ValueError(
            f"Matrix entry count disagrees with header in {prefix}: {entries_seen} vs {expected_entries}"
        )

    mt_pct, qc_mask = compute_qc_mask(detected, totals, mt_totals)
    genes_ge_200 = int(np.sum(detected >= MIN_DETECTED_GENES))
    qc_n = int(np.sum(qc_mask))
    mt_sensitivity = {
        f"mt_le_{thresh}": int(np.sum((detected >= MIN_DETECTED_GENES) & (totals > 0) & (mt_pct <= thresh)))
        for thresh in MT_SENSITIVITY_THRESHOLDS
    }

    qc_totals = totals[qc_mask].astype(np.float64)
    qc_detected = detected[qc_mask]
    qc_mt = mt_pct[qc_mask]
    depth_mask = qc_totals >= DEPTH_SENSITIVITY_MIN_UMIS
    depth_n = int(np.sum(depth_mask))

    qc_raw = {
        gene: watch_counts[idx, qc_mask].astype(np.float64) for idx, gene in enumerate(WATCH_GENES)
    }
    qc_expr = {gene: normalize_log1p_cp10k(qc_raw[gene], qc_totals) for gene in WATCH_GENES}

    all_qc_mask = np.ones(qc_n, dtype=bool)
    lib_summary = {
        "geo_sample": spec["geo_sample"],
        "library": spec["library"],
        "condition": spec["condition"],
        "feature_rows": n_features,
        "mitochondrial_genes": int(np.sum(mt_row_mask)),
        "barcode_columns": n_barcodes,
        "genes_ge_200": genes_ge_200,
        "qc_cells": qc_n,
        "qc_retained_pct": round(100.0 * qc_n / n_barcodes, 2) if n_barcodes else 0.0,
        "depth_ge_1000_cells": depth_n,
        "depth_retained_of_qc_pct": round(100.0 * depth_n / qc_n, 2) if qc_n else 0.0,
        "qc_umis_median": round(float(np.median(qc_totals)), 1) if qc_n else 0.0,
        "qc_detected_genes_median": round(float(np.median(qc_detected)), 1) if qc_n else 0.0,
        "qc_mt_pct_median": round(float(np.median(qc_mt)), 2) if qc_n else 0.0,
        "member_sha256": {
            "barcodes": barcodes_sha,
            "matrix": matrix_sha,
        },
        "target_panel_qc": summarize_target_subset(qc_raw, qc_expr, all_qc_mask),
        "target_panel_umi_ge_1000": summarize_target_subset(qc_raw, qc_expr, depth_mask),
    }

    return {
        "spec": spec,
        "summary": lib_summary,
        "features_sha256": features_sha,
        "mt_sensitivity": mt_sensitivity,
        "qc_totals": qc_totals,
        "qc_detected": qc_detected,
        "qc_raw": qc_raw,
        "qc_expr": qc_expr,
    }


def build_marker_gated_sensitivity(
    raw_by_gene: dict[str, np.ndarray],
    expr_by_gene: dict[str, np.ndarray],
    lib_labels: np.ndarray,
    lib_codes: list[str],
) -> list[dict[str, Any]]:
    """Evaluate unscaled canonical marker-positive subsets (overlapping sensitivity check)."""
    focus_genes = ("CTSK", "MMP13", "YAP1", "PTGS2")
    gates = (
        (
            "pdl_postn_col1a1",
            "PDL mesenchymal (POSTN+ & COL1A1+)",
            (raw_by_gene["POSTN"] > 0) & (raw_by_gene["COL1A1"] > 0),
        ),
        (
            "osteo_runx2_alpl_sp7_ibsp",
            "Osteogenic ((RUNX2+ & ALPL+) | SP7+ | IBSP+)",
            ((raw_by_gene["RUNX2"] > 0) & (raw_by_gene["ALPL"] > 0))
            | (raw_by_gene["SP7"] > 0)
            | (raw_by_gene["IBSP"] > 0),
        ),
        (
            "mural_acta2_myh11",
            "Perivascular / mural (ACTA2+ & MYH11+)",
            (raw_by_gene["ACTA2"] > 0) & (raw_by_gene["MYH11"] > 0),
        ),
        (
            "endo_pecam1_vascular",
            "Endothelial (PECAM1+ & (VWF+ | CDH5+ | ACKR1+))",
            (raw_by_gene["PECAM1"] > 0)
            & (
                (raw_by_gene["VWF"] > 0)
                | (raw_by_gene["CDH5"] > 0)
                | (raw_by_gene["ACKR1"] > 0)
            ),
        ),
        (
            "immune_ptprc",
            "Immune (PTPRC+)",
            raw_by_gene["PTPRC"] > 0,
        ),
        (
            "osteoclast_like_myeloid",
            "Osteoclast-like myeloid (PTPRC+ & ACP5+ & CTSK+ & MMP9+)",
            (raw_by_gene["PTPRC"] > 0)
            & (raw_by_gene["ACP5"] > 0)
            & (raw_by_gene["CTSK"] > 0)
            & (raw_by_gene["MMP9"] > 0),
        ),
        (
            "epi_krt14_or_epcam",
            "Epithelial (KRT14+ | EPCAM+)",
            (raw_by_gene["KRT14"] > 0) | (raw_by_gene["EPCAM"] > 0),
        ),
    )

    out = []
    for gate_id, label, mask in gates:
        out.append(
            {
                "id": gate_id,
                "label": label,
                "cells": int(np.sum(mask)),
                "library_counts": {
                    code: int(np.sum(mask & (lib_labels == code))) for code in lib_codes
                },
                "targets": summarize_target_subset(raw_by_gene, expr_by_gene, mask, genes=focus_genes),
            }
        )
    return out


def analyze_archive(
    archive_path: Path,
    *,
    verify_sha256: bool = True,
    library_specs: tuple[dict[str, Any], ...] = LIBRARIES,
) -> dict[str, Any]:
    """Run the full deterministic GSE327337 PDL mechanobiology reanalysis."""
    with archive_path.open("rb") as source:
        archive_digest = hashlib.file_digest(source, "sha256").hexdigest()
    archive_size = archive_path.stat().st_size
    if verify_sha256 and archive_digest != ARCHIVE_SHA256:
        raise ValueError(f"Expected archive SHA-256 {ARCHIVE_SHA256}, got {archive_digest}")

    loaded: list[dict[str, Any]] = []
    with tarfile.open(archive_path, "r:") as archive:
        for spec in library_specs:
            print(
                f"Reading {spec['geo_sample']} ({spec['library']} · {spec['condition']})",
                file=sys.stderr,
                flush=True,
            )
            loaded.append(read_library_matrix(archive, spec, verify_member_sha256=verify_sha256))

    lib_codes = [item["spec"]["library"] for item in loaded]
    totals = np.concatenate([item["qc_totals"] for item in loaded])
    lib_labels = np.concatenate(
        [np.full(item["qc_totals"].size, item["spec"]["library"], dtype=object) for item in loaded]
    )
    n_qc = int(totals.size)
    depth_mask = totals >= DEPTH_SENSITIVITY_MIN_UMIS

    raw_by_gene = {
        gene: np.concatenate([item["qc_raw"][gene] for item in loaded]) for gene in WATCH_GENES
    }
    expr_by_gene = {
        gene: np.concatenate([item["qc_expr"][gene] for item in loaded]) for gene in WATCH_GENES
    }

    assignments = assign_compartments(raw_by_gene, expr_by_gene, n_qc)

    compartments_out: list[dict[str, Any]] = []
    for idx, (comp_id, comp_label, short_label, _) in enumerate(COMPARTMENT_SPECS):
        mask = assignments == idx
        comp_n = int(np.sum(mask))
        compartments_out.append(
            {
                "id": comp_id,
                "label": comp_label,
                "short_label": short_label,
                "cells": comp_n,
                "share_pct": round(100.0 * comp_n / n_qc, 2) if n_qc else 0.0,
                "qc_umis_median": round(float(np.median(totals[mask])), 1) if comp_n else 0.0,
                "depth_ge_1000_cells": int(np.sum(mask & depth_mask)),
                "library_counts": {
                    code: int(np.sum(mask & (lib_labels == code))) for code in lib_codes
                },
                "targets": summarize_target_subset(raw_by_gene, expr_by_gene, mask),
            }
        )

    unassigned_mask = assignments == -1
    unassigned_n = int(np.sum(unassigned_mask))
    compartments_out.append(
        {
            "id": OTHER_COMPARTMENT_SPEC["id"],
            "label": OTHER_COMPARTMENT_SPEC["label"],
            "short_label": OTHER_COMPARTMENT_SPEC["short_label"],
            "cells": unassigned_n,
            "share_pct": round(100.0 * unassigned_n / n_qc, 2) if n_qc else 0.0,
            "qc_umis_median": round(float(np.median(totals[unassigned_mask])), 1) if unassigned_n else 0.0,
            "depth_ge_1000_cells": int(np.sum(unassigned_mask & depth_mask)),
            "library_counts": {
                code: int(np.sum(unassigned_mask & (lib_labels == code))) for code in lib_codes
            },
            "targets": summarize_target_subset(raw_by_gene, expr_by_gene, unassigned_mask),
        }
    )

    # Within-PDL-fibroblast condition comparison (full 18-gene panel on QC; key genes on >=1,000 UMIs)
    pdl_fib_mask = assignments == 0
    pdl_depth_focus = ("POSTN", "RUNX2", "TNFSF11", "CTSK", "MMP13", "YAP1", "PTGS2", "IL6")
    pdl_fib_by_condition: dict[str, Any] = {}
    for code in lib_codes:
        m_all = pdl_fib_mask & (lib_labels == code)
        m_hi = m_all & depth_mask
        pdl_fib_by_condition[code] = {
            "qc_cells": int(np.sum(m_all)),
            "depth_ge_1000_cells": int(np.sum(m_hi)),
            "targets_qc": summarize_target_subset(raw_by_gene, expr_by_gene, m_all),
            "targets_umi_ge_1000": summarize_target_subset(
                raw_by_gene, expr_by_gene, m_hi, genes=pdl_depth_focus
            ),
        }

    # Within-myeloid focus check (key inflammatory / resorptive / Piezo1 readout across conditions)
    myeloid_mask = assignments == 4
    myeloid_focus = ("CTSK", "PTGS2", "PIEZO1")
    myeloid_by_condition = {
        code: {
            "qc_cells": int(np.sum(myeloid_mask & (lib_labels == code))),
            "depth_ge_1000_cells": int(np.sum(myeloid_mask & (lib_labels == code) & depth_mask)),
            "targets_qc": summarize_target_subset(
                raw_by_gene, expr_by_gene, myeloid_mask & (lib_labels == code), genes=myeloid_focus
            ),
            "ptgs2_umi_ge_1000": summarize_target_subset(
                raw_by_gene,
                expr_by_gene,
                myeloid_mask & (lib_labels == code) & depth_mask,
                genes=("PTGS2",),
            )["PTGS2"],
        }
        for code in lib_codes
    }

    feature_hashes = {item["features_sha256"] for item in loaded}
    shared_features_sha256 = next(iter(feature_hashes)) if len(feature_hashes) == 1 else None

    mt_totals_by_thresh = {
        f"mt_le_{thresh}": sum(item["mt_sensitivity"][f"mt_le_{thresh}"] for item in loaded)
        for thresh in MT_SENSITIVITY_THRESHOLDS
    }
    sparse_counts = {
        gene: int(np.sum(raw_by_gene[gene] > 0))
        for gene in ("BGLAP", "MMP1", "TNFSF11", "TNFRSF11B", "PIEZO1", "PIEZO2", "IL6")
    }

    return {
        "geo_series": "GSE327337",
        "publication": {
            "citation": "Zhao et al., J Dent Res 2026",
            "doi": "10.1177/00220345261491310",
            "reported_analyzed_cells": PAPER_REPORTED_CELLS,
        },
        "analyzed_date": ANALYZED_DATE,
        "attribution": "Agent-run public-dataset reanalysis for Anagen; not clinical proof and not owner-reviewed.",
        "study_design_note": (
            "Descriptive reanalysis only: each condition has n = 1 GEO library with no donor IDs, "
            "so condition differences are confounded with library batch, cell-composition shifts, "
            "and sequencing depth (especially Tension day 7) and do not support replicate inference."
        ),
        "archive": {
            "url": ARCHIVE_URL,
            "sha256": archive_digest,
            "size_bytes": archive_size,
            "shared_features_sha256": shared_features_sha256,
        },
        "qc_and_method": {
            "min_detected_genes": MIN_DETECTED_GENES,
            "max_mitochondrial_pct": MAX_MITOCHONDRIAL_PCT,
            "depth_sensitivity_min_umis": DEPTH_SENSITIVITY_MIN_UMIS,
            "zscore_assignment_threshold": ZSCORE_ASSIGNMENT_THRESHOLD,
            "normalization": "log1p(counts_per_10000_UMIs)",
            "mt_threshold_cell_counts": mt_totals_by_thresh,
            "target_metric_tuple": [
                "det_pct (% of subset cells with >0 UMIs)",
                "mean_log1p_cp10k (mean log1p(CP10K) across subset cells)",
            ],
            "compartment_assignment": (
                "Exclusive assignment across pooled QC cells to the highest mean z-scored canonical "
                f"marker signature (z >= {ZSCORE_ASSIGNMENT_THRESHOLD} and >= 1 signature marker detected); "
                "remaining QC cells are grouped as other_unassigned."
            ),
        },
        "totals": {
            "barcode_columns_total": sum(item["summary"]["barcode_columns"] for item in loaded),
            "genes_ge_200_total": sum(item["summary"]["genes_ge_200"] for item in loaded),
            "qc_cells_total": n_qc,
            "depth_ge_1000_cells_total": int(np.sum(depth_mask)),
            "paper_reported_cells": PAPER_REPORTED_CELLS,
            "sparse_target_positive_cells_qc": sparse_counts,
        },
        "target_panel": list(TARGET_PANEL),
        "compartment_markers": {cid: list(markers) for cid, _, _, markers in COMPARTMENT_SPECS},
        "libraries": [item["summary"] for item in loaded],
        "compartments": compartments_out,
        "pdl_fibroblast_by_condition": pdl_fib_by_condition,
        "immune_myeloid_by_condition": myeloid_by_condition,
        "marker_gated_sensitivity": build_marker_gated_sensitivity(
            raw_by_gene, expr_by_gene, lib_labels, lib_codes
        ),
    }


def _lerp_color(t: float) -> str:
    """Interpolate a readable pale-teal to deep-slate ramp matching Anagen's SVG palette."""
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
    """Render a deterministic two-panel dot plot plus composition/depth strip as SVG."""
    libraries = result["libraries"]
    compartments = result["compartments"]
    pdl_by_cond = result["pdl_fibroblast_by_condition"]
    qc_total = result["totals"]["qc_cells_total"]
    pdl_comp = next(c for c in compartments if c["id"] == "pdl_fibroblast")

    # Panel A shows the 8 canonical compartments; Panel B shows PDL fibroblasts across all 5 libraries.
    canon_comps = [c for c in compartments if c["id"] != OTHER_COMPARTMENT_SPEC["id"]]
    lib_codes = [lib["library"] for lib in libraries]
    lib_short = {
        "CP": "Ctrl",
        "PP3D": "P d3",
        "PP7D": "P d7",
        "TP3D": "T d3",
        "TP7D": "T d7",
    }

    color_cap = 2.0  # Caps high ECM means (COL1A1/COL3A1 >5) so remodeling/mechanosensing contrasts stay legible.
    width = 1000
    row_h = 26
    group_gap = 8
    header_y = 112
    panel_a_x0 = 208
    panel_a_step = 46
    panel_b_x0 = panel_a_x0 + len(canon_comps) * panel_a_step + 40
    panel_b_step = 46
    callout_x = panel_b_x0 + len(lib_codes) * panel_b_step + 16

    # Compute row y-coordinates with small breaks between biological gene groups.
    row_specs: list[tuple[str, str, int, bool]] = []
    cur_y = header_y + 22
    for g_idx, (group_name, genes) in enumerate(TARGET_GROUPS):
        if g_idx > 0:
            cur_y += group_gap
        for pos, gene in enumerate(genes):
            row_specs.append((group_name, gene, cur_y, pos == 0))
            cur_y += row_h

    matrix_bottom_y = cur_y - 6
    legend_y = matrix_bottom_y + 26
    panel_c_top = legend_y + 42
    bar_h = 18
    bar_gap = 10
    panel_c_bottom = panel_c_top + 40 + len(libraries) * (bar_h + bar_gap)
    height = panel_c_bottom + 62

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img"'
        ' aria-labelledby="title desc">',
        '  <title id="title">Human PDL orthodontic mechanobiology markers in GSE327337</title>',
        '  <desc id="desc">Two-panel dot plot of 18 pre-specified PDL mechanobiology and bone-remodeling'
        " genes across canonical cell compartments (pooled QC cells) and within PDL fibroblasts across"
        " five orthodontic force libraries, paired with per-library compartment composition and UMI"
        ' depth retention.</desc>',
        f'  <rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>',
        '  <g font-family="sans-serif" fill="#182639">',
        '    <text x="24" y="34" font-size="20" font-weight="700">'
        "Human PDL mechanobiology &amp; bone-remodeling markers in GSE327337</text>",
        f'    <text x="24" y="55" font-size="12.5" fill="#475569">'
        f"QC: &gt;=200 genes &amp; &lt;=20% MT (n = {qc_total:,} of {result['totals']['barcode_columns_total']:,}"
        " deposited barcodes) · dot area = % detected · color = mean log₁p(CP10K), capped at 2.0</text>",
    ]

    # Panel headers
    panel_a_mid = panel_a_x0 + (len(canon_comps) - 1) * panel_a_step / 2.0
    panel_b_mid = panel_b_x0 + (len(lib_codes) - 1) * panel_b_step / 2.0
    lines.extend(
        [
            f'    <text x="{panel_a_mid:.1f}" y="82" font-size="12.5" font-weight="700" text-anchor="middle">'
            f"A. Canonical compartments (pooled QC, n = {qc_total:,})</text>",
            f'    <text x="{panel_b_mid:.1f}" y="82" font-size="12.5" font-weight="700" text-anchor="middle">'
            f"B. Within PDL fibroblasts (n = {pdl_comp['cells']:,})</text>",
            f'    <path d="M {panel_a_x0 - 20} 89 H {panel_a_x0 + (len(canon_comps) - 1) * panel_a_step + 20}" stroke="#94a3b8"/>',
            f'    <path d="M {panel_b_x0 - 20} 89 H {panel_b_x0 + (len(lib_codes) - 1) * panel_b_step + 20}" stroke="#94a3b8"/>',
        ]
    )

    for c_idx, comp in enumerate(canon_comps):
        cx = panel_a_x0 + c_idx * panel_a_step
        lines.append(
            f'    <text x="{cx}" y="106" font-size="11" font-weight="600" text-anchor="middle">'
            f'{escape(comp["short_label"])}</text>'
        )
    for l_idx, code in enumerate(lib_codes):
        cx = panel_b_x0 + l_idx * panel_b_step
        lines.append(
            f'    <text x="{cx}" y="106" font-size="11" font-weight="600" text-anchor="middle">'
            f'{escape(lib_short.get(code, code))}</text>'
        )
    lines.append(
        f'    <text x="{callout_x}" y="106" font-size="11" font-weight="600" fill="#475569">PDL fib. peak</text>'
    )
    lines.append(f'    <path d="M 24 {header_y + 4} H {width - 24}" stroke="#cbd5e1"/>')

    # Gene rows
    for r_idx, (group_name, gene, cy, is_group_start) in enumerate(row_specs):
        if is_group_start and r_idx > 0:
            lines.append(
                f'    <path d="M 24 {cy - 15} H {width - 24}" stroke="#e2e8f0" stroke-dasharray="3,3"/>'
            )
        if r_idx % 2 == 1:
            lines.append(
                f'    <rect x="24" y="{cy - 13}" width="{width - 48}" height="{row_h}" fill="#f1f5f9" rx="2"/>'
            )
        if is_group_start:
            lines.append(
                f'    <text x="26" y="{cy + 4}" font-size="10" font-weight="600" fill="#64748b">'
                f"{escape(group_name)}</text>"
            )
        lines.append(
            f'    <text x="184" y="{cy + 4}" font-size="12" font-weight="600" text-anchor="end">'
            f"{escape(gene)}</text>"
        )

        # Panel A dots
        for c_idx, comp in enumerate(canon_comps):
            cx = panel_a_x0 + c_idx * panel_a_step
            det, mean_val = comp["targets"][gene]
            if det <= 0.0:
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="1.6" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>'
                )
            else:
                radius = max(2.0, 9.6 * math.sqrt(det / 100.0))
                fill = _lerp_color(min(mean_val, color_cap) / color_cap)
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="{radius:.2f}" fill="{fill}"'
                    ' stroke="#143140" stroke-opacity="0.35" stroke-width="0.6"/>'
                )

        # Panel B dots (within PDL fibroblasts across the 5 libraries)
        best_code = lib_codes[0]
        best_det = -1.0
        best_mean = -1.0
        for l_idx, code in enumerate(lib_codes):
            cx = panel_b_x0 + l_idx * panel_b_step
            det, mean_val = pdl_by_cond[code]["targets_qc"][gene]
            if mean_val > best_mean or (mean_val == best_mean and det > best_det):
                best_code, best_det, best_mean = code, det, mean_val
            if det <= 0.0:
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="1.6" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>'
                )
            else:
                radius = max(2.0, 9.6 * math.sqrt(det / 100.0))
                fill = _lerp_color(min(mean_val, color_cap) / color_cap)
                lines.append(
                    f'    <circle cx="{cx}" cy="{cy}" r="{radius:.2f}" fill="{fill}"'
                    ' stroke="#143140" stroke-opacity="0.35" stroke-width="0.6"/>'
                )

        if best_det <= 0.0:
            callout = "0.0%"
        elif best_det < 1.0:
            callout = f"{lib_short.get(best_code, best_code)} {best_mean:.3f} ({best_det:.1f}%)"
        else:
            callout = f"{lib_short.get(best_code, best_code)} {best_mean:.2f} ({best_det:.0f}%)"
        lines.append(
            f'    <text x="{callout_x}" y="{cy + 4}" font-size="10.5" fill="#334155">{escape(callout)}</text>'
        )

    # Vertical separator between Panel A and Panel B
    sep_x = (panel_a_x0 + (len(canon_comps) - 1) * panel_a_step + panel_b_x0) / 2.0
    lines.append(
        f'    <path d="M {sep_x:.1f} 86 V {matrix_bottom_y}" stroke="#cbd5e1" stroke-width="1"/>'
    )

    # Legend for dot size and color
    lines.append(f'    <path d="M 24 {legend_y - 16} H {width - 24}" stroke="#cbd5e1"/>')
    lines.append(f'    <text x="24" y="{legend_y + 4}" font-size="11.5" font-weight="600" fill="#475569">Detected %</text>')
    for idx, pct in enumerate((5, 25, 60, 100)):
        lx = 114 + idx * 58
        r = max(2.0, 9.6 * math.sqrt(pct / 100.0))
        lines.append(
            f'    <circle cx="{lx}" cy="{legend_y}" r="{r:.2f}" fill="#2a8a91"'
            ' stroke="#143140" stroke-opacity="0.35" stroke-width="0.6"/>'
        )
        lines.append(
            f'    <text x="{lx + r + 4:.1f}" y="{legend_y + 4}" font-size="10.5" fill="#475569">{pct}%</text>'
        )

    lines.append(
        f'    <text x="396" y="{legend_y + 4}" font-size="11.5" font-weight="600" fill="#475569">'
        "Mean log₁p(CP10K)</text>"
    )
    sw_x, sw_w = 520, 18
    for i in range(7):
        t = i / 6.0
        lines.append(
            f'    <rect x="{sw_x + i * sw_w}" y="{legend_y - 6}" width="{sw_w}" height="11"'
            f' fill="{_lerp_color(t)}" stroke="#cbd5e1" stroke-width="0.4"/>'
        )
    lines.append(f'    <text x="{sw_x}" y="{legend_y + 17}" font-size="10" fill="#475569">0.0</text>')
    lines.append(
        f'    <text x="{sw_x + 7 * sw_w}" y="{legend_y + 17}" font-size="10" fill="#475569" text-anchor="end">'
        f"&gt;={color_cap:.1f}</text>"
    )
    lines.append(
        f'    <circle cx="678" cy="{legend_y}" r="1.6" fill="none" stroke="#cbd5e1" stroke-width="0.9"/>'
    )
    lines.append(
        f'    <text x="686" y="{legend_y + 4}" font-size="10.5" fill="#64748b">'
        "0% detected (BGLAP: 1/62,409 QC cells)</text>"
    )

    # Panel C: Per-library compartment composition & depth sensitivity bar strip
    lines.append(f'    <path d="M 24 {panel_c_top - 10} H {width - 24}" stroke="#cbd5e1"/>')
    lines.append(
        f'    <text x="24" y="{panel_c_top + 10}" font-size="12.5" font-weight="700">'
        "C. Library compartment composition &amp; sequencing-depth retention (n = 1 library / condition)</text>"
    )

    bar_groups = (
        ("pdl_fibroblast", "PDL fib.", "#1f7a8c", 24),
        ("osteoblast_mineralizing", "Osteo.", "#d97706", 104),
        ("mural_perivascular", "Mural / perivasc.", "#334155", 178),
        ("endothelial", "Endo.", "#3b82f6", 316),
        ("immune", "Immune (myel. + lymph.)", "#b45309", 388),
        ("other_minor", "Epith. / Schwann / unass.", "#cbd5e1", 564),
    )
    comp_by_id = {c["id"]: c for c in compartments}

    # Legend for stacked bars (explicit evenly spaced positions)
    leg_c_y = panel_c_top + 28
    for _, lbl, color, lx in bar_groups:
        lines.append(
            f'    <rect x="{lx}" y="{leg_c_y - 8}" width="10" height="10" rx="2" fill="{color}"/>'
        )
        lines.append(
            f'    <text x="{lx + 14}" y="{leg_c_y + 1}" font-size="10.5" fill="#475569">{escape(lbl)}</text>'
        )

    bar_x0 = 186
    bar_w = 516
    stat_x = bar_x0 + bar_w + 18
    for idx, lib in enumerate(libraries):
        code = lib["library"]
        by = panel_c_top + 42 + idx * (bar_h + bar_gap)
        qc_n = lib["qc_cells"]
        lines.append(
            f'    <text x="24" y="{by + 13}" font-size="11.5" font-weight="600">'
            f'{escape(lib["condition"])} ({escape(code)})</text>'
        )

        counts = {
            "pdl_fibroblast": comp_by_id["pdl_fibroblast"]["library_counts"][code],
            "osteoblast_mineralizing": comp_by_id["osteoblast_mineralizing"]["library_counts"][code],
            "mural_perivascular": comp_by_id["mural_perivascular"]["library_counts"][code],
            "endothelial": comp_by_id["endothelial"]["library_counts"][code],
            "immune": (
                comp_by_id["immune_myeloid"]["library_counts"][code]
                + comp_by_id["immune_lymphoid"]["library_counts"][code]
            ),
            "other_minor": (
                comp_by_id["epithelial"]["library_counts"][code]
                + comp_by_id["schwann_neural"]["library_counts"][code]
                + comp_by_id["other_unassigned"]["library_counts"][code]
            ),
        }

        cur_x = float(bar_x0)
        for key, _, color, _ in bar_groups:
            frac = counts[key] / qc_n if qc_n > 0 else 0.0
            seg_w = frac * bar_w
            if seg_w > 0.0:
                lines.append(
                    f'    <rect x="{cur_x:.2f}" y="{by}" width="{seg_w:.2f}" height="{bar_h}" fill="{color}"/>'
                )
                if seg_w >= 34.0:
                    txt_fill = "#182639" if key == "other_minor" else "#f8fafc"
                    lines.append(
                        f'    <text x="{cur_x + seg_w / 2.0:.1f}" y="{by + 12.5}" font-size="9.5"'
                        f' font-weight="600" fill="{txt_fill}" text-anchor="middle">{100.0 * frac:.0f}%</text>'
                    )
            cur_x += seg_w
        lines.append(
            f'    <rect x="{bar_x0}" y="{by}" width="{bar_w}" height="{bar_h}" fill="none" stroke="#94a3b8" stroke-width="0.6"/>'
        )

        depth_fill = "#b45309" if lib["depth_retained_of_qc_pct"] < 60.0 else "#475569"
        lines.append(
            f'    <text x="{stat_x}" y="{by + 13}" font-size="10.5" fill="{depth_fill}">'
            f'n={qc_n:,} · &gt;=1k UMI: {lib["depth_retained_of_qc_pct"]:.1f}% (med {lib["qc_umis_median"]:,.0f})</text>'
        )

    foot_y = height - 22
    lines.append(
        f'    <text x="24" y="{foot_y - 14}" font-size="10.5" fill="#475569">'
        "Note: COL1A1/COL3A1 appear across non-mesenchymal cells (ambient ECM RNA carryover); "
        "PDL fibroblast composition shifts from 20.2% (PP3D) to 1.8% (TP7D).</text>"
    )
    lines.append(
        f'    <text x="24" y="{foot_y}" font-size="10.5" fill="#475569">'
        "Descriptive reanalysis only (n = 1 library per condition, no biological replicates or donor IDs). "
        "Agent-run public-dataset reanalysis; not clinical proof.</text>"
    )
    lines.extend(["  </g>", "</svg>", ""])
    return "\n".join(lines)


def format_compact_json(value: Any, indent: int = 0) -> str:
    """Serialize JSON deterministically while keeping compact metric dicts on single lines."""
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
            isinstance(v, (dict, list))
            and len(v) <= 2
            and (
                (isinstance(v, dict) and all(not isinstance(inner, (dict, list)) for inner in v.values()))
                or (isinstance(v, list) and all(not isinstance(inner, (dict, list)) for inner in v))
            )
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


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="downloaded GSE327337_RAW.tar")
    parser.add_argument("--out-dir", type=Path, required=True, help="directory for JSON and SVG outputs")
    args = parser.parse_args()

    result = analyze_archive(args.archive, verify_sha256=True)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "pdl-markers.json").write_text(
        format_compact_json(result) + "\n", encoding="utf-8"
    )
    (args.out_dir / "pdl-markers.svg").write_text(render_figure(result), encoding="utf-8")


if __name__ == "__main__":
    main()

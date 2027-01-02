import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = process.cwd();
const ANALYSIS_DIR = join(ROOT, "docs/analyses/gse327337");
const QC_JSON_PATH = join(ANALYSIS_DIR, "library-qc.json");
const JSON_PATH = join(ANALYSIS_DIR, "pdl-markers.json");
const SVG_PATH = join(ANALYSIS_DIR, "pdl-markers.svg");
const README_PATH = join(ANALYSIS_DIR, "README.md");
const SCRIPT_PATH = join(ROOT, "scripts/gse327337_pdl_markers.py");

const SHA256_RE = /^[0-9a-f]{64}$/;
const EXPECTED_TARGETS = [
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
];
const EXPECTED_LIBS = ["CP", "PP3D", "PP7D", "TP3D", "TP7D"];

function assertFiniteMetric(value, label) {
  assert.equal(typeof value, "number", `${label} must be a number`);
  assert.ok(Number.isFinite(value), `${label} must be finite`);
  assert.ok(value >= 0, `${label} must be non-negative`);
}

function assertPct(value, label) {
  assertFiniteMetric(value, label);
  assert.ok(value <= 100, `${label} must be <= 100 (got ${value})`);
}

function assertMetricTuple(tuple, label) {
  assert.ok(Array.isArray(tuple) && tuple.length === 2, `${label} must be [det, mean]`);
  assertPct(tuple[0], `${label}[0] (det)`);
  assertFiniteMetric(tuple[1], `${label}[1] (mean)`);
}

test("pdl-markers.json is compact (< 25 KiB), schema-complete, finite, conserves cell counts, and matches library-qc.json SHA-256", () => {
  const bytes = statSync(JSON_PATH).size;
  assert.ok(bytes > 0 && bytes < 25_600, `JSON must be < 25 KiB (got ${bytes} bytes)`);

  const qcData = JSON.parse(readFileSync(QC_JSON_PATH, "utf8"));
  const data = JSON.parse(readFileSync(JSON_PATH, "utf8"));

  assert.equal(data.geo_series, "GSE327337");
  assert.equal(data.analyzed_date, "2027-01-02");
  assert.equal(data.publication?.doi, "10.1177/00220345261491310");
  assert.equal(data.publication?.reported_analyzed_cells, 65032);
  assert.match(data.attribution, /agent-run/i);
  assert.match(data.attribution, /not clinical proof/i);
  assert.match(data.study_design_note, /n = 1/i);
  assert.match(data.study_design_note, /descriptive/i);

  // Exact archive SHA-256 match with library-qc.json
  assert.match(data.archive?.sha256 ?? "", SHA256_RE);
  assert.equal(data.archive.sha256, qcData.archive_sha256);
  assert.match(data.archive?.shared_features_sha256 ?? "", SHA256_RE);
  assert.ok(Number.isInteger(data.archive?.size_bytes) && data.archive.size_bytes > 0);
  assert.deepEqual(data.target_panel, EXPECTED_TARGETS);

  // QC thresholds & depth sensitivity settings
  assert.equal(data.qc_and_method?.min_detected_genes, 200);
  assert.equal(data.qc_and_method?.max_mitochondrial_pct, 20);
  assert.equal(data.qc_and_method?.depth_sensitivity_min_umis, 1000);
  assert.equal(data.qc_and_method?.mt_threshold_cell_counts?.mt_le_20, data.totals.qc_cells_total);

  // Five GEO libraries matching library-qc.json barcode counts exactly
  assert.equal(data.libraries.length, 5);
  assert.deepEqual(
    data.libraries.map((lib) => lib.library),
    EXPECTED_LIBS,
  );

  const qcBySample = Object.fromEntries(qcData.libraries.map((lib) => [lib.geo_sample, lib]));
  let rawTotal = 0;
  let genes200Total = 0;
  let qcTotal = 0;
  let depthTotal = 0;
  const qcByCode = {};

  for (const lib of data.libraries) {
    const qcRef = qcBySample[lib.geo_sample];
    assert.ok(qcRef, `Unexpected GEO sample ${lib.geo_sample}`);
    assert.equal(lib.library, qcRef.library);
    assert.equal(lib.condition, qcRef.condition);
    assert.equal(lib.barcode_columns, qcRef.barcode_columns);
    assert.equal(lib.feature_rows, qcRef.feature_rows);
    assert.equal(lib.mitochondrial_genes, 13);
    assert.match(lib.member_sha256?.barcodes ?? "", SHA256_RE);
    assert.match(lib.member_sha256?.matrix ?? "", SHA256_RE);

    assert.ok(lib.genes_ge_200 > 0 && lib.genes_ge_200 <= lib.barcode_columns);
    assert.ok(lib.qc_cells > 0 && lib.qc_cells <= lib.genes_ge_200);
    assert.ok(lib.depth_ge_1000_cells > 0 && lib.depth_ge_1000_cells <= lib.qc_cells);
    assertPct(lib.qc_retained_pct, `${lib.library}.qc_retained_pct`);
    assertPct(lib.depth_retained_of_qc_pct, `${lib.library}.depth_retained_of_qc_pct`);
    assertFiniteMetric(lib.qc_umis_median, `${lib.library}.qc_umis_median`);
    assertFiniteMetric(lib.qc_detected_genes_median, `${lib.library}.qc_detected_genes_median`);
    assertPct(lib.qc_mt_pct_median, `${lib.library}.qc_mt_pct_median`);

    for (const gene of EXPECTED_TARGETS) {
      assertMetricTuple(lib.target_panel_qc[gene], `${lib.library}.qc.${gene}`);
      assertMetricTuple(lib.target_panel_umi_ge_1000[gene], `${lib.library}.umi1k.${gene}`);
    }

    rawTotal += lib.barcode_columns;
    genes200Total += lib.genes_ge_200;
    qcTotal += lib.qc_cells;
    depthTotal += lib.depth_ge_1000_cells;
    qcByCode[lib.library] = lib.qc_cells;
  }

  assert.equal(rawTotal, qcData.barcode_columns_total);
  assert.equal(rawTotal, data.totals.barcode_columns_total);
  assert.equal(genes200Total, data.totals.genes_ge_200_total);
  assert.equal(qcTotal, data.totals.qc_cells_total);
  assert.equal(depthTotal, data.totals.depth_ge_1000_cells_total);

  // Compartment cell-count conservation (global and per-library)
  assert.ok(Array.isArray(data.compartments) && data.compartments.length >= 6);
  let compTotal = 0;
  const perLibCompSum = Object.fromEntries(EXPECTED_LIBS.map((code) => [code, 0]));
  for (const comp of data.compartments) {
    assert.ok(Number.isInteger(comp.cells) && comp.cells >= 0);
    assertPct(comp.share_pct, `${comp.id}.share_pct`);
    assertFiniteMetric(comp.qc_umis_median, `${comp.id}.qc_umis_median`);
    assert.ok(comp.depth_ge_1000_cells >= 0 && comp.depth_ge_1000_cells <= comp.cells);
    compTotal += comp.cells;

    let rowSum = 0;
    for (const code of EXPECTED_LIBS) {
      const count = comp.library_counts[code];
      assert.ok(Number.isInteger(count) && count >= 0);
      rowSum += count;
      perLibCompSum[code] += count;
    }
    assert.equal(rowSum, comp.cells, `${comp.id} library_counts must sum to cells`);
    for (const gene of EXPECTED_TARGETS) {
      assertMetricTuple(comp.targets[gene], `${comp.id}.${gene}`);
    }
  }
  assert.equal(compTotal, qcTotal, "compartments must sum to qc_cells_total");
  assert.deepEqual(perLibCompSum, qcByCode, "per-library compartment counts must sum to qc_cells");

  // Within-PDL-fibroblast condition breakdown matches compartment counts
  const pdlComp = data.compartments.find((c) => c.id === "pdl_fibroblast");
  assert.ok(pdlComp, "missing pdl_fibroblast compartment");
  for (const code of EXPECTED_LIBS) {
    const entry = data.pdl_fibroblast_by_condition[code];
    assert.ok(entry, `missing pdl_fibroblast_by_condition.${code}`);
    assert.equal(entry.qc_cells, pdlComp.library_counts[code]);
    assert.ok(entry.depth_ge_1000_cells >= 0 && entry.depth_ge_1000_cells <= entry.qc_cells);
    for (const gene of EXPECTED_TARGETS) {
      assertMetricTuple(entry.targets_qc[gene], `pdl_fib.${code}.qc.${gene}`);
    }
    for (const [gene, tuple] of Object.entries(entry.targets_umi_ge_1000)) {
      assertMetricTuple(tuple, `pdl_fib.${code}.umi1k.${gene}`);
    }
  }

  // Marker-gated sensitivity checks
  assert.ok(
    Array.isArray(data.marker_gated_sensitivity) && data.marker_gated_sensitivity.length >= 6,
  );
  for (const gate of data.marker_gated_sensitivity) {
    assert.ok(Number.isInteger(gate.cells) && gate.cells >= 0);
    const gateSum = Object.values(gate.library_counts).reduce((a, b) => a + b, 0);
    assert.equal(gateSum, gate.cells, `gate ${gate.id} library_counts must sum to cells`);
    for (const [gene, tuple] of Object.entries(gate.targets)) {
      assertMetricTuple(tuple, `gate.${gate.id}.${gene}`);
    }
  }
});

test("pdl-markers.svg is well-formed, uses explicit light card / dark ink, and matches render_figure() byte-for-byte", () => {
  const svg = readFileSync(SVG_PATH, "utf8");
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/);
  assert.match(svg, /<\/svg>\n$/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /<title id="title">[^<]+<\/title>/);
  assert.match(svg, /<desc id="desc">[^<]+<\/desc>/);
  assert.match(svg, /fill="#f8fafc"/);
  assert.match(svg, /fill="#182639"/);
  assert.match(svg, /GSE327337/);
  assert.match(svg, /not clinical proof/i);
  assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
  for (const gene of EXPECTED_TARGETS) {
    assert.ok(svg.includes(`>${gene}<`), `SVG must label target gene ${gene}`);
  }

  const regenerated = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import importlib.util, json, sys",
        "from pathlib import Path",
        "spec = importlib.util.spec_from_file_location('mod', sys.argv[1])",
        "mod = importlib.util.module_from_spec(spec)",
        "spec.loader.exec_module(mod)",
        "data = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))",
        "sys.stdout.write(mod.render_figure(data))",
      ].join("; "),
      SCRIPT_PATH,
      JSON_PATH,
    ],
    { encoding: "utf8" },
  );
  assert.equal(regenerated, svg);
});

test("README.md preserves existing library-qc content and adds mechanobiology findings, depth/n=1 caveats, and disclosures", () => {
  const readme = readFileSync(README_PATH, "utf8");
  const data = JSON.parse(readFileSync(JSON_PATH, "utf8"));

  // Preserved original library QC section & links
  assert.ok(readme.includes("library-qc.json"), "README must preserve library-qc.json link");
  assert.ok(
    readme.includes("genes-per-barcode.svg"),
    "README must preserve genes-per-barcode.svg link",
  );
  assert.ok(
    readme.includes("gse327337_library_qc.py"),
    "README must preserve gse327337_library_qc.py link",
  );
  assert.match(readme, /77,638/);
  assert.match(readme, /65,032/);

  // New mechanobiology section & disclosures
  assert.ok(readme.includes("pdl-markers.json"), "README must link pdl-markers.json");
  assert.ok(readme.includes("pdl-markers.svg"), "README must embed pdl-markers.svg");
  assert.ok(readme.includes("gse327337_pdl_markers.py"), "README must link gse327337_pdl_markers.py");
  assert.ok(readme.includes(data.archive.sha256), "README must include archive SHA-256");
  assert.match(readme, /2027-01-02/);
  assert.match(readme, /agent-run public-dataset reanalysis; not clinical proof/i);
  assert.match(readme, /AI agent|AI-assisted/i);
  assert.match(readme, /n = 1/i);
  assert.match(readme, /1,000/);
  assert.match(readme, /Tension day 7/);
  for (const gene of EXPECTED_TARGETS) {
    assert.ok(readme.includes(gene), `README must mention panel gene ${gene}`);
  }
});

test("gse327337_pdl_markers.py offline unit and synthetic-tar MatrixMarket tests pass without network", () => {
  const pyCode = `
import gzip, io, importlib.util, math, sys, tarfile, tempfile
from pathlib import Path
import numpy as np

spec = importlib.util.spec_from_file_location("mod", sys.argv[1])
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

# 1. QC mask with zero-UMI cell safety and 20% MT cutoff
mt_pct, mask = mod.compute_qc_mask(
    np.array([0, 199, 200, 250, 300]),
    np.array([0, 500, 1000, 1000, 1000]),
    np.array([0, 50, 200, 201, 0]),
)
assert list(mask) == [False, False, True, False, True]
assert mt_pct[0] == 0.0 and math.isclose(mt_pct[2], 20.0)

# 2. log1p(CP10K) exact arithmetic
norm = mod.normalize_log1p_cp10k(np.array([0.0, 5.0, 10.0]), np.array([1000.0, 1000.0, 0.0]))
assert norm[0] == 0.0
assert math.isclose(norm[1], math.log1p(50.0), rel_tol=1e-12)
assert norm[2] == 0.0

# 3. Exclusive compartment assignment
n = 5
raw = {g: np.zeros(n, dtype=np.float64) for g in mod.WATCH_GENES}
raw["POSTN"][0] = raw["DCN"][0] = raw["LUM"][0] = 20.0
raw["RUNX2"][1] = raw["SP7"][1] = raw["ALPL"][1] = 20.0
raw["PECAM1"][2] = raw["VWF"][2] = raw["CDH5"][2] = 20.0
raw["KRT14"][3] = raw["EPCAM"][3] = raw["KRT5"][3] = 20.0
tots = np.full(n, 1000.0, dtype=np.float64)
expr = {g: mod.normalize_log1p_cp10k(raw[g], tots) for g in mod.WATCH_GENES}
assigned = mod.assign_compartments(raw, expr, n)
ids = [mod.COMPARTMENT_SPECS[i][0] if i >= 0 else mod.OTHER_COMPARTMENT_SPEC["id"] for i in assigned]
assert ids == [
    "pdl_fibroblast",
    "osteoblast_mineralizing",
    "endothelial",
    "epithelial",
    "other_unassigned",
], ids

# 4. End-to-end synthetic MatrixMarket tar streaming (2 libraries, depth & MT filtering, render_figure)
watch = list(mod.WATCH_GENES)
feature_rows = [(f"ENSG{i:011d}", g, "Gene Expression") for i, g in enumerate(watch, start=1)]
mt_row_1based = len(feature_rows) + 1
feature_rows.append(("ENSG00000198888", "MT-ND1", "Gene Expression"))
filler_start = len(feature_rows) + 1
for i in range(210):
    feature_rows.append((f"ENSG9{i:010d}", f"G{i}", "Gene Expression"))
n_feat = len(feature_rows)
sym_to_row = {sym: idx for idx, (_, sym, _) in enumerate(feature_rows, start=1)}

def add_gz(tf, name, text):
    payload = gzip.compress(text.encode("utf-8"))
    info = tarfile.TarInfo(name)
    info.size = len(payload)
    tf.addfile(info, io.BytesIO(payload))

def build_mtx(cells_spec):
    triples = []
    for col, (extra_counts, mt_val, filler_count, filler_val) in enumerate(cells_spec, start=1):
        col_entries = {}
        for g, v in extra_counts.items():
            col_entries[sym_to_row[g]] = v
        if mt_val > 0:
            col_entries[mt_row_1based] = mt_val
        for k in range(filler_count):
            col_entries[filler_start + k] = filler_val
        for r in sorted(col_entries):
            triples.append(f"{r} {col} {col_entries[r]}")
    lines = [
        "%%MatrixMarket matrix coordinate integer general",
        f"{n_feat} {len(cells_spec)} {len(triples)}",
        *triples,
    ]
    return "\\n".join(lines) + "\\n"

features_txt = "\\n".join("\\t".join(r) for r in feature_rows) + "\\n"
with tempfile.TemporaryDirectory() as tmp:
    tar_path = Path(tmp) / "synthetic.tar"
    with tarfile.open(tar_path, "w:") as tf:
        # Lib 1 (CP): 4 barcodes -> 2 pass QC (1 with >=1000 UMIs, 1 with <1000 UMIs), 1 fails genes, 1 fails MT%
        add_gz(tf, "GSM1_CP_barcodes.tsv.gz", "BC1\\nBC2\\nBC3\\nBC4\\n")
        add_gz(tf, "GSM1_CP_features.tsv.gz", features_txt)
        add_gz(
            tf,
            "GSM1_CP_matrix.mtx.gz",
            build_mtx([
                ({"POSTN": 10, "DCN": 10, "LUM": 10, "COL1A1": 20}, 20, 200, 5),   # pass QC, >=1k UMI (1070)
                ({"PTPRC": 5, "LYZ": 5, "CD68": 5, "PTGS2": 4}, 20, 200, 2),       # pass QC, <1k UMI (439)
                ({"POSTN": 5}, 10, 50, 2),                                          # fail genes (<200)
                ({"POSTN": 5}, 500, 200, 2),                                        # fail MT% (>20%)
            ]),
        )
        # Lib 2 (PP3D): 2 barcodes -> both pass QC and >=1k UMI
        add_gz(tf, "GSM2_PP3D_barcodes.tsv.gz", "BC1\\nBC2\\n")
        add_gz(tf, "GSM2_PP3D_features.tsv.gz", features_txt)
        add_gz(
            tf,
            "GSM2_PP3D_matrix.mtx.gz",
            build_mtx([
                ({"POSTN": 10, "DCN": 10, "LUM": 10, "PTGS2": 10, "IL6": 5}, 10, 200, 5),
                ({"PECAM1": 10, "VWF": 10, "CDH5": 10}, 10, 200, 5),
            ]),
        )

    syn_specs = (
        {"geo_sample": "GSM1", "library": "CP", "condition": "Control", "short_label": "Ctrl"},
        {"geo_sample": "GSM2", "library": "PP3D", "condition": "Pressure day 3", "short_label": "P d3"},
    )
    res = mod.analyze_archive(tar_path, verify_sha256=False, library_specs=syn_specs)
    assert res["totals"]["barcode_columns_total"] == 6
    assert res["totals"]["qc_cells_total"] == 4
    assert res["totals"]["depth_ge_1000_cells_total"] == 3
    assert res["libraries"][0]["qc_cells"] == 2
    assert res["libraries"][0]["depth_ge_1000_cells"] == 1
    assert sum(c["cells"] for c in res["compartments"]) == 4
    svg = mod.render_figure(res)
    assert svg.startswith("<svg ") and svg.endswith("</svg>\\n")

    # 5. Reject out-of-order MatrixMarket coordinates
    bad_tar = Path(tmp) / "bad.tar"
    with tarfile.open(bad_tar, "w:") as tf:
        add_gz(tf, "GSM1_CP_barcodes.tsv.gz", "BC1\\n")
        add_gz(tf, "GSM1_CP_features.tsv.gz", features_txt)
        bad_mtx = (
            "%%MatrixMarket matrix coordinate integer general\\n"
            f"{n_feat} 1 2\\n"
            "2 1 1\\n"
            "1 1 1\\n"
        )
        add_gz(tf, "GSM1_CP_matrix.mtx.gz", bad_mtx)
    try:
        mod.analyze_archive(bad_tar, verify_sha256=False, library_specs=syn_specs[:1])
        raise AssertionError("Expected ValueError on out-of-order coordinates")
    except ValueError:
        pass

print("OFFLINE_UNIT_OK")
`;
  const out = execFileSync("python3", ["-B", "-c", pyCode, SCRIPT_PATH], {
    encoding: "utf8",
  });
  assert.match(out, /OFFLINE_UNIT_OK/);
});

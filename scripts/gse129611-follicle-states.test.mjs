import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = process.cwd();
const ANALYSIS_DIR = join(ROOT, "docs/analyses/gse129611");
const JSON_PATH = join(ANALYSIS_DIR, "follicle-states.json");
const SVG_PATH = join(ANALYSIS_DIR, "follicle-states.svg");
const README_PATH = join(ANALYSIS_DIR, "README.md");
const SCRIPT_PATH = join(ROOT, "scripts/gse129611_follicle_states.py");

const SHA256_RE = /^[0-9a-f]{64}$/;
const EXPECTED_TARGETS = ["LDHA", "MPC1", "MPC2", "AR", "SRD5A2", "PPARG", "PKM"];

function assertFiniteMetric(value, label) {
  assert.equal(typeof value, "number", `${label} must be a number`);
  assert.ok(Number.isFinite(value), `${label} must be finite`);
  assert.ok(value >= 0, `${label} must be non-negative`);
}

function assertPct(value, label) {
  assertFiniteMetric(value, label);
  assert.ok(value <= 100, `${label} must be <= 100 (got ${value})`);
}

test("follicle-states.json is compact, schema-complete, finite, and conserves cell counts", () => {
  const bytes = statSync(JSON_PATH).size;
  assert.ok(bytes > 0 && bytes < 25_600, `JSON must be < 25 KiB (got ${bytes} bytes)`);

  const data = JSON.parse(readFileSync(JSON_PATH, "utf8"));
  assert.equal(data.geo_series, "GSE129611");
  assert.equal(data.hca_project_id, "8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f");
  assert.equal(data.analyzed_date, "2027-01-02");
  assert.equal(data.publication?.pmid, "31676413");
  assert.match(data.attribution, /agent-run/i);
  assert.match(data.attribution, /not clinical proof/i);

  assert.match(data.archive?.sha256 ?? "", SHA256_RE);
  assert.ok(Number.isInteger(data.archive?.size_bytes) && data.archive.size_bytes > 0);
  assert.deepEqual(data.target_panel, EXPECTED_TARGETS);

  // Five GEO libraries separated into Drop-seq (3) and 10x 3' v2 (2)
  assert.equal(data.libraries.length, 5);
  const byPlatform = { drop_seq: [], "10x_v2": [] };
  for (const lib of data.libraries) {
    assert.match(lib.geo_sample, /^GSM\d+$/);
    assert.match(lib.sha256, SHA256_RE);
    assert.ok(Number.isInteger(lib.size_bytes) && lib.size_bytes > 0);
    assert.ok(lib.qc_cells > 0 && lib.qc_cells <= lib.barcode_columns);
    assertFiniteMetric(lib.qc_umis_median, `${lib.library}.qc_umis_median`);
    assertFiniteMetric(lib.qc_detected_genes_median, `${lib.library}.qc_detected_genes_median`);
    assertPct(lib.qc_mt_pct_median, `${lib.library}.qc_mt_pct_median`);
    assert.equal(lib.target_panel_in_matrix.SRD5A2, false);
    if (lib.platform_key === "10x_v2") {
      assert.equal(lib.gene_prefix_stripped, "hg19_");
    } else {
      assert.equal(lib.gene_prefix_stripped, null);
    }
    for (const gene of EXPECTED_TARGETS) {
      assertPct(lib.target_panel_qc[gene].det, `${lib.library}.${gene}.det`);
      assertFiniteMetric(lib.target_panel_qc[gene].mean, `${lib.library}.${gene}.mean`);
    }
    byPlatform[lib.platform_key].push(lib);
  }
  assert.equal(byPlatform.drop_seq.length, 3);
  assert.equal(byPlatform["10x_v2"].length, 2);

  // Platform-level cell count conservation and finite compartment metrics
  for (const key of ["10x_v2", "drop_seq"]) {
    const plat = data.platforms[key];
    assert.ok(plat, `missing platform ${key}`);
    const expectedQcTotal = byPlatform[key].reduce((acc, lib) => acc + lib.qc_cells, 0);
    assert.equal(plat.qc_cells_total, expectedQcTotal);
    assert.equal(plat.overall_target_panel.SRD5A2.in_matrix, false);

    for (const gene of EXPECTED_TARGETS) {
      const ov = plat.overall_target_panel[gene];
      assertPct(ov.detection_pct, `${key}.overall.${gene}.detection_pct`);
      assertFiniteMetric(ov.mean_log1p_cp10k, `${key}.overall.${gene}.mean_log1p_cp10k`);
      assertFiniteMetric(
        ov.mean_log1p_cp10k_positive,
        `${key}.overall.${gene}.mean_log1p_cp10k_positive`,
      );
    }

    let compSum = 0;
    for (const comp of plat.compartments) {
      assert.ok(Number.isInteger(comp.cells) && comp.cells >= 0);
      assertPct(comp.share_pct, `${key}.${comp.id}.share_pct`);
      compSum += comp.cells;
      const libSum = Object.values(comp.library_counts).reduce((a, b) => a + b, 0);
      assert.equal(libSum, comp.cells, `${key}.${comp.id} library_counts must sum to cells`);
      for (const gene of EXPECTED_TARGETS) {
        assertPct(comp.targets[gene].det, `${key}.${comp.id}.${gene}.det`);
        assertFiniteMetric(comp.targets[gene].mean, `${key}.${comp.id}.${gene}.mean`);
      }
    }
    assert.equal(compSum, plat.qc_cells_total, `${key} compartments must sum to qc_cells_total`);
  }

  // Per-library 10x replication & marker-gated sensitivity checks
  assert.ok(data.per_library_10x_check["10X1"] && data.per_library_10x_check["10X2"]);
  assert.ok(
    Array.isArray(data.marker_gated_sensitivity_10x) &&
      data.marker_gated_sensitivity_10x.length >= 6,
  );
  for (const gate of data.marker_gated_sensitivity_10x) {
    assert.ok(Number.isInteger(gate.cells) && gate.cells >= 0);
    for (const [gene, stats] of Object.entries(gate.targets)) {
      assertPct(stats.det, `gate.${gate.id}.${gene}.det`);
      assertFiniteMetric(stats.mean, `gate.${gate.id}.${gene}.mean`);
    }
  }
});

test("follicle-states.svg is well-formed and matches render_figure(follicle-states.json) byte-for-byte", () => {
  const svg = readFileSync(SVG_PATH, "utf8");
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/);
  assert.match(svg, /<\/svg>\n$/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /<title id="title">[^<]+<\/title>/);
  assert.match(svg, /<desc id="desc">[^<]+<\/desc>/);
  assert.match(svg, /GSE129611/);
  assert.match(svg, /not clinical proof/i);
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

test("README.md cites GSE129611, HCA mirror, Takahashi et al., SHA-256 receipt, and non-clinical caveats", () => {
  const readme = readFileSync(README_PATH, "utf8");
  const data = JSON.parse(readFileSync(JSON_PATH, "utf8"));
  assert.match(readme, /GSE129611/);
  assert.match(readme, /8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f/);
  assert.match(readme, /Takahashi/);
  assert.match(readme, /2027-01-02/);
  assert.ok(readme.includes(data.archive.sha256), "README must record the archive SHA-256");
  assert.match(readme, /Drop-seq/);
  assert.match(readme, /10x/i);
  assert.match(readme, /SRD5A2/);
  assert.match(readme, /scalp-marker-check/);
  assert.match(readme, /not clinical proof/i);
  assert.match(readme, /AI agent|AI-assisted/i);
});

test("gse129611_follicle_states.py offline unit checks pass without network", () => {
  const pyCode = `
import gzip, io, importlib.util, math, sys, tarfile
import numpy as np

spec = importlib.util.spec_from_file_location("mod", sys.argv[1])
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

# 1. Prefix stripping
assert mod.strip_gene_prefix('"hg19_LDHA"', "hg19_") == "LDHA"
assert mod.strip_gene_prefix("LDHA", "") == "LDHA"
try:
    mod.strip_gene_prefix("LDHA", "hg19_")
    raise AssertionError("Expected prefix mismatch ValueError")
except ValueError:
    pass

# 2. QC mask with zero-UMI cell safety
mt_pct, mask = mod.compute_qc_mask(
    np.array([0, 199, 200, 250, 300]),
    np.array([0.0, 500.0, 1000.0, 1000.0, 1000.0]),
    np.array([0.0, 10.0, 50.0, 51.0, 0.0]),
)
assert list(mask) == [False, False, True, False, True]
assert mt_pct[0] == 0.0 and math.isclose(mt_pct[2], 5.0)

# 3. log1p(CP10K) exact arithmetic
norm = mod.normalize_log1p_cp10k(np.array([0.0, 5.0, 10.0]), np.array([1000.0, 1000.0, 0.0]))
assert norm[0] == 0.0
assert math.isclose(norm[1], math.log1p(50.0), rel_tol=1e-12)
assert norm[2] == 0.0

# 4. Exclusive z-scored compartment assignment
n = 4
raw = {g: np.zeros(n, dtype=np.float64) for g in mod.WATCH_GENES}
raw["KRT15"][0] = raw["CD200"][0] = raw["LHX2"][0] = 20.0
raw["KRT1"][1] = raw["KRT10"][1] = raw["IVL"][1] = 20.0
raw["PMEL"][2] = raw["MLANA"][2] = raw["DCT"][2] = 20.0
tots = np.array([1000.0, 1000.0, 1000.0, 1000.0])
expr = {g: mod.normalize_log1p_cp10k(raw[g], tots) for g in mod.WATCH_GENES}
assigned = mod.assign_compartments(raw, expr, n)
ids = [mod.COMPARTMENT_SPECS[i][0] if i >= 0 else mod.UNASSIGNED_SPEC[0] for i in assigned]
assert ids == ["bulge_hfsc", "interfollicular_epi", "melanocyte", "basal_other_unassigned"], ids

# 5. End-to-end synthetic tar matrix streaming (hg19 prefix, zero row, MT row, missing SRD5A2)
rows = ['""\\t"CELL1"\\t"CELL2"']
for i in range(205):
    rows.append(f'"hg19_G{i}"\\t2\\t0')
rows.append('"hg19_MT-CO1"\\t5\\t1')
rows.append('"hg19_LDHA"\\t10\\t0')
rows.append('"hg19_ZERO"\\t0\\t0')
gz_bytes = gzip.compress(("\\n".join(rows) + "\\n").encode("utf-8"))

tar_buf = io.BytesIO()
with tarfile.open(fileobj=tar_buf, mode="w:") as tf:
    info = tarfile.TarInfo("synthetic.tsv.gz")
    info.size = len(gz_bytes)
    tf.addfile(info, io.BytesIO(gz_bytes))
tar_buf.seek(0)

synthetic_spec = {
    "geo_sample": "GSM0000001",
    "library": "SYN1",
    "platform_key": "10x_v2",
    "platform_label": "10x 3' v2",
    "member_name": "synthetic.tsv.gz",
    "sha256": "0" * 64,
    "size_bytes": len(gz_bytes),
    "gene_prefix": "hg19_",
}
with tarfile.open(fileobj=tar_buf, mode="r:") as tf:
    loaded = mod.read_library_matrix(tf, synthetic_spec, verify_member_sha256=False)
assert loaded["summary"]["barcode_columns"] == 2
assert loaded["summary"]["qc_cells"] == 1
assert loaded["summary"]["target_panel_in_matrix"]["LDHA"] is True
assert loaded["summary"]["target_panel_in_matrix"]["SRD5A2"] is False
assert loaded["summary"]["target_panel_qc"]["LDHA"]["det"] == 100.0
print("OFFLINE_UNIT_OK")
`;
  const out = execFileSync("python3", ["-B", "-c", pyCode, SCRIPT_PATH], {
    encoding: "utf8",
  });
  assert.match(out, /OFFLINE_UNIT_OK/);
});

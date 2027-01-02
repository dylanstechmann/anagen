import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const analysisDir = join(root, "docs/analyses/gse184749");
const jsonPath = join(analysisDir, "tooth-markers.json");
const svgPath = join(analysisDir, "tooth-markers.svg");
const readmePath = join(analysisDir, "README.md");
const scriptPath = join(root, "scripts/gse184749_tooth_markers.py");

const EXPECTED_GENES = [
  "AMELX",
  "AMBN",
  "ENAM",
  "MMP20",
  "KLK4",
  "ODAM",
  "PITX2",
  "SOX2",
  "DSPP",
  "DMP1",
  "MSX1",
  "PAX9",
  "SOSTDC1",
  "BMP4",
  "SHH",
  "WNT10A",
  "AXIN2",
];

function assertAllNumbersFinite(value, pathLabel = "root") {
  if (typeof value === "number") {
    assert.ok(Number.isFinite(value), `Expected finite number at ${pathLabel}, got ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertAllNumbersFinite(item, `${pathLabel}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      assertAllNumbersFinite(nested, `${pathLabel}.${key}`);
    }
  }
}

test("tooth-markers.json is compact (< 25 KiB), schema-valid, finite, and internally consistent", () => {
  const bytes = statSync(jsonPath).size;
  assert.ok(bytes < 25 * 1024, `tooth-markers.json must be < 25 KiB, got ${bytes} bytes`);

  const data = JSON.parse(readFileSync(jsonPath, "utf8"));
  assertAllNumbersFinite(data);

  assert.equal(data.schema, "anagen-gse184749-tooth-markers/1");
  assert.equal(data.geo_series, "GSE184749");
  assert.match(data.analysis_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(data.attribution, /not clinical proof/i);

  const inputEntries = Object.entries(data.inputs);
  assert.equal(inputEntries.length, 7);
  for (const [name, meta] of inputEntries) {
    assert.match(
      meta.source_url,
      /^https:\/\/ftp\.ncbi\.nlm\.nih\.gov\/geo\/series\/GSE184nnn\/GSE184749\/suppl\//,
      `Unexpected source_url for ${name}`,
    );
    assert.match(meta.sha256, /^[0-9a-f]{64}$/, `Invalid sha256 for ${name}`);
    assert.ok(Number.isInteger(meta.bytes) && meta.bytes > 0, `Invalid byte size for ${name}`);
  }

  assert.deepEqual(
    data.panel.map((entry) => entry.gene),
    EXPECTED_GENES,
  );
  for (const entry of data.panel) {
    assert.match(entry.ensembl_id, /^ENSG\d{11}$/);
  }

  for (const sectionName of ["fetal_dental_epithelium", "fetal_dental_mesenchyme"]) {
    const section = data[sectionName];
    assert.ok(section.cells_total > 0);
    assert.equal(section.feature_rows, 42174);
    assert.equal(
      section.cluster_cells.reduce((acc, n) => acc + n, 0),
      section.cells_total,
      `${sectionName} cluster_cells must sum to cells_total`,
    );
    assert.equal(
      section.age_group_cells.reduce((acc, n) => acc + n, 0),
      section.cells_total,
      `${sectionName} age_group_cells must sum to cells_total`,
    );
    assert.deepEqual(
      section.genes.map((g) => g.gene),
      EXPECTED_GENES,
    );
    for (const gene of section.genes) {
      assert.ok(gene.overall_det_pct >= 0 && gene.overall_det_pct <= 100);
      assert.ok(gene.overall_log2_cp10k >= 0);
      assert.ok(section.cluster_order.includes(gene.peak_cluster));
      assert.equal(gene.cluster_det_pct.length, section.cluster_order.length);
      assert.equal(gene.cluster_log2_cp10k.length, section.cluster_order.length);
      for (const det of gene.cluster_det_pct) {
        assert.ok(det >= 0 && det <= 100);
      }
      for (const expr of gene.cluster_log2_cp10k) {
        assert.ok(expr >= 0);
      }
      if (sectionName === "fetal_dental_epithelium") {
        assert.equal(gene.age_det_pct.length, section.age_order.length);
      }
    }
  }

  const bulk = data.ipsc_bulk_day0_vs_day16;
  assert.equal(bulk.replicates_per_condition, 2);
  assert.equal(bulk.pseudocount_cpm, 0.5);
  assert.equal(bulk.skipped_malformed_lines, 3);
  assert.deepEqual(
    bulk.genes.map((g) => g.gene),
    EXPECTED_GENES,
  );
  for (const gene of bulk.genes) {
    assert.equal(gene.day0_counts.length, 2);
    assert.equal(gene.day16_counts.length, 2);
    const recomputedLfc = Math.log2(
      (gene.day16_mean_cpm + bulk.pseudocount_cpm) / (gene.day0_mean_cpm + bulk.pseudocount_cpm),
    );
    assert.ok(
      Math.abs(recomputedLfc - gene.log2_fc_day16_vs_day0) < 0.02,
      `Bulk log2FC mismatch for ${gene.gene}: expected ~${recomputedLfc}, got ${gene.log2_fc_day16_vs_day0}`,
    );
  }
});

test("tooth-markers.svg and README.md are well-formed and complete", () => {
  const svg = readFileSync(svgPath, "utf8");
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<\/svg>\s*$/);
  assert.match(svg, /<title[^>]*>.*GSE184749.*<\/title>/);
  assert.match(svg, /<desc[^>]*>.*<\/desc>/);
  assert.match(svg, /fill="#f8fafc"/);
  assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
  for (const gene of EXPECTED_GENES) {
    assert.ok(svg.includes(`>${gene}</text>`), `SVG missing gene label ${gene}`);
  }

  const readme = readFileSync(readmePath, "utf8");
  assert.match(readme, /GSE184749/);
  assert.match(readme, /2027-01-02/);
  assert.match(readme, /AI agent/i);
  assert.match(readme, /not clinical proof/i);
  assert.match(readme, /tooth-markers\.json/);
  assert.match(readme, /tooth-markers\.svg/);
  assert.match(readme, /gse184749_tooth_markers\.py/);
});

test("gse184749_tooth_markers.py computes deterministic exact summaries offline on synthetic fixtures", () => {
  const workDir = mkdtempSync(join(tmpdir(), "anagen-gse184749-test-"));
  try {
    const panel = JSON.parse(readFileSync(jsonPath, "utf8")).panel;
    const epiClusters = [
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
    ];
    const mesClusters = ["DEM", "SOBP", "SOB", "POB", "OB"];
    const ages = ["09_11w", "12_13w", "14_16w", "17_19w", "20_22w"];

    const writeGzip = (name, text) => writeFileSync(join(workDir, name), gzipSync(text));

    const geneRows = [
      "id,gene_short_name,chromosome,bp1,bp2,gene_strand",
      ...panel.map((p, i) => `${p.ensembl_id},${p.gene},1,${i * 100},${i * 100 + 50},+`),
      "ENSG00000999999,HOUSEKEEPING,1,9000,9100,+",
    ].join("\n");

    const buildSc = (prefix, clusters) => {
      const cellLines = ["cell_id,cluster,age_group,tissue_origin"];
      const mtxEntries = [];
      clusters.forEach((cluster, idx) => {
        const col = idx + 1;
        const age = ages[idx % ages.length];
        cellLines.push(`${prefix}_cell_${col},${cluster},${age},Incisors`);
        // Housekeeping row = 18 gives 990 UMIs; gene 1 (AMELX) in last cluster gives 10 UMIs (total 1000 -> CP10K = 100)
        if (cluster === "AM" || cluster === "OB") {
          mtxEntries.push(`1 ${col} 10`);
          mtxEntries.push(`18 ${col} 990`);
        } else {
          mtxEntries.push(`18 ${col} 1000`);
        }
      });
      writeGzip(`GSE184749_${prefix}_cell_annotations.csv.gz`, cellLines.join("\n") + "\n");
      writeGzip(`GSE184749_${prefix}_gene_annotations.csv.gz`, geneRows + "\n");
      const mtx = [
        "%%MatrixMarket matrix coordinate integer general",
        `18 ${clusters.length} ${mtxEntries.length}`,
        ...mtxEntries,
      ].join("\n");
      writeGzip(`GSE184749_${prefix}_counts.mtx.gz`, mtx + "\n");
    };

    buildSc("dental_epithelium", epiClusters);
    buildSc("dental_mesenchyme", mesClusters);

    const bulkLines = [
      "Geneid\tChr\tStart\tEnd\tStrand\tLength\tDay16_AM_Differentiation_rep_1\tDay16_AM_Differentiation_rep_2\tDay0_undifferentiated_iPSCs_rep_1\tDay0_undifferentiated_iPSCs_rep_2",
      ...panel.map((p) =>
        p.gene === "AMBN"
          ? `${p.ensembl_id}\t4\t1\t100\t+\t100\t100\t100\t0\t0`
          : `${p.ensembl_id}\t1\t1\t100\t+\t100\t0\t0\t0\t0`,
      ),
      // Simulated 3-line Excel-wrapped ENSG00000145362 row
      "ENSG00000145362\t4;4\t1;2\t\t\t\t\t\t\t",
      "3;4\t5;6\t\t\t\t\t\t\t\t",
      "7;8\t+;+\t100\t1\t1\t1\t1\t\t\t",
      "ENSG00000999999\t1\t1\t100\t+\t100\t999900\t999900\t1000000\t1000000",
    ];
    writeGzip(
      "GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz",
      bulkLines.join("\n") + "\n",
    );

    const pyCode = `
import importlib.util, json, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("mod", sys.argv[1])
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
d = Path(sys.argv[2])
s1 = mod.build_summary(d, verify_hashes=False)
s2 = mod.build_summary(d, verify_hashes=False)
j1 = mod.format_compact_json(s1)
j2 = mod.format_compact_json(s2)
svg1 = mod.render_svg(s1)
svg2 = mod.render_svg(s2)
assert j1 == j2, "Non-deterministic JSON"
assert svg1 == svg2, "Non-deterministic SVG"
try:
    mod.verify_inputs(d)
    raise AssertionError("verify_inputs should fail on synthetic hash mismatch")
except ValueError:
    pass
print(json.dumps({
    "amelx_epi_am": s1["fetal_dental_epithelium"]["genes"][0]["cluster_log2_cp10k"][11],
    "amelx_epi_am_det": s1["fetal_dental_epithelium"]["genes"][0]["cluster_det_pct"][11],
    "ambn_bulk_d16_cpm": s1["ipsc_bulk_day0_vs_day16"]["genes"][1]["day16_mean_cpm"],
    "ambn_bulk_lfc": s1["ipsc_bulk_day0_vs_day16"]["genes"][1]["log2_fc_day16_vs_day0"],
    "skipped": s1["ipsc_bulk_day0_vs_day16"]["skipped_malformed_lines"],
    "svg_ok": svg1.startswith("<svg") and svg1.rstrip().endswith("</svg>"),
}))
`;
    const stdout = execFileSync("python3", ["-c", pyCode, scriptPath, workDir], {
      encoding: "utf8",
    });
    const out = JSON.parse(stdout);
    // 10 / 1000 * 10000 = 100 CP10K -> log2(101) = 6.6582 -> rounded to 6.66
    assert.equal(out.amelx_epi_am, 6.66);
    assert.equal(out.amelx_epi_am_det, 100);
    // 100 / 1,000,000 * 1e6 = 100 CPM -> log2((100 + 0.5) / (0 + 0.5)) = log2(201) = 7.651
    assert.equal(out.ambn_bulk_d16_cpm, 100);
    assert.equal(out.ambn_bulk_lfc, 7.651);
    assert.equal(out.skipped, 3);
    assert.equal(out.svg_ok, true);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});

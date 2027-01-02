import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

const root = process.cwd();

const ANALYSES = [
  {
    dir: "gse212301",
    json: "paired-expression.json",
    svg: "paired-expression.svg",
  },
  {
    dir: "scalp-marker-check",
    json: "results.json",
    svg: null,
  },
  {
    dir: "gse129611",
    json: "follicle-states.json",
    svg: "follicle-states.svg",
  },
  {
    dir: "gse327337",
    json: "library-qc.json",
    svg: "genes-per-barcode.svg",
    extraJsons: ["pdl-markers.json"],
    extraSvgs: ["pdl-markers.svg"],
  },
  {
    dir: "gse184749",
    json: "tooth-markers.json",
    svg: "tooth-markers.svg",
  },
];

const SHA256_RE = /^[0-9a-f]{64}$/;
const MAX_JSON_BYTES = 30 * 1024;

function assertFiniteNumbers(value, label) {
  if (typeof value === "number") {
    assert.ok(Number.isFinite(value), `Non-finite number at ${label}: ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertFiniteNumbers(item, `${label}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      assertFiniteNumbers(nested, `${label}.${key}`);
    }
  }
}

function collectSha256Fields(value, label, found = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectSha256Fields(item, `${label}[${index}]`, found));
    return found;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      const nextLabel = `${label}.${key}`;
      if (key === "sha256" || key.endsWith("_sha256")) {
        if (nested && typeof nested === "object" && !Array.isArray(nested)) {
          for (const [subKey, subVal] of Object.entries(nested)) {
            found.push({ label: `${nextLabel}.${subKey}`, value: subVal });
          }
        } else {
          found.push({ label: nextLabel, value: nested });
        }
      } else {
        collectSha256Fields(nested, nextLabel, found);
      }
    }
  }
  return found;
}

function extractRelativeMarkdownLinks(markdown) {
  const links = [];
  const pattern = /\[[^\]]+\]\(([^)]+)\)/g;
  for (const match of markdown.matchAll(pattern)) {
    const rawTarget = match[1].trim();
    if (
      rawTarget.startsWith("http://") ||
      rawTarget.startsWith("https://") ||
      rawTarget.startsWith("#") ||
      rawTarget.startsWith("mailto:")
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split("#")[0];
    if (cleanTarget) {
      links.push(cleanTarget);
    }
  }
  return links;
}

test("all docs/analyses/* JSON artifacts parse cleanly, stay compact (< 30 KiB), have finite stats, and pin valid SHA-256 receipts", () => {
  for (const entry of ANALYSES) {
    const jsonNames = [entry.json, ...(entry.extraJsons ?? [])];
    for (const jsonName of jsonNames) {
      const jsonPath = join(root, "docs/analyses", entry.dir, jsonName);
      assert.ok(existsSync(jsonPath), `Missing JSON artifact: ${jsonPath}`);

      const bytes = statSync(jsonPath).size;
      assert.ok(
        bytes > 0 && bytes < MAX_JSON_BYTES,
        `${entry.dir}/${jsonName} must be < 30 KiB, got ${bytes} bytes`,
      );

      const parsed = JSON.parse(readFileSync(jsonPath, "utf8"));
      assertFiniteNumbers(parsed, `${entry.dir}/${jsonName}`);

      const shaFields = collectSha256Fields(parsed, `${entry.dir}/${jsonName}`);
      assert.ok(shaFields.length > 0, `${entry.dir}/${jsonName} must include SHA-256 receipt(s)`);
      for (const field of shaFields) {
        assert.equal(typeof field.value, "string", `${field.label} must be a string`);
        assert.match(field.value, SHA256_RE, `${field.label} is not a 64-hex SHA-256 digest`);
      }
    }
  }

  // Verify GSE327337 pdl-markers.json archive SHA-256 matches library-qc.json exactly
  const qcJson = JSON.parse(
    readFileSync(join(root, "docs/analyses/gse327337/library-qc.json"), "utf8"),
  );
  const pdlJson = JSON.parse(
    readFileSync(join(root, "docs/analyses/gse327337/pdl-markers.json"), "utf8"),
  );
  assert.equal(
    pdlJson.archive?.sha256,
    qcJson.archive_sha256,
    "gse327337/pdl-markers.json archive.sha256 must match library-qc.json archive_sha256",
  );
});

test("all expected docs/analyses/* SVG figures exist and are well-formed", () => {
  for (const entry of ANALYSES) {
    const svgNames = [entry.svg, ...(entry.extraSvgs ?? [])].filter(Boolean);
    for (const svgName of svgNames) {
      const svgPath = join(root, "docs/analyses", entry.dir, svgName);
      assert.ok(existsSync(svgPath), `Missing SVG artifact: ${svgPath}`);
      const svg = readFileSync(svgPath, "utf8");
      assert.match(svg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      assert.match(svg, /<\/svg>\s*$/);
      assert.match(svg, /<title\b[^>]*>[^<]+<\/title>/);
      assert.doesNotMatch(svg, /\b(?:NaN|Infinity|undefined)\b/);
    }
  }
});

test("all five docs/analyses/*/README.md files exist with AI-assisted and non-clinical/descriptive disclosure and valid relative links", () => {
  for (const entry of ANALYSES) {
    const readmePath = join(root, "docs/analyses", entry.dir, "README.md");
    assert.ok(existsSync(readmePath), `Missing README: ${readmePath}`);
    const text = readFileSync(readmePath, "utf8");

    assert.match(
      text,
      /\b(?:AI agent|AI-assisted)\b/i,
      `${entry.dir}/README.md must disclose AI-assisted analysis`,
    );
    assert.match(
      text,
      /\b(?:not clinical proof|descriptive|personal (?:hobby and )?learning project)\b/i,
      `${entry.dir}/README.md must include descriptive / non-clinical framing`,
    );
    for (const jsonName of [entry.json, ...(entry.extraJsons ?? [])]) {
      assert.ok(text.includes(jsonName), `${entry.dir}/README.md should reference ${jsonName}`);
    }
    for (const svgName of [entry.svg, ...(entry.extraSvgs ?? [])].filter(Boolean)) {
      assert.ok(text.includes(svgName), `${entry.dir}/README.md should reference ${svgName}`);
    }

    const baseDir = dirname(readmePath);
    for (const relLink of extractRelativeMarkdownLinks(text)) {
      const target = resolve(baseDir, relLink);
      assert.ok(
        existsSync(target),
        `Broken relative link in docs/analyses/${entry.dir}/README.md: ${relLink}`,
      );
    }
  }
});

test("README.md and docs/research-frontier-2027.md link all five analysis directories and have no broken relative links", () => {
  const checkedDocs = [
    {
      label: "README.md",
      path: join(root, "README.md"),
      linkPrefix: "docs/analyses/",
    },
    {
      label: "docs/research-frontier-2027.md",
      path: join(root, "docs/research-frontier-2027.md"),
      linkPrefix: "analyses/",
    },
  ];

  for (const doc of checkedDocs) {
    const text = readFileSync(doc.path, "utf8");
    const relLinks = extractRelativeMarkdownLinks(text);
    const baseDir = dirname(doc.path);

    for (const relLink of relLinks) {
      const target = resolve(baseDir, relLink);
      assert.ok(existsSync(target), `Broken relative link in ${doc.label}: ${relLink}`);
    }

    for (const entry of ANALYSES) {
      const expected = `${doc.linkPrefix}${entry.dir}/README.md`;
      assert.ok(
        relLinks.includes(expected),
        `${doc.label} must link ${expected}`,
      );
    }
  }

  const frontierLinks = extractRelativeMarkdownLinks(
    readFileSync(join(root, "docs/research-frontier-2027.md"), "utf8"),
  );
  for (const benchmarkLink of [
    "data/topical-minoxidil.json",
    "data/oral-finasteride.json",
    "data/microneedling.json",
    "programs/hair-transplant.json",
    "data/regroth.json",
    "programs/periodontal-regeneration.json",
    "programs/conventional-dental-implant.json",
    "data/wihn.json",
    "data/amp-303.json",
    "data/et-02.json",
    "data/sdsc-cell-therapy.json",
    "programs/orthodontic-retention.json",
  ]) {
    assert.ok(
      frontierLinks.includes(benchmarkLink),
      `docs/research-frontier-2027.md must link ${benchmarkLink}`,
    );
  }
});

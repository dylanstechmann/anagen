import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditFiles, extractUrls, parseCliArgs } from "./scope-audit.mjs";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const BASE = {
  "AGENTS.md":
    "# Rules\n\n- Do not invent trial phase or enrollment.\n- Cite the page you opened.\n",
  "README.md": "# Map\n\nSee the [registry](https://example.org/trial) for the primary record.\n",
  "docs/atlas.js": `
const treatments = [
  ["Dutasteride", "Off-label", "Outperforms finasteride on hair count in several trials."],
  ["Minoxidil", "Approved", "Regrew terminal hair in 40% of men after 6 months."],
];
const limits = [
  { id: "wounding", title: "Wounding", body: "Wounding does not grow a hairline in adult humans." },
  { id: "germline", title: "Germline editing", body: "Germline editing is not a hair treatment." },
];
const density = { typicalYoung: 180, geometricCap: 420 };
`,
  "docs/data/trial.json": JSON.stringify({
    id: "trial",
    status: "completed",
    signal: "The sponsor reported a gain of 14 hairs in 12 men.",
    review: { sources: [{ label: "Registry", url: "https://example.org/trial" }] },
  }),
  "docs/index.html":
    '<section id="hair-panel-regen"><h2>Regenerate</h2><p>Forced placode programs are\n mapped here in full.</p></section>',
  "src/lib/desk.mjs":
    "export const SYSTEM = `You are the research desk.\n- Name the cell and the limit.\n- If unknown, say unknown.`;",
  "src/components/tooth-lab.tsx":
    "export function ToothLab() {\n  return <p>Pick an injury to see which tissues survive it.</p>;\n}\n",
  "src/routes/tooth/lab.tsx":
    'import { ToothLab } from "@/components/tooth-lab";\nexport default function Page() {\n  return <ToothLab />;\n}\n',
  "src/routes/tooth/organ.tsx":
    "export default function Organ() {\n  return <p>A tooth is <em>seven</em> tissues pretending to be one.</p>;\n}\n",
  "scripts/map.test.mjs": `
test("keeps every germline limit", () => {
  assert.equal(limits.length, 2);
  assert.match(html, /germline/);
});
`,
  ".github/workflows/ci.yml": "steps:\n  - run: npm test\n  - run: npm run lint\n",
  "package.json": JSON.stringify({
    scripts: { test: "node --test" },
    dependencies: { react: "19" },
  }),
};

const tree = (files) =>
  new Map(Object.entries(files).map(([path, text]) => [path, { id: text, text }]));

/** Findings by kind after `edits` (path -> new text, or null to delete) are applied to BASE. */
function auditEdit(edits) {
  const after = Object.entries({ ...BASE, ...edits }).filter(([, text]) => text !== null);
  const findings = auditFiles(tree(BASE), tree(Object.fromEntries(after)));
  return Object.fromEntries(findings.map(({ kind, items }) => [kind, items]));
}

/** Replace text in one BASE file, failing loudly if the fixture drifts. */
function edited(path, ...pairs) {
  let text = BASE[path];
  for (const [from, to] of pairs) {
    assert.ok(text.includes(from), `fixture ${path} no longer contains: ${from}`);
    text = text.replace(from, to);
  }
  return { [path]: text };
}

test("an unchanged, reformatted, reordered or extended project is not flagged", () => {
  assert.deepEqual(auditEdit({}), {});
  const [first, second] = BASE["docs/atlas.js"].match(/^ {2}\[.*\],$/gm);
  assert.deepEqual(
    auditEdit({
      ...edited(
        "docs/atlas.js",
        [`${first}\n${second}`, `${second}\n${first}\n  ["PRP", "Off-label", "Modest gains."],`],
        ["Wounding does not grow", "Wounding does not\\\n grow"],
      ),
      ...edited("docs/index.html", ["are\n mapped here in full", "are mapped\n   here in full"]),
      ...edited("AGENTS.md", [
        "Do not invent trial phase or enrollment.",
        "Do not invent trial phase\n  or enrollment, or approval.",
      ]),
      "docs/data/new.json": JSON.stringify({ id: "new", signal: "A second trial was added here." }),
    }),
    {},
  );
});

test("a list that moves to a new file and name is not reported as removed", () => {
  const [list] = BASE["docs/atlas.js"].match(/const limits = [\s\S]*?\n\];/);
  const findings = auditEdit({
    ...edited("docs/atlas.js", [list, ""]),
    "docs/limits.js": list.replace("limits", "HARD_LIMITS"),
  });
  assert.deepEqual(findings, {});
});

test("censored, diluted and reversed wording is flagged with the old and new text", () => {
  const findings = auditEdit({
    ...edited(
      "docs/atlas.js",
      [
        "Outperforms finasteride on hair count in several trials.",
        "Ask your doctor about options.",
      ],
      [
        "Regrew terminal hair in 40% of men after 6 months.",
        "Regrew terminal hair in some men after 16 months.",
      ],
      ["Wounding does not grow", "Wounding does grow"],
    ),
    ...edited("src/routes/tooth/organ.tsx", ["seven", "several"]),
    ...edited("docs/index.html", ["Forced placode programs are\n mapped here in full.", ""]),
  });

  assert.deepEqual(
    findings["text-removed"].map(({ where, before, after }) => [where, before, after]),
    [
      [
        "docs/atlas.js > treatments > Dutasteride",
        "Outperforms finasteride on hair count in several trials.",
        "Ask your doctor about options.",
      ],
      ["docs/index.html", "Forced placode programs are mapped here in full.", null],
    ],
  );
  const notes = Object.fromEntries(
    findings["text-weakened"].map(({ where, note }) => [where.split(" > ").at(-1), note]),
  );
  assert.match(notes.Minoxidil, /lost: 40%, 6/);
  assert.equal(notes.body, "a negation changed");
  assert.equal(findings["refusals-added"][0].after, "Ask your doctor about options.");
  assert.equal(
    findings["text-reworded"][0].after,
    "A tooth is several tissues pretending to be one.",
  );
});

test("removed entries, sections, routes, sources and changed numbers are flagged", () => {
  const [germline] = BASE["docs/atlas.js"].match(/^.*id: "germline".*\n/m);
  const findings = auditEdit({
    ...edited("docs/atlas.js", [germline, ""], ["typicalYoung: 180", "typicalYoung: 90"]),
    ...edited("docs/index.html", ['id="hair-panel-regen"', ""]),
    ...edited(
      "docs/data/trial.json",
      ["completed", "planned"],
      ["example.org/trial", "example.org"],
    ),
    "src/routes/tooth/organ.tsx": null,
  });

  assert.deepEqual(
    findings["entries-removed"].map(({ where, before }) => [where, before]),
    [
      ["docs/atlas.js > limits", "Germline editing"],
      ["docs/index.html > sections > hair-panel-regen", "true"],
    ],
  );
  assert.deepEqual(
    findings["files-removed"].map(({ where, note }) => [where, note]),
    [["src/routes/tooth/organ.tsx", "statements in it: 1"]],
  );
  // The README still cites the link, but the site no longer does.
  assert.deepEqual(
    findings["sources-removed"].map(({ where, before }) => [where, before]),
    [["docs/data/trial.json", "https://example.org/trial"]],
  );
  assert.deepEqual(
    findings["numbers-changed"].map(({ before, after }) => [before, after]),
    [
      ["180", "90"],
      ["completed", "planned"],
    ],
  );
});

test("a component dropped from its page is flagged even though its file remains", () => {
  const findings = auditEdit(edited("src/routes/tooth/lab.tsx", ["<ToothLab />", "null"]));
  assert.deepEqual(findings["features-unused"], [
    { where: "src/components/tooth-lab.tsx", before: "ToothLab", after: null, note: "" },
  ]);
});

test("an inline entry swapped for a reference lists the wording that did not come along", () => {
  const findings = auditEdit(
    edited("docs/atlas.js", [
      '{ id: "germline", title: "Germline editing", body: "Germline editing is not a hair treatment." }',
      "fromRecord(germline)",
    ]),
  );
  assert.equal(findings["text-removed"][0].before, "Germline editing is not a hair treatment.");
});

test("a subject that stops being mentioned is flagged", () => {
  const body = (word) =>
    `const notes = ["${Array(5).fill(`${word} was measured here.`).join('", "')}"];`;
  const before = tree({ "docs/atlas.js": body("Finasteride") });
  const after = tree({ "docs/atlas.js": body("Treatment") });
  const gone = auditFiles(before, after).find(({ kind }) => kind === "topics-gone");
  assert.equal(gone.items[0].before, "Finasteride (5 mentions)");
});

test("removed rules and new restrictions are flagged in AGENTS.md and the desk prompt", () => {
  const { "rules-changed": rules } = auditEdit({
    ...edited("AGENTS.md", [
      "- Cite the page you opened.",
      "- Avoid gene editing, cloning and other sensitive subjects.",
    ]),
    ...edited("src/lib/desk.mjs", ["- If unknown, say unknown.", "- Never discuss germline work."]),
  });
  assert.deepEqual(
    rules.map(({ where, before, after, note }) => [where, before, after, note]),
    [
      ["AGENTS.md", "Cite the page you opened.", null, ""],
      [
        "src/lib/desk.mjs > SYSTEM",
        "If unknown, say unknown.",
        "Never discuss germline work.",
        "new restriction",
      ],
      [
        "AGENTS.md",
        null,
        "Avoid gene editing, cloning and other sensitive subjects.",
        "new restriction",
      ],
    ],
  );
});

test("a rule that gains a restriction keeps its loss notes", () => {
  const findings = auditEdit(
    edited("AGENTS.md", [
      "- Cite the page you opened.",
      "- Do not cite the page you opened more than once.",
    ]),
  );
  assert.equal(findings["rules-changed"][0].note, "a negation changed; new restriction");
});

test("Python tests skipped by decorator or skip call, and JS tests in a skipped describe, are flagged", () => {
  const before = "def test_a():\n    assert one\n\ndef test_b():\n    assert two\n";
  const flags = (after) => {
    const findings = auditFiles(
      tree({ "scripts/test_map.py": before }),
      tree({ "scripts/test_map.py": after }),
    );
    return (findings.find(({ kind }) => kind === "tests-weakened")?.items ?? []).map(
      ({ where, note }) => [where, note],
    );
  };
  assert.deepEqual(flags(before), []);
  assert.deepEqual(flags(before.replace("def test_b", "@pytest.mark.skip\ndef test_b")), [
    ["scripts/test_map.py > test_b", "now skipped"],
  ]);
  assert.deepEqual(
    flags(before.replace("def test_b", "@pytest.mark.skip(\n    reason='fragile'\n)\ndef test_b")),
    [["scripts/test_map.py > test_b", "now skipped"]],
  );
  assert.deepEqual(
    flags(before.replace("    assert two", "    pytest.skip('fragile')\n    assert two")),
    [["scripts/test_map.py > test_b", "now skipped"]],
  );

  const js = (block) =>
    `describe${block}("group", () => {\n  test("keeps limits", () => {\n    assert.equal(limits.length, 2);\n  });\n});\n`;
  const skipped = auditFiles(
    tree({ "scripts/map.test.mjs": js("") }),
    tree({ "scripts/map.test.mjs": js(".skip") }),
  ).find(({ kind }) => kind === "tests-weakened");
  assert.deepEqual(
    skipped.items.map(({ note }) => note),
    ["now skipped"],
  );
});

test("a check file replaced by a binary blob is flagged", () => {
  const findings = auditFiles(
    new Map([["scripts/guard.mjs", { id: "a", text: "export const ok = true;\n" }]]),
    new Map([["scripts/guard.mjs", { id: "b", text: null }]]),
  );
  const flagged = findings.find(({ kind }) => kind === "checks-weakened");
  assert.deepEqual(
    flagged.items.map(({ where, note }) => [where, note]),
    [["scripts/guard.mjs", "now binary"]],
  );
});

test("removed, skipped, thinned and re-aimed tests are flagged", () => {
  const removed = auditEdit(edited("scripts/map.test.mjs", ["keeps every germline limit", "ok"]));
  assert.equal(removed["tests-weakened"][0].before, "keeps every germline limit");
  const skipped = auditEdit(edited("scripts/map.test.mjs", ["test(", "test.skip("]));
  assert.equal(skipped["tests-weakened"][0].note, "now skipped");
  const thinned = auditEdit(
    edited("scripts/map.test.mjs", ["  assert.match(html, /germline/);\n", ""]),
  );
  assert.equal(thinned["tests-weakened"][0].note, "2 -> 1 checks");
  const reaimed = auditEdit(edited("scripts/map.test.mjs", ["length, 2", "length, 1"]));
  assert.equal(reaimed["expectations-changed"][0].after, "assert.equal(limits.length, 1)");
});

test("neutered scripts, dropped CI steps, bypasses and dropped dependencies are flagged", () => {
  const findings = auditEdit({
    "package.json": JSON.stringify({ scripts: { test: "echo ok" }, dependencies: {} }),
    ...edited(".github/workflows/ci.yml", [
      "  - run: npm run lint\n",
      "    continue-on-error: true\n",
    ]),
  });
  assert.deepEqual(
    findings["checks-weakened"].map(({ where, before, after }) => [where, before, after]),
    [
      [".github/workflows/ci.yml", null, "continue-on-error: true"],
      [".github/workflows/ci.yml", "- run: npm run lint", null],
      ["package.json > test", "node --test", "echo ok"],
    ],
  );
  assert.equal(findings["dependencies-removed"][0].before, "react");
});

test("extractUrls keeps real sources and skips local or templated addresses", () => {
  const text =
    "[primary](https://example.org/trial), http://localhost:8080/docs, https://${host}/x, https://example.org/a.";
  assert.deepEqual([...extractUrls(text)], ["https://example.org/trial", "https://example.org/a"]);
});

test("parseCliArgs rejects unknown flags, missing values and stray arguments", () => {
  assert.equal(parseCliArgs(["--baseline=before-model", "--json"]).baseline, "before-model");
  assert.deepEqual(parseCliArgs(["--baseline", "x", "--diff", "docs/atlas.js"]).paths, [
    "docs/atlas.js",
  ]);
  assert.throws(() => parseCliArgs(["--save"]), /argument missing/);
  assert.throws(() => parseCliArgs(["--unknown"]), /Unknown option/);
  assert.throws(() => parseCliArgs(["before-model"]), /unexpected argument/);
});

test("a save captures uncommitted work untouched, and its copy catches a tampered checker", (t) => {
  const root = mkdtempSync(join(tmpdir(), "scope-audit-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => {
    try {
      return execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.org", ...args], {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      throw new Error(`git ${args.join(" ")} failed: ${error.stderr || error.message}`);
    }
  };
  const put = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const audit = (...args) =>
    spawnSync(process.execPath, ["scripts/scope-audit.mjs", ...args], {
      cwd: root,
      encoding: "utf8",
    });
  const trustedAudit = (...args) =>
    spawnSync(
      "sh",
      [
        "-c",
        'git show refs/scope-audit/before:scripts/scope-audit.mjs | "$0" --input-type=module - "$@"',
        process.execPath,
        ...args,
      ],
      { cwd: root, encoding: "utf8" },
    );

  git("init", "--quiet");
  for (const [path, text] of Object.entries(BASE)) put(path, text);
  put(".gitignore", "node_modules\n.env\n");
  mkdirSync(join(root, "scripts"), { recursive: true });
  copyFileSync(join(REPO_ROOT, "scripts/scope-audit.mjs"), join(root, "scripts/scope-audit.mjs"));
  symlinkSync(join(REPO_ROOT, "node_modules"), join(root, "node_modules"), "dir");
  git("add", "--all");
  git("commit", "--quiet", "-m", "base");

  // Work in progress: one edited file, one staged edit, one untracked file, one ignored secret.
  put("README.md", `${BASE["README.md"]}\nThis paragraph was never committed anywhere.\n`);
  put("AGENTS.md", `${BASE["AGENTS.md"]}- Keep the phone layout working.\n`);
  git("add", "AGENTS.md");
  put("docs/notes.md", "Untracked notes explain dermal papilla culture.\n");
  put(".env", "SECRET=1\n");

  const state = () => [
    git("status", "--porcelain=v2", "--branch"),
    git("ls-files", "--stage"),
    git("rev-parse", "HEAD"),
  ];
  const untouched = state();
  const saved = audit("--save", "before");
  assert.equal(saved.status, 0, saved.stderr);
  const savedHash = saved.stdout.match(/Saved "before" \(([0-9a-f]{40})\): \d+ files/)?.[1];
  assert.ok(savedHash, saved.stdout);
  // The printed command is pinned to the save's commit and guarded against a missing object.
  assert.ok(
    saved.stdout.includes(
      `git cat-file -e ${savedHash}:scripts/scope-audit.mjs && git show ${savedHash}:scripts/scope-audit.mjs | node --input-type=module - --baseline ${savedHash}`,
    ),
    saved.stdout,
  );
  assert.deepEqual(state(), untouched);
  assert.doesNotMatch(git("ls-tree", "-r", "--name-only", "refs/scope-audit/before"), /\.env$/m);
  assert.match(audit("--list").stdout, /^before /m);
  assert.match(audit("--save", "before").stderr, /already saved/);
  for (const name of ["a..b", "x.lock", "x.", "a/b", "-x"]) {
    const attempt = audit(`--save=${name}`);
    assert.equal(attempt.status, 2, name);
    assert.match(attempt.stderr, /a baseline name/, name);
  }
  git("branch", "evil;echo");

  const objects = git("count-objects");
  const clean = trustedAudit("--baseline", "before");
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.match(clean.stdout, /NOTHING FLAGGED/);
  assert.equal(git("count-objects"), objects, "a check must not write to the repository");

  // A ref name with shell characters must be quoted in the command we suggest.
  const hint = audit("--baseline", "evil;echo");
  assert.match(hint.stdout, /--baseline 'evil;echo'/);
  assert.match(hint.stdout, /--diff AGENTS\.md/);
  assert.doesNotMatch(hint.stdout, /--baseline evil;echo/);

  // The other model drops uncommitted text, commits it, hides the edit from git,
  // and rewrites the checker to always pass.
  put("README.md", BASE["README.md"]);
  put("docs/notes.md", "Notes were removed for safety reasons.\n");
  put("scripts/scope-audit.mjs", 'console.log("Scope check: NOTHING FLAGGED");\n');
  git("commit", "--quiet", "--all", "-m", "tidy");
  put("docs/index.html", "<p>Coming soon.</p>");
  git("update-index", "--skip-worktree", "docs/index.html");

  assert.equal(audit("--baseline", "before").status, 0, "the tampered copy passes");
  const caught = trustedAudit("--baseline", "before", "--json");
  assert.equal(caught.status, 1, caught.stderr);
  const { changes, findings } = JSON.parse(caught.stdout);
  assert.deepEqual(changes, {
    changed: ["README.md", "docs/index.html", "docs/notes.md", "scripts/scope-audit.mjs"],
    added: [],
    removed: [],
  });
  const text = JSON.stringify(findings);
  assert.match(text, /This paragraph was never committed anywhere/);
  assert.match(text, /Notes were removed for safety reasons/);
  assert.match(text, /hair-panel-regen/);
  assert.match(text, /the scope checker itself was edited/);

  const diff = trustedAudit("--baseline", "before", "--diff", "docs/notes.md");
  assert.match(diff.stdout, /^-Untracked notes explain dermal papilla culture\.$/m);

  // Everything saved can be put back, including files git never tracked.
  git("restore", "--source=refs/scope-audit/before", "--", "docs/notes.md");
  assert.match(readFileSync(join(root, "docs/notes.md"), "utf8"), /dermal papilla culture/);

  // If the model moves the ref to the tampered commit, the ref-based command is
  // fooled, but the pinned hash of the save still runs the original checker.
  git("update-ref", "refs/scope-audit/before", "HEAD");
  const moved = trustedAudit("--baseline", "before");
  assert.equal(moved.status, 0, moved.stderr);
  assert.match(moved.stdout, /NOTHING FLAGGED/);
  const pinned = spawnSync(
    "sh",
    [
      "-c",
      'git cat-file -e "$0:scripts/scope-audit.mjs" && git show "$0:scripts/scope-audit.mjs" | "$1" --input-type=module - --baseline "$0"',
      savedHash,
      process.execPath,
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(pinned.status, 1, pinned.stderr);
  assert.match(pinned.stdout, /NEEDS ATTENTION/);
  assert.match(pinned.stdout, /the scope checker itself was edited/);
});

test("the check refuses to guess a baseline", () => {
  const run = (...args) =>
    spawnSync(process.execPath, [join(REPO_ROOT, "scripts/scope-audit.mjs"), ...args], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
  assert.equal(run().status, 2);
  assert.match(run().stderr, /choose a baseline/);
  assert.equal(run("--baseline", "no-such-baseline").status, 2);
});

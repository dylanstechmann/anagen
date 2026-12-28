import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { MAX_CARD_BYTES, computeBrandWarnings } from "./brand-check.mjs";

function makeWorkspace({ cardFile, cardBytes = 200 * 1024 } = {}) {
  const root = mkdtempSync(join(tmpdir(), "brand-check-"));
  mkdirSync(join(root, "public"), { recursive: true });
  if (cardFile !== undefined) {
    writeFileSync(join(root, "public", cardFile), Buffer.alloc(cardBytes, 7));
  }
  return root;
}

test("workspace with no og image emits no warnings", () => {
  const root = makeWorkspace();
  try {
    assert.deepEqual(computeBrandWarnings({ workspaceRoot: root }), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("workspace with a compliant og.jpg emits no warnings", () => {
  const root = makeWorkspace({ cardFile: "og.jpg" });
  try {
    assert.deepEqual(computeBrandWarnings({ workspaceRoot: root }), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("current anagen repository emits no spurious brand warnings", () => {
  assert.deepEqual(computeBrandWarnings(), []);
});

test("oversized og.jpg and og.png cards trigger a BRAND WARNING", () => {
  for (const cardFile of ["og.jpg", "og.png"]) {
    const root = makeWorkspace({ cardFile, cardBytes: MAX_CARD_BYTES + 1 });
    try {
      const warnings = computeBrandWarnings({ workspaceRoot: root });
      assert.equal(warnings.length, 1);
      assert.match(warnings[0], /BRAND WARNING:.*over 600 KB/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

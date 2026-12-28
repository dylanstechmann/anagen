import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { resolveAllowedOutputPath, validateUrl } from "./browser-guard.mjs";

test("validateUrl allows loopback http/https and rejects file/data/external unless opted in", () => {
  for (const ok of [
    "http://127.0.0.1:8080/",
    "http://localhost:8080/pipeline",
    "https://[::1]:8443/tooth",
  ]) {
    assert.equal(validateUrl(ok, {}), ok);
  }

  for (const bad of [
    "not-a-url",
    "file:///etc/passwd",
    "data:text/html,<script>alert(1)</script>",
    "https://example.com/",
  ]) {
    assert.throws(() => validateUrl(bad, {}));
  }

  assert.equal(
    validateUrl("https://example.com/", { BROWSER_ALLOW_EXTERNAL_HOST: "1" }),
    "https://example.com/",
  );
  assert.throws(
    () => validateUrl("file:///etc/passwd", { BROWSER_ALLOW_EXTERNAL_HOST: "1" }),
    /only http\/https/,
  );
});

test("resolveAllowedOutputPath enforces containment and blocks sibling-prefix, symlink, dangling-dir, chain, and loop escapes", () => {
  const base = mkdtempSync(join(tmpdir(), "anagen-browser-guard-"));
  try {
    const allowed = join(base, "repo");
    const siblingEvil = join(base, "repo-evil");
    const outside = join(base, "outside");
    mkdirSync(join(allowed, "screenshots"), { recursive: true });
    mkdirSync(siblingEvil, { recursive: true });
    mkdirSync(outside, { recursive: true });

    // 1. Valid path inside allowed directory
    const okOut = join(allowed, "screenshots", "shot.png");
    assert.equal(
      resolveAllowedOutputPath(okOut, [allowed]),
      join(realpathSync(allowed), "screenshots", "shot.png"),
    );

    // 2. Sibling prefix collision (/repo-evil vs /repo)
    assert.throws(
      () => resolveAllowedOutputPath(join(siblingEvil, "shot.png"), [allowed]),
      /must be under/,
    );

    // 3. Direct traversal via ..
    assert.throws(
      () => resolveAllowedOutputPath(join(allowed, "screenshots", "..", "..", "outside", "x.png"), [allowed]),
      /must be under/,
    );

    // 4. Existing file symlink pointing outside
    const outsideExisting = join(outside, "existing.png");
    writeFileSync(outsideExisting, "x");
    const liveLink = join(allowed, "screenshots", "live-link.png");
    symlinkSync(outsideExisting, liveLink);
    assert.throws(() => resolveAllowedOutputPath(liveLink, [allowed]), /must be under/);

    // 5. Dangling leaf symlink pointing outside
    const danglingLeaf = join(allowed, "screenshots", "dangling-leaf.png");
    symlinkSync(join(outside, "missing.png"), danglingLeaf);
    assert.throws(() => resolveAllowedOutputPath(danglingLeaf, [allowed]), /must be under/);

    // 6. Intermediate dangling directory symlink pointing outside
    const danglingDir = join(allowed, "screenshots", "dangling-dir");
    symlinkSync(join(outside, "nonexistent-dir"), danglingDir);
    assert.throws(
      () => resolveAllowedOutputPath(join(danglingDir, "nested", "shot.png"), [allowed]),
      /must be under/,
    );

    // 7. 10-hop dangling symlink chain escaping outside (> 8 hops)
    let prevTarget = join(outside, "chain-target.png");
    for (let i = 10; i >= 1; i -= 1) {
      const hop = join(allowed, "screenshots", `hop-${i}.png`);
      symlinkSync(prevTarget, hop);
      prevTarget = hop;
    }
    assert.throws(() => resolveAllowedOutputPath(prevTarget, [allowed]), /must be under/);

    // 8. Relative escaping dangling symlink and valid internal relative symlink
    const relEscape = join(allowed, "screenshots", "rel-escape.png");
    symlinkSync("../../outside/rel-escape.png", relEscape);
    assert.throws(() => resolveAllowedOutputPath(relEscape, [allowed]), /must be under/);

    const relInternal = join(allowed, "screenshots", "rel-internal.png");
    symlinkSync("./nested/ok.png", relInternal);
    assert.equal(
      resolveAllowedOutputPath(relInternal, [allowed]),
      join(realpathSync(allowed), "screenshots", "nested", "ok.png"),
    );

    // 9. Cyclic symlink loop fails closed
    const loopA = join(allowed, "screenshots", "loop-a.png");
    const loopB = join(allowed, "screenshots", "loop-b.png");
    symlinkSync(loopB, loopA);
    symlinkSync(loopA, loopB);
    assert.throws(() => resolveAllowedOutputPath(loopA, [allowed]), /too many symlink levels|ELOOP/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

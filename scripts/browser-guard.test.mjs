import assert from "node:assert/strict";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import {
  chromiumLaunchOptions,
  resolveAllowedOutputPath,
  resolveChromiumExecutablePath,
  validateUrl,
} from "./browser-guard.mjs";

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

function makeFakeExecutable(filePath, mode = 0o755) {
  mkdirSync(join(filePath, ".."), { recursive: true });
  writeFileSync(filePath, "#!/bin/sh\nexit 0\n");
  chmodSync(filePath, mode);
  return resolve(filePath);
}

test("resolveChromiumExecutablePath honors PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH and rejects invalid override paths", () => {
  const base = mkdtempSync(join(tmpdir(), "anagen-chromium-env-"));
  try {
    const customBin = makeFakeExecutable(join(base, "custom", "chrome"));
    const defaultBin = makeFakeExecutable(join(base, "default", "chrome"));
    const nonExecFile = makeFakeExecutable(join(base, "non-exec", "chrome"), 0o644);
    const dirPath = join(base, "some-dir");
    mkdirSync(dirPath, { recursive: true });

    // Valid env override wins even when Playwright's default exists.
    assert.equal(
      resolveChromiumExecutablePath({
        env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: `  ${customBin}  ` },
        defaultExecutablePath: defaultBin,
        cacheDirs: [],
        systemCandidates: [],
      }),
      customBin,
    );

    // Whitespace-only env var is treated as unset, allowing default to be used.
    assert.equal(
      resolveChromiumExecutablePath({
        env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: "   " },
        defaultExecutablePath: defaultBin,
        cacheDirs: [],
        systemCandidates: [],
      }),
      undefined,
    );

    // Invalid explicit overrides fail closed with descriptive errors.
    assert.throws(
      () =>
        resolveChromiumExecutablePath({
          env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: join(base, "missing-chrome") },
          defaultExecutablePath: defaultBin,
          cacheDirs: [],
          systemCandidates: [],
        }),
      /PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH is not a valid executable file/,
    );
    assert.throws(
      () =>
        resolveChromiumExecutablePath({
          env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: dirPath },
          cacheDirs: [],
          systemCandidates: [],
        }),
      /PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH is not a valid executable file/,
    );
    assert.throws(
      () =>
        resolveChromiumExecutablePath({
          env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: nonExecFile },
          cacheDirs: [],
          systemCandidates: [],
        }),
      /PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH is not a valid executable file/,
    );
    assert.throws(
      () =>
        resolveChromiumExecutablePath({
          env: { PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: `${customBin}\0evil` },
          cacheDirs: [],
          systemCandidates: [],
        }),
      /invalid NUL byte/,
    );
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("resolveChromiumExecutablePath falls back to newest cached Playwright Chromium or system binary when default is missing", () => {
  const base = mkdtempSync(join(tmpdir(), "anagen-chromium-fallback-"));
  try {
    const cacheDir = join(base, "ms-playwright");
    const rev999 = makeFakeExecutable(join(cacheDir, "chromium-999", "chrome-linux", "chrome"));
    const rev1243 = makeFakeExecutable(join(cacheDir, "chromium-1243", "chrome-linux64", "chrome"));
    const rev1247 = makeFakeExecutable(join(cacheDir, "chromium-1247", "chrome-linux64", "chrome"));
    // Non-executable higher revision and directory-only revision must be skipped cleanly.
    makeFakeExecutable(join(cacheDir, "chromium-1300", "chrome-linux64", "chrome"), 0o644);
    mkdirSync(join(cacheDir, "chromium-1400", "chrome-linux64", "chrome"), { recursive: true });
    // Dangling symlink in an even higher revision must also be skipped cleanly.
    mkdirSync(join(cacheDir, "chromium-1500", "chrome-linux64"), { recursive: true });
    symlinkSync(
      join(base, "does-not-exist"),
      join(cacheDir, "chromium-1500", "chrome-linux64", "chrome"),
    );

    const systemBin = makeFakeExecutable(join(base, "usr-bin", "chromium"));
    const missingDefault = join(cacheDir, "chromium-1234", "chrome-linux64", "chrome");

    // Picks numerically newest valid cached Chromium (1247 > 1243 > 999), skipping invalid 1300/1400/1500.
    assert.equal(
      resolveChromiumExecutablePath({
        env: {},
        defaultExecutablePath: missingDefault,
        cacheDirs: [cacheDir],
        systemCandidates: [systemBin],
      }),
      rev1247,
    );
    assert.notEqual(rev1247, rev999);
    assert.notEqual(rev1247, rev1243);

    // Falls back to system candidate when cache has no valid binaries.
    assert.equal(
      resolveChromiumExecutablePath({
        env: {},
        defaultExecutablePath: missingDefault,
        cacheDirs: [join(base, "empty-cache")],
        systemCandidates: [join(base, "missing-sys"), systemBin],
      }),
      systemBin,
    );

    // Returns undefined when neither default, cache, nor system binary exists.
    assert.equal(
      resolveChromiumExecutablePath({
        env: {},
        defaultExecutablePath: missingDefault,
        cacheDirs: [join(base, "empty-cache")],
        systemCandidates: [join(base, "missing-sys")],
      }),
      undefined,
    );

    // chromiumLaunchOptions omits executablePath when default exists, and sets it on fallback.
    const defaultPresent = chromiumLaunchOptions(
      { executablePath: () => rev1247 },
      { env: {}, cacheDirs: [], systemCandidates: [] },
    );
    assert.equal("executablePath" in defaultPresent, false);
    assert.equal(defaultPresent.headless, true);

    const fallbackOpts = chromiumLaunchOptions(
      { executablePath: () => missingDefault },
      { env: {}, cacheDirs: [cacheDir], systemCandidates: [] },
    );
    assert.equal(fallbackOpts.executablePath, rev1247);
    assert.deepEqual(fallbackOpts.args, ["--no-sandbox", "--disable-dev-shm-usage"]);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

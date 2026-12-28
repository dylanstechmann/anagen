/**
 * Target checks shared by the Playwright capture scripts.
 *
 * Both run Chromium with `--no-sandbox` as root and take their URL and output
 * path from argv, so unchecked they could render local files (`file://...`)
 * into a PNG or write outside approved directories.
 */
import { existsSync, lstatSync, readlinkSync, realpathSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

const LOOPBACK_HOSTNAMES = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
const MAX_SYMLINK_DEPTH = 40;

/**
 * Validate `url` is http/https loopback (unless `BROWSER_ALLOW_EXTERNAL_HOST=1`).
 * Throws an Error on rejection; callers use `checkedUrl()` for CLI exit handling.
 */
export function validateUrl(url, env = process.env) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`not a valid URL: ${url}`);
  }
  // Rules out file:, data:, chrome:, view-source:.
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`only http/https URLs are allowed, got ${parsed.protocol} in ${url}`);
  }
  if (!LOOPBACK_HOSTNAMES.has(parsed.hostname) && env.BROWSER_ALLOW_EXTERNAL_HOST !== "1") {
    throw new Error(
      `${parsed.hostname} is not a loopback host; these scripts screenshot the ` +
        `local dev server. Set BROWSER_ALLOW_EXTERNAL_HOST=1 to override.`,
    );
  }
  return url;
}

/** http/https loopback only, else exit 1. `BROWSER_ALLOW_EXTERNAL_HOST=1` opts out. */
export function checkedUrl(url) {
  try {
    return validateUrl(url);
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
  }
}

function lstatIfPresent(targetPath) {
  try {
    return lstatSync(targetPath);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") {
      return null;
    }
    throw err;
  }
}

export function resolveCanonicalPath(targetPath, depth = 0) {
  if (depth > MAX_SYMLINK_DEPTH) {
    throw new Error(`too many symlink levels (possible symlink loop): ${targetPath}`);
  }
  const abs = resolve(targetPath);
  if (existsSync(abs)) {
    return realpathSync(abs);
  }

  const tail = [];
  let probe = abs;
  while (!existsSync(probe)) {
    const stat = lstatIfPresent(probe);
    if (stat && stat.isSymbolicLink()) {
      const linkDest = readlinkSync(probe);
      const parentCanonical = resolveCanonicalPath(dirname(probe), depth + 1);
      const resolvedLink = resolve(parentCanonical, linkDest);
      const nextTarget = tail.length > 0 ? join(resolvedLink, ...tail) : resolvedLink;
      return resolveCanonicalPath(nextTarget, depth + 1);
    }
    const parent = dirname(probe);
    if (parent === probe) {
      return abs;
    }
    tail.unshift(basename(probe));
    probe = parent;
  }
  return join(realpathSync(probe), ...tail);
}

/**
 * Resolve `target` canonically and verify it lies inside at least one `allowedDirs`.
 * Throws an Error on rejection; callers use `checkedOutputPath()` for CLI exit handling.
 */
export function resolveAllowedOutputPath(target, allowedDirs, label = "screenshot") {
  const canonicalTarget = resolveCanonicalPath(target);
  const canonicalAllowed = allowedDirs.map((dir) => resolveCanonicalPath(dir));
  const allowed = canonicalAllowed.some((canonicalDir) => {
    const prefix = canonicalDir.endsWith(sep) ? canonicalDir : canonicalDir + sep;
    return canonicalTarget === canonicalDir || canonicalTarget.startsWith(prefix);
  });
  if (!allowed) {
    throw new Error(
      `${label} path must be under ${allowedDirs.join(" or ")}, got ${canonicalTarget}`,
    );
  }
  return canonicalTarget;
}

/** Canonical `target` if it is inside `allowedDirs`, else exit 1. */
export function checkedOutputPath(target, allowedDirs, label = "screenshot") {
  try {
    return resolveAllowedOutputPath(target, allowedDirs, label);
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
  }
}

function fail(message) {
  console.error(JSON.stringify({ ok: false, error: message }, null, 2));
  process.exit(1);
}

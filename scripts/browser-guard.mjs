/**
 * Target checks shared by the Playwright capture scripts.
 *
 * Both run Chromium with `--no-sandbox` as root and take their URL and output
 * path from argv, so unchecked they could render local files (`file://...`)
 * into a PNG or write outside approved directories.
 */
import {
  accessSync,
  constants as fsConstants,
  existsSync,
  lstatSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";

const LOOPBACK_HOSTNAMES = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
const MAX_SYMLINK_DEPTH = 40;
const CHROMIUM_DIR_RE = /^chromium-(\d+)$/;

export const DEFAULT_SYSTEM_CHROMIUM_CANDIDATES = Object.freeze([
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/snap/bin/chromium",
]);

function isExecutableFile(candidatePath) {
  if (typeof candidatePath !== "string" || candidatePath.length === 0 || candidatePath.includes("\0")) {
    return false;
  }
  try {
    const stat = statSync(candidatePath);
    if (!stat.isFile()) return false;
    if (process.platform !== "win32") {
      accessSync(candidatePath, fsConstants.X_OK);
    }
    return true;
  } catch {
    return false;
  }
}

function collectDefaultCacheDirs(env, homeDir) {
  const dirs = [];
  const envBrowsersPath = typeof env.PLAYWRIGHT_BROWSERS_PATH === "string"
    ? env.PLAYWRIGHT_BROWSERS_PATH.trim()
    : "";
  if (envBrowsersPath && envBrowsersPath !== "0") {
    dirs.push(resolve(envBrowsersPath));
  }
  const xdgCache = typeof env.XDG_CACHE_HOME === "string" ? env.XDG_CACHE_HOME.trim() : "";
  if (xdgCache) {
    dirs.push(join(resolve(xdgCache), "ms-playwright"));
  }
  if (typeof homeDir === "string" && homeDir.length > 0) {
    dirs.push(join(homeDir, ".cache", "ms-playwright"));
  }
  return [...new Set(dirs)];
}

function findNewestCachedChromium(cacheDirs) {
  /** @type {Array<{ revision: number, subdir: string, path: string }>} */
  const matches = [];
  for (const cacheDir of cacheDirs) {
    let entries;
    try {
      entries = readdirSync(cacheDir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
      const revMatch = CHROMIUM_DIR_RE.exec(entry.name);
      if (!revMatch) continue;
      const revision = Number(revMatch[1]);
      const revDir = join(cacheDir, entry.name);
      let subEntries;
      try {
        subEntries = readdirSync(revDir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const sub of subEntries) {
        if (!sub.name.startsWith("chrome-linux")) continue;
        if (!sub.isDirectory() && !sub.isSymbolicLink()) continue;
        const binPath = join(revDir, sub.name, "chrome");
        if (isExecutableFile(binPath)) {
          matches.push({ revision, subdir: sub.name, path: resolve(binPath) });
        }
      }
    }
  }
  if (matches.length === 0) return undefined;
  matches.sort((a, b) => {
    if (b.revision !== a.revision) return b.revision - a.revision;
    // Prefer chrome-linux64 over chrome-linux deterministically when both exist.
    return b.subdir.localeCompare(a.subdir);
  });
  return matches[0].path;
}

/**
 * Resolve the Chromium executable path for Playwright launch scripts.
 *
 * Precedence:
 * 1. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` env var (throws if explicitly set to an invalid path).
 * 2. Playwright's own default `defaultExecutablePath` if installed (returns `undefined` so
 *    Playwright uses its default without an explicit override).
 * 3. Newest preinstalled Chromium binary under `~/.cache/ms-playwright/chromium-<rev>/chrome-linux*\/chrome`.
 * 4. First executable system Chromium/Chrome candidate if present.
 * 5. `undefined` if nothing was found (lets Playwright emit its standard install error).
 */
export function resolveChromiumExecutablePath({
  env = process.env,
  defaultExecutablePath,
  cacheDirs,
  systemCandidates = DEFAULT_SYSTEM_CHROMIUM_CANDIDATES,
  homeDir = homedir(),
} = {}) {
  const rawOverride = env?.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (typeof rawOverride === "string" && rawOverride.trim().length > 0) {
    const trimmed = rawOverride.trim();
    if (trimmed.includes("\0")) {
      throw new Error(
        `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH contains an invalid NUL byte`,
      );
    }
    const resolvedOverride = resolve(trimmed);
    if (!isExecutableFile(resolvedOverride)) {
      throw new Error(
        `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH is not a valid executable file: ${resolvedOverride}`,
      );
    }
    return resolvedOverride;
  }

  if (typeof defaultExecutablePath === "string" && isExecutableFile(defaultExecutablePath)) {
    return undefined;
  }

  const dirsToScan = Array.isArray(cacheDirs)
    ? cacheDirs
    : collectDefaultCacheDirs(env ?? {}, homeDir);
  const cached = findNewestCachedChromium(dirsToScan);
  if (cached) {
    return cached;
  }

  for (const candidate of systemCandidates ?? []) {
    if (isExecutableFile(candidate)) {
      return resolve(candidate);
    }
  }

  return undefined;
}

/**
 * Build `chromium.launch(...)` options with resilient Chromium binary discovery.
 */
export function chromiumLaunchOptions(
  browserType,
  { headless = true, args = ["--no-sandbox", "--disable-dev-shm-usage"], ...resolveOpts } = {},
) {
  let defaultExecutablePath = resolveOpts.defaultExecutablePath;
  if (defaultExecutablePath === undefined && typeof browserType?.executablePath === "function") {
    try {
      defaultExecutablePath = browserType.executablePath();
    } catch {
      defaultExecutablePath = undefined;
    }
  }
  const executablePath = resolveChromiumExecutablePath({
    ...resolveOpts,
    defaultExecutablePath,
  });
  return {
    headless,
    args,
    ...(executablePath ? { executablePath } : {}),
  };
}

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

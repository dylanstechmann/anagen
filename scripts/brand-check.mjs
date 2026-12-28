/**
 * Share-card byte-budget gate shared by browser-smoke.mjs (and unit-testable
 * without a browser): if the repository ships a `public/og.jpg` or
 * `public/og.png` social preview image, verify it stays under 600 KB so link
 * scrapers do not time out or skip the card.
 */
import { existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Over this, link scrapers time out or skip the image, so the card silently
// fails to unfurl. Re-encode as JPEG (ffmpeg -q:v 4, ~150-300 KB) to stay under it.
export const MAX_CARD_BYTES = 600 * 1024;

export function computeBrandWarnings({ workspaceRoot = REPO_ROOT } = {}) {
  const cardPath = [
    join(workspaceRoot, "public/og.jpg"),
    join(workspaceRoot, "public/og.png"),
  ].find(existsSync);
  const warnings = [];

  if (cardPath !== undefined && statSync(cardPath).size > MAX_CARD_BYTES) {
    warnings.push(
      `BRAND WARNING: ${cardPath} is over 600 KB — link scrapers ` +
        "time out or skip images this heavy, so the card silently fails to unfurl. " +
        "Re-encode as JPEG (public/og.jpg, ffmpeg -q:v 4).",
    );
  }

  return warnings;
}

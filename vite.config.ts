import { accessSync, constants, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

/**
 * Resolve Nitro's Vercel output directory.
 * - Honors explicit `NITRO_OUTPUT_DIR` when set.
 * - In local (non-CI, non-Vercel) workspaces where `.vercel/` is pre-existing and
 *   unwritable (e.g., root-owned container cache), falls back with a warning to
 *   repo-local `.nitro/vercel-output` rather than world-writable `/tmp`.
 * - In CI/Vercel environments, never redirects silently so permission issues surface.
 */
function resolveNitroOutputDir(): string | undefined {
  const explicit = process.env.NITRO_OUTPUT_DIR?.trim();
  if (explicit) return explicit;
  if (process.env.CI || process.env.VERCEL) return undefined;

  const vercelDir = resolve(process.cwd(), ".vercel");
  if (existsSync(vercelDir)) {
    try {
      accessSync(vercelDir, constants.W_OK);
      const vercelOutputDir = join(vercelDir, "output");
      if (existsSync(vercelOutputDir)) {
        accessSync(vercelOutputDir, constants.W_OK);
      }
    } catch {
      const fallbackDir = resolve(process.cwd(), ".nitro", "vercel-output");
      console.warn(
        `[vite.config] .vercel/output is not writable; redirecting local Nitro output to ${fallbackDir} (set NITRO_OUTPUT_DIR to override).`,
      );
      return fallbackDir;
    }
  }
  return undefined;
}

export default defineConfig(({ command, isPreview }) => {
  const nitroOut = command === "build" || isPreview ? resolveNitroOutputDir() : undefined;
  const devHost = process.env.HOST?.trim() || "127.0.0.1";

  return {
    server: {
      host: devHost,
      port: 8080,
      strictPort: true,
    },
    preview: {
      host: "127.0.0.1",
      port: 8081,
      strictPort: true,
    },
    resolve: { tsconfigPaths: true },
    plugins: [
      tailwindcss(),
      tanstackStart(),
      ...(command === "build" || isPreview
        ? [
            nitro({
              preset: "vercel",
              renderer: false,
              ...(nitroOut ? { output: { dir: nitroOut } } : {}),
            }),
          ]
        : []),
      viteReact(),
    ],
  };
});

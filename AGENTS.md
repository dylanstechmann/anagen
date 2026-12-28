# Agent instructions — anagen

Work only in this repository. This is a research map of hair-follicle
and tooth regeneration. It is not medical or dental advice and not a stack.

There are two surfaces in this repository:
- The live static GitHub Pages reader (`docs/` plus root `index.html`), which runs directly without a build step, account, or API keys.
- The full local TanStack Start / Nitro app (`src/`, `vite.config.ts`).

Trial status was described as “as of August 2026.” Do not leave that sentence unchanged if you edit trial rows.

## Do not

- Invent trial phase, approval, or enrollment. If you cannot open a primary source in this session, leave the row and write `UNVERIFIED` in your commit message rather than upgrading a status.
- Add product prices, clinics, or “what to take.”
- Couple this site to `geroscience-compound-atlas` hypothesis cards.
- Commit API keys.

## First commands

```bash
npm ci --include=dev --include=optional
npm test
npm run typecheck
npm run lint
```

Use `npm ci --include=dev --include=optional` for a clean, lockfile-faithful, platform-specific install. `npm run build` and `npm run build:dev` invoke Vite directly with no database setup or migrations; static `docs/` edits can also be validated with `npm test`, `npm run lint`, and `node scripts/source-staleness.mjs`. Do not add a heavy framework to force a test.

## Improve, in this order

1. Edit structured clinical trial records in `docs/data/*.json` (preclinical/non-registry programs in `docs/programs/*.json`), stamp `"reviewed on YYYY-MM-DD"` with the URL you actually opened, and preflight trial edits offline with `node scripts/review-refresh-checklist.mjs --validate-candidate <path>`. For `dataKey`-backed entries in `docs/atlas.js`, JSON records are the source of truth at runtime and in audits.
2. Keep phone layout working. Do not break `docs/` as the Pages target.
3. One content fix per session, not a redesign.

## Done when

The static atlas still builds or the existing Pages files still form a readable page, and every status you changed has a source.

## Agent tooling (portable across harnesses)

<!-- agent-toolbox:installed -->

This repo vendors its agent tooling (no secrets inside) so Claude Code,
Cline, Codex, OpenCode, Kilo Code, Kimi Code and Grok share one setup:

- `.mcp.json` — project MCP servers:
  `scholar` (PubMed, OpenAlex, Semantic Scholar, CORE, ORCID, Crossref),
  `web` (Exa, Brave, Jina, Firecrawl), `github` (read-only, token via
  `gh auth token`), `context7` (library docs), `playwright` (browser).
- `opencode.json` — the same servers for OpenCode;
  `AGENT_TOOLS.md` has merge snippets for Codex / Cline / Kilo Code and
  CLI fallbacks for Kimi / Grok.
- `.claude/skills/` — project skills: citation-check, literature-search, web-research, secrets-guard, regen-guardrails, fold-providers.
- Keys: `~/.config/ai-keys.env` via the `agentkeys` loader — never in git,
  MCP config or chat. Run `secrets-guard` (`--staged`) before committing.

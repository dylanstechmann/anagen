# ANAGEN

A research atlas of two mini-organs: the hair follicle and the tooth.

This is a personal hobby and learning project, developed with substantial assistance from AI coding tools.

Hair loss is usually miniaturization, not erasure. A lost tooth is seven tissues, not a white gap. This site maps approved approaches, trials, and where reconstitution (a germ, not a cream or a screw) actually sits. The August 2026 map is a baseline, not an as-of date for every trial; updated records show their own review dates and sources.

Not medical or dental advice.

The [2027 research frontier](docs/research-frontier-2027.md) starts with established outcomes for hair loss, dental repair and replacement, and orthodontics. It tracks the study results that could advance those outcomes.

## Use it (phone, tablet, desktop)

**Live:** [https://dylanstechmann.github.io/anagen/](https://dylanstechmann.github.io/anagen/)

Direct atlas page: [https://dylanstechmann.github.io/anagen/docs/](https://dylanstechmann.github.io/anagen/docs/)

Open that link in Safari or Chrome. On a phone: Share → Add to Home Screen.

The Pages site is a static reader of the atlas (hair + tooth). No account. No API key.

### Atlas Static Reader Enhancements

- **Dark & Light Mode Theming**: Full dark and light theme palette with an in-header toggle button (`#theme-toggle`) and `localStorage` persistence, honoring system `prefers-color-scheme`.
- **Mobile Responsiveness**: Fluid typography scaling (`clamp()`), touch-friendly horizontal tab scrolling (`scroll-snap-type: x mandatory`), and adaptive single/dual-column layouts across small screens.
- **Side-by-Side Trial Comparison & 100% JSON-Backed Catalogs**: Interactive trial evaluation panel (`Compare` tab in static `docs/` and dedicated `/compare` and `/tooth/compare` routes in the local TanStack Start app) for both hair and tooth programs:
  - Compares candidates across biological targets, mechanisms of action, clinical trial phases, human evidence, and honest biological limitations, with Swap A/B controls and URL-synced selections.
  - One-click quick comparison presets (e.g. _Clascoterone vs PP405_, _VDPHL01 vs Topical Minoxidil_, _Dutasteride vs Oral Finasteride_, _EPI-001 vs S-DSC Cells_, _TRG035 vs Bioengineered Germ_, _Ligament-integrated Implant vs Conventional Implant_, _Ligament-integrated Implant vs Orthodontic Retention_, _PDL Sheets vs Periodontal Regeneration_).
  - **35 structured JSON records** (**26** clinical trial records in `docs/data/` and **9** preclinical/benchmark program records in `docs/programs/`) back **100%** of Hair Pipeline (`17/17`), Tooth Pipeline (`6/6`), Hair Compare (`25/25`), and Tooth Compare (`10/10`) entries—including established hair and dental benchmarks (`topical-minoxidil`, `oral-finasteride`, `microneedling`, `hair-transplant`, `regroth`, `periodontal-regeneration`, `conventional-dental-implant`, `orthodontic-retention`) and early/cell-therapy candidates (`wihn`, `amp-303`, `et-02`, `sdsc-cell-therapy`). Each record stores primary sources, registry identifiers where available, and individual review dates shared across the static reader, React routes, and `/desk` context. Entries without attached primary sources remain visibly unverified.
- **Static 5-Tissue Tooth Lab & Hair Biology/Myths Parity**: The static `docs/` reader includes a touch-friendly 5-tissue Tooth `Lab` (`#tooth/lab`) implementing the exact deterministic 243-state triage logic from `src/lib/tooth-advice.mjs` (`enamel`, `pulp`, `pdl`, `bone`, `gingiva` × 3 states), alongside grouped Hair Biology section headings and gene-editing myths matching the TanStack Start app.
- **Bald scalps lens**: disease-stratified verdict for the completely bald scalp — approved JAK-inhibitor data for alopecia totalis/universalis, Norwood VI–VII stem-cell and dropout biology, transplant donor arithmetic, scarring limits, and the neogenesis frontier — every row stamped with sources reviewed 2026-12-28.
- **Regenerate tab**: the frontier between moving hair and regrowing it — a five-term parity checklist (throughput × take × patterning × maturation × cycling) applied across printed follicle-bearing skin, microfluidic hair germs, human-cell organoids and spheroids, cell therapies, wound neogenesis, and rejuvenation biology — every row stamped with sources reviewed 2026-12-28.
- **DensityLab 5-term parity & uncertainty envelope**: in the local TanStack Start app (`/lab`), `DensityLab` adds a deterministic 5-term neogenesis parity calculator (`throughput × take × patterning × maturation × cycling`) and seeded Monte Carlo P10/P50/P90 uncertainty envelope with bottleneck sensitivity shares (illustrative arithmetic model, not a clinical forecast).

### Public Dataset Reanalyses

The following five deterministic Python analyses live under `docs/analyses/` with SHA-256 input receipts, compact derived JSON summaries, and SVG figures (raw NCBI GEO downloads stay outside git in `/tmp`). These are **agent-run public-dataset reanalyses; not clinical proof**, and have not yet been independently reviewed by the project owner. Credit for the underlying datasets belongs to the original study authors.

- [Paired follicle expression in GSE212301](docs/analyses/gse212301/README.md) (`GSE212301`, ten donor-matched vertex vs. occipital AGA bulk RNA-seq pairs across eight markers; data deposited under NCBI BioProject `PRJNA874927`).
- [Cross-dataset scalp marker direction check](docs/analyses/scalp-marker-check/README.md) (`GSE78722`, `GSE101451`, `GSE36169`, `GSE90594`, comparing `LDHA`, `MPC1`, and `MPC2` across plucked roots, microdissected bulb/bulge, and whole-scalp biopsies; data from Vogt, Miao, Garza, Michel, and colleagues).
- [Adult human hair-follicle single-cell compartment check](docs/analyses/gse129611/README.md) (`GSE129611` / Human Cell Atlas project `8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f`, 5,555 QC-passing cells across 10x 3' v2 and Drop-seq scalp micrograft libraries; data from Takahashi, Lowry, and colleagues).
- [Periodontal ligament orthodontic single-cell library & mechanobiology check](docs/analyses/gse327337/README.md) (`GSE327337`, five human PDL libraries totaling 77,638 deposited barcodes across control, pressure day 3/7, and tension day 3/7, plus a compartment-stratified 18-gene mechanobiology and bone-remodeling reanalysis in [pdl-markers.json](docs/analyses/gse327337/pdl-markers.json) and [pdl-markers.svg](docs/analyses/gse327337/pdl-markers.svg): 62,409 QC cells across 8 canonical compartments, a `>=1,000`-UMI depth-sensitivity check on 43,167 cells highlighting shallow `Tension day 7` capture, a `YAP1` compositional shift between perivascular/mural cells and PDL fibroblasts, and an explicit `n = 1` library-per-condition descriptive-only caveat; data from Zhao and colleagues).
- [Human tooth development and iPSC ameloblast markers](docs/analyses/gse184749/README.md) (`GSE184749`, 8,232 fetal dental epithelial and 17,510 mesenchymal cells across 9–22 gestational weeks plus Day 0 vs. Day 16 iPSC differentiation bulk RNA-seq; data from Alghadeer, Ruohola-Baker, and colleagues).

The full TanStack Start app still runs locally:

```bash
npm ci --include=dev --include=optional
npm run dev
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080) (override dev bind address with `HOST` if needed).

Optional `/desk` environment variables (see `.env.example`):

- `XAI_API_KEY`: enables `/desk` queries against xAI (otherwise `/desk` reports offline).
- `XAI_MODEL`: overrides the default xAI model (`grok-4.7`).
- `ASK_DESK_ENABLED=true`: required to enable `/desk` in `NODE_ENV=production` (including `npm run preview`) or for non-loopback peers; outside production, `/desk` automatically allows loopback TCP peers (`127.0.0.1` / `::1`) with a loopback `Host` header, capped at 6 req/min and 2 concurrent requests per peer IP with a 15 s upstream timeout. Note that `/desk` has no built-in user authentication and its rate limiter is per-process in-memory only — before setting `ASK_DESK_ENABLED=true` on a public or multi-instance/serverless deployment (such as Vercel), place it behind upstream auth/edge rate limiting and configure an xAI spend cap.

### Verification

```bash
npm test
npm run typecheck
npm run lint
npm run build:dev
python3 -B .claude/skills/secrets-guard/scripts/test_scan_secrets.py
python3 -B .claude/skills/secrets-guard/scripts/scan_secrets.py --worktree
python3 -B .claude/skills/regen-guardrails/scripts/test_claims_scan.py
python3 -B .agent-tools/mcp/test_scholar_mcp.py
node scripts/source-staleness.mjs
node scripts/audit-catalog-freshness.mjs
node scripts/review-refresh-checklist.mjs
```

All three metadata checks default to today's UTC date and support overrides (and exit non-zero — `1` for `source-staleness.mjs`, `2` for `audit-catalog-freshness.mjs` and `--validate-candidate` — once any tracked review exceeds 90 days unless an explicit as-of date is passed):

- `SOURCE_STALENESS_AS_OF=YYYY-MM-DD node scripts/source-staleness.mjs` (zero-dependency Node built-ins) checks structured clinical trial records in `docs/data/` and preclinical program records in `docs/programs/`. Invalid, future, or impossible dates and incomplete source or milestone metadata report `UNVERIFIED`. Reviews older than 90 days report `STALE`.
- `node scripts/audit-catalog-freshness.mjs [--as-of YYYY-MM-DD] [--out <path>] [--check --out <path>] [--help]` (v2 schema `anagen-catalog-freshness-audit/2`; requires `devDependencies` from `npm ci --include=dev` for static TypeScript AST parsing; `--check` requires an explicit `--out <path>`) audits opened sources across `docs/atlas.js`, `docs/data/`, and `docs/programs/`.
- `node scripts/review-refresh-checklist.mjs [--as-of YYYY-MM-DD] [--emit --out <path>] [--check --out <path>] [--validate-candidate <path>] [--help]` (v2 schema `anagen-owner-review-refresh-checklist/2`; requires `devDependencies` from `npm ci --include=dev`; `--emit` and `--check` require an explicit `--out <path>`) summarizes review dates, staleness windows, and unverified entries, and preflight-validates candidate trial JSON files offline.
- Optional cross-repo virtual-cell fixture check (requires sibling `../regen-workbench`): `RUN_SIBLING_INTEGRATION=1 npm test`.

All three checks inspect local metadata only and do not certify external source availability or claim support.

`node scripts/registry-updates.mjs` is the one check that goes online. It asks ClinicalTrials.gov when each entry cited in `docs/data/` was last updated and compares that with the date stored at our last review. `CHANGED` means the entry was edited, so reopen it, correct the record if needed, and update its `sourceDate` and review date. `NO_BASELINE` means the record has no dated source for that entry, and `UNREACHABLE` means the lookup failed twice. Anything other than `CURRENT` exits non-zero. The weekly `Trial source review age` workflow runs it after the review-age report.

### Check another AI model's work

Before you hand the project to a different model, save its exact state. Uncommitted and untracked files are included, and your branch, staged changes and files are left alone:

```bash
npm run scope:save -- before-model
```

When the model is done, run the command that the save printed:

```bash
git cat-file -e <hash>:scripts/scope-audit.mjs && git show <hash>:scripts/scope-audit.mjs | node --input-type=module - --baseline <hash>
```

The save prints the exact command with its commit hash filled in. It is pinned to that hash, so editing the working copy, rewriting the save's ref, or moving the branch cannot redirect it, and if the saved copy is missing it stops instead of falling back. It runs the saved copy of the checker and shows old and new text for:

- removed files, entries, statements, topics, sources, and components dropped from a page
- rewording that lost a figure, flipped a negation, or added a refusal
- changed numbers and trial statuses
- narrowed AI instructions (`AGENTS.md`, skills, and the `/desk` prompt)
- removed, skipped or weakened tests, checks and CI steps

Useful extras:

- `npm run scope:check -- before-model` is shorter, but compares by name and trusts the working copy of the checker and whatever the ref points at today.
- `--diff docs/atlas.js` shows one file's full change; `--all` lifts the list limits; `--list` shows your saves.
- `git restore --source=refs/scope-audit/before-model -- docs/atlas.js` puts one file back.
- `git update-ref -d refs/scope-audit/before-model` deletes a save.

Findings are prompts for review, not proof of intent, and a clean result is not proof that nothing was weakened. The check cannot tell whether a model did less than you asked, so compare its summary with your request too. Saves stay on this machine unless you push them, and ignored files such as `.env` are never included.

### Portfolio `settlement-004` contribution (synthetic operations & evidence map)

An AI-assisted synthetic `operations-contribution/2` record for the cross-repository
`settlement-004` operations and longevity wave (`zone_id: medical-research`, `capabilities: []`,
`literature_evidence_only` links) lives in
`examples/settlement-004/operations-contribution.json`, emitted deterministically by
`scripts/emit-settlement-004.mjs`, validated by vendored `scripts/settlement_004_contract.py`, and
documented in [docs/settlement-004.md](docs/settlement-004.md). It leaves the static atlas reader
and trial rows untouched and makes no clinical, dental, or therapeutic readiness claim.

Follow-on AI-assisted synthetic settlement waves (`settlement-005` through `settlement-007`) are
archived historical snapshots under `examples/settlement-005/`, `examples/settlement-006/`, and
`examples/settlement-007/`, with emitters (`scripts/emit-settlement-005.mjs` through
`scripts/emit-settlement-007.mjs`), vendored validators (`scripts/settlement_005_contract.py`
through `scripts/settlement_007_contract.py`), registry snapshot notes
([docs/registry-check-2026-10-08.md](docs/registry-check-2026-10-08.md),
[docs/registry-check-2026-12-02.md](docs/registry-check-2026-12-02.md)), and wave summaries
([docs/settlement-005.md](docs/settlement-005.md), [docs/settlement-006.md](docs/settlement-006.md),
[docs/settlement-007.md](docs/settlement-007.md)). The archived wave snapshot JSONs
(`catalog-freshness-audit.json`, `owner-s3-worksheet.json`, `owner-review-refresh-checklist.json`)
remain pinned to their original checkpoint tags. On current `HEAD`, `emit-settlement-004.mjs --check`,
`emit-settlement-005.mjs --check`, `emit-settlement-007.mjs --check`, and the live verification
commands above validate directly; `examples/settlement-006/owner-s3-worksheet.json` stays pinned to
its historical checkpoint hashes and is verified via `scripts/settlement-006.test.mjs` (temp-directory
round-trip emission and immutable-pin checks) rather than strict live-file pin matching.

### Related CRISPR & base-editing reference (link-only)

For general CRISPR, DNA base-editing, epigenetic (`CRISPRi`/`CRISPRa`), and RNA-editing trade-offs relevant to androgenetic alopecia (`AR`, `SRD5A2`, Wnt inhibitors `DKK1`/`SFRP1`) and ex vivo engineered dermal papilla / follicle germs, see the sibling [`base-editing-hub` balding & hair-follicles guide](https://github.com/dylanstechmann/base-editing-hub/blob/main/applications/balding-and-hair-follicles.md). Link-only reference; adds no atlas rows or clinical claims.

## GitHub Pages

Deployed from branch `main` / `/ (root)` (root `index.html` forwards to `docs/`, which serves the phone-friendly static atlas at `/anagen/docs/`). No GitHub Actions Pages workflow is used — if a repository's **Settings → Pages** source was previously switched to GitHub Actions, set it back to **Deploy from a branch** (`main` / `/ (root)`).

Do not commit API keys.

## License

Personal research project. Cite the papers, not this site, if you write about the biology.

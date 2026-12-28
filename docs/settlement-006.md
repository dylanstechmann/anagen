# `settlement-006` Operations, Live Registry Check & Owner-S3 Adjudication (`anagen`)

> **Archived wave note:** The body below captures the frozen `checkpoint/settlement-006-2026-12-02` wave snapshot; subsequent live `docs/` and v2 script updates are reflected in `## Verification` below.

Personal hobby and learning project, developed with substantial assistance from AI coding tools.
This note, the live read-only `2026-12-02` ClinicalTrials.gov API v2 snapshot, the emitted
`settlement-006` operations contribution (`operations-contribution/4`), and the non-authorizing
`owner-s3-adjudication-worksheet/1` packet are agent-run records; human owner review is pending.

**Not medical or dental advice and not a treatment stack.** The static GitHub Pages reader
(`docs/index.html`, `docs/atlas.js`, `docs/data/vdphl01.json`) and its core `"August 2026"`
atlas framing remain completely untouched, and `anagen` stays strictly decoupled from
`geroscience-compound-atlas` hypothesis cards.

## Artifact provenance

| Artifact | Role | Size (bytes) | SHA-256 |
| --- | --- | ---: | --- |
| `examples/settlement-006/scenario.json` | Vendored `settlement-operations-scenario/4` contract from `habitat-resource-sandbox` (9 sites, 14 active repos, 6 retired repos, primary tie-break `prefer_non_humanoid_stationary_first`) | 16069 | `ede4fbba0218b1fc2a05c4cf329e0730f952c81094161a45395d13ed16e92ff8` |
| `scripts/settlement_006_contract.py` | Vendored pure-stdlib `settlement-006` contract & Owner-S3 worksheet validator | 96957 | `334ecabac318a5b1de02e80c9c0de48862f680bea3ca8269428d02e5cadc6aca` |
| `examples/settlement-006/registry-check-2026-12-02.json` | Live read-only ClinicalTrials.gov API v2 snapshot (`2026-12-02`, 4/4 HTTP 200, diff vs `2026-10-08`, exact 30-day staleness countdown) | 9831 | `13a92dac5a70e0f3f933f98115671deee5a655accdad59e5d2a2b2958ed0d234` |
| `examples/settlement-006/operations-contribution.json` | Emitted `operations-contribution/4` record (`repo: "anagen"`, `zone_id: "medical-research"`) | 9851 | `b3af16fb45b115caabb7061959d90cb0a4ab52ae69c2ada78462843fab5dcbb7` |
| `examples/settlement-006/owner-s3-worksheet.json` | Non-authorizing `owner-s3-adjudication-worksheet/1` covering `anagen`'s 2 pending empirical links | 14631 | `fe13e87d5aab6bf2ee6c2afa48babeee40363ab8749c6c5a048f28dbff5b79e5` |

All prior `settlement-004` and `settlement-005` artifacts (`examples/settlement-004/*`,
`examples/settlement-005/*`, `scripts/settlement_004_contract.py`,
`scripts/settlement_005_contract.py`, `scripts/emit-settlement-004.mjs`,
`scripts/emit-settlement-005.mjs`) remain untouched and byte-identical.

## `loadTrialRecords(targetDataDir = dataDir)` fix (settlement-005 Reviewer 2 note)

In `scripts/source-staleness.mjs`, `loadTrialRecords(targetDataDir = dataDir)` now accepts an
optional directory path (defaulting to `docs/data` for full backwards compatibility), and
`scripts/audit-catalog-freshness.mjs` now calls `loadTrialRecords(join(repoRoot, "docs", "data"))`
instead of hardcoding `vdphl01.json` for alternate roots. `scripts/audit-catalog-freshness.test.mjs`
adds a multi-record temporary-root unit test while preserving byte-exact parity with
`examples/settlement-005/catalog-freshness-audit.json` (`10700` bytes, SHA-256
`da80d83237f5d88d8fc304c78635e4ed7334cd2466aea612afd6114f6e8e60b5`).

## Live read-only ClinicalTrials.gov API v2 snapshot (`2026-12-02`)

See `docs/registry-check-2026-12-02.md` and `examples/settlement-006/registry-check-2026-12-02.json`.
All four NCT records referenced in `docs/registry-check-2026-10-08.md` were queried read-only on
`2026-12-02` (`2026-12-02T21:21:46Z–21:21:47Z`) and returned HTTP `200`:

| NCT ID | Study | Overall status | Phase | Enrollment | Primary completion | Study completion | Last update post | Results posted | Diff vs `2026-10-08` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `NCT05910450` | Clascoterone SCALP-1 | `COMPLETED` | Phase 3 | `703` (`ACTUAL`) | `2026-01-26` | `2026-01-26` | `2026-06-08` | `false` | Unchanged |
| `NCT05914805` | Clascoterone SCALP-2 | `COMPLETED` | Phase 3 | `762` (`ACTUAL`) | `2025-07-16` | `2025-07-16` | `2025-12-22` | `false` | Unchanged |
| `NCT06724614` | VDPHL01 Study 302 | `ACTIVE_NOT_RECRUITING` | Phase 2 / Phase 3 | `480` (`ESTIMATED`) | `2026-02` (`ESTIMATED`) | `2026-09` (`ESTIMATED`) | `2025-11-06` | `false` | Unchanged |
| `NCT06972264` | VDPHL01 Study 304 | `ACTIVE_NOT_RECRUITING` | Phase 3 | `480` (`ESTIMATED`) | `2026-12` (`ESTIMATED`) | `2027-07` (`ESTIMATED`) | `2026-02-12` | `false` | Unchanged |

- **`docs/data/vdphl01.json` 30-day staleness countdown:** reviewed `2026-10-03` → `60` days old on
  `2026-12-02` (`FRESH`), with exactly **`30` days remaining** until the 90-day **`2027-01-01`**
  staleness boundary (`STALE` starting `2027-01-02`).

## Operations tasks, longevity links & Owner-S3 worksheet

`anagen` preserves `capabilities: []`, its two weekly `evidence_only` tasks (`1` h/wk
`S0_software_only` + `1` h/wk `S3_crew_judgement_only` across the 7 crewed research sites), and
its two `literature_evidence_only` longevity links (`0` `E4`, both `owner_review_status: "pending"`):

| Link ID | Hallmark | Approach | `evidence_depth` | `owner_review_status` | `source_ref` |
| --- | --- | --- | --- | --- | --- |
| `anagen:mini-organ-regeneration-stem-cell-exhaustion` | `stem_cell_exhaustion` | `cell_replacement` | `E3_in_vivo_model` | `pending` | `docs/registry-check-2026-12-02.md` |
| `anagen:follicular-niche-signaling-intercellular-communication` | `altered_intercellular_communication` | `tissue_engineering` | `E2_target_engagement` | `pending` | `docs/data/vdphl01.json` |

`examples/settlement-006/owner-s3-worksheet.json` (`owner-s3-adjudication-worksheet/1`) covers both
pending links with fail-closed anti-rubber-stamp controls (`authorizing: false`,
`human_adjudication_required: true`, `agent_self_sign_forbidden: true`, all human authority fields
`null`/`false`) and pins `examples/settlement-006/registry-check-2026-12-02.json`,
`docs/registry-check-2026-12-02.md`, `docs/registry-check-2026-10-08.md`,
`examples/settlement-005/catalog-freshness-audit.json`, `scripts/audit-catalog-freshness.mjs`,
`scripts/source-staleness.mjs`, `docs/data/vdphl01.json`, and `docs/atlas.js` by exact relative
path, byte length, and SHA-256.

## Exploratory virtual-cell Research Desk tools (strictly `in_silico`, non-clinical)

For cross-portfolio Research Desk orientation (`regen-workbench` context only — never imported
into `docs/index.html`, `docs/atlas.js`, or `docs/data/vdphl01.json`), the following virtual-cell
and spatial foundation models are documented strictly as **exploratory `in_silico` tools**
completely separate from clinical hair-regrowth evidence, trial statuses, or medical/dental claims:

| Tool | Exploratory `in_silico` Role | Clinical Hair-Regrowth Boundary |
| --- | --- | --- |
| **`CellGemma`** | Single-cell and transcriptomic perturbation representation screening for exploratory hypothesis triage. | Strictly `in_silico`; provides zero clinical efficacy, safety, or hair-count evidence. |
| **`Arc State ST/SE`** | Single-cell perturbation state-transition (ST) and state-embedding (SE) modeling. | Strictly `in_silico`; never upgrades follicle-niche pathway hypotheses or trial endpoints. |
| **`Arc Stack`** | Stacked multi-context virtual-cell perturbation screening. | Strictly `in_silico`; exploratory hypothesis generation only, never clinical or dosing support. |
| **`Tahoe-x1`** | Large-scale perturbation-response single-cell foundation modeling. | Strictly `in_silico`; cell-line perturbation screens do not transfer to human scalp follicle trials. |
| **`LUNA`** | Spatial 2D/3D tissue architecture reconstruction priors for exploratory dermal-papilla / hair-follicle niche modeling. | Strictly `in_silico`; spatial priors do not establish human follicle induction, cycling, or hair regrowth. |
| **`C2S-Scale`** | Cell2Sentence natural-language / single-cell multimodal hypothesis exploration. | Strictly `in_silico`; generated biological hypotheses require independent wet-lab and clinical validation. |

None of these tools are executed by `anagen`, none modify the static atlas, and none may ever be
cited to upgrade `evidence_depth`, clinical trial phases, or human hair-regrowth claims.

## Live dependencies & boundaries

- Active dependencies only (2): `habitat-resource-sandbox` and `regen-workbench`.
- Zero coupling or dependency on `geroscience-compound-atlas`, and zero dependencies on any retired
  `settlement-004` repository.
- `BG-001..015` remain UNRESOLVED, `sustainability` remains `not_assessed`,
  `physical_flight_ready` remains `false`, and `habitability_assessed` remains `false`.

## Verification

`examples/settlement-006/owner-s3-worksheet.json` is an archived wave snapshot frozen at
`checkpoint/settlement-006-2026-12-02` (decoupled from subsequent live `docs/` and `scripts/`
edits; omit `--repo-root .` on archived worksheet validation outside that checkpoint tag). Live
`audit-catalog-freshness.mjs` exits `2` once any tracked review exceeds 90 days unless
`--as-of YYYY-MM-DD` is passed. Verify the current repository and preserved contribution artifact with:

```bash
node scripts/audit-catalog-freshness.mjs
python3 -B scripts/settlement_006_contract.py validate-scenario examples/settlement-006/scenario.json
python3 -B scripts/settlement_006_contract.py validate-contribution examples/settlement-006/operations-contribution.json --scenario examples/settlement-006/scenario.json --repo-root .
python3 -B scripts/settlement_006_contract.py validate-worksheet examples/settlement-006/owner-s3-worksheet.json
npm test
npm run typecheck
npm run lint
```

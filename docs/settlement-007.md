# `settlement-007` Pre-2027 Review-Refresh Preflight, Hair-Follicle Virtual-Cell Fixtures & Contribution v5 (`anagen`)

> **Archived wave note:** The body below captures the frozen `checkpoint/settlement-007-2026-12-02` wave snapshot; subsequent live `docs/` and v2 script updates are reflected in `## Verification` below.

Personal hobby and learning project, developed with substantial assistance from AI coding tools.
This note, the offline pre-2027 owner review refresh checklist
(`examples/settlement-007/owner-review-refresh-checklist.json`), the eight offline hair-follicle /
dermal-papilla virtual-cell dry-run request fixtures
(`examples/settlement-007/virtual-cell-fixtures/*.json`), and the emitted `settlement-007`
operations contribution (`operations-contribution/5`) are agent-run records; human owner review
remains pending.

**Not medical or dental advice and not a treatment stack.** All static GitHub Pages files
(`docs/index.html`, `docs/atlas.js`, `docs/data/vdphl01.json`, `docs/data/trial-record.schema.json`)
and all prior `settlement-004` through `settlement-006` artifacts remain completely untouched, and
`anagen` stays strictly standalone without external compound-atlas coupling.

## Artifact provenance

| Artifact | Role | Size (bytes) | SHA-256 |
| --- | --- | ---: | --- |
| `examples/settlement-007/scenario.json` | Vendored `settlement-operations-scenario/5` contract from `habitat-resource-sandbox` (9 sites, 14 active repos, 6 retired repos, `virtual_cell_adapter_statuses`) | 16908 | `c116fd948ed6bd31aa4b4f4145330ab20ae06b77cb656273a021050c145ab475` |
| `scripts/settlement_007_contract.py` | Vendored pure-stdlib `settlement-007` contract & `virtual_cell_tool_hooks` validator | 107744 | `90c3245a41067833281c309ffb885be0e30c7be7a5256885f92b5f444c2f511e` |
| `examples/settlement-007/owner-review-refresh-checklist.json` | Offline read-only pre-2027 staleness deadline & NCT pre-edit checklist (`as_of_date: 2026-12-02`) | 20210 | `1083275fab250860c5d0603bfc12268c7697914165799d279b2d0c130d66e110` |
| `examples/settlement-007/operations-contribution.json` | Emitted `operations-contribution/5` record (`repo: "anagen"`, `zone_id: "medical-research"`, `2` pending empirical links, `8` `virtual_cell_tool_hooks`) | 16892 | `82d24414bb2998fc35ecfb2051574c548182aeb6d3ffd3093ee198d5069e6c67` |
| `examples/settlement-007/virtual-cell-fixtures/cellgemma-hair-dp-screen.json` | `cellgemma-perturbation-request/1` offline dry-run fixture (`cellgemma`) | 1807 | `4732f444324d51138b87854b5c96ea1cd032245824f14994c70241897443c93d` |
| `examples/settlement-007/virtual-cell-fixtures/arc-state-st-follicle-niche.json` | `arc-state-st-request/1` offline dry-run fixture (`arc-state-st`) | 1818 | `63d75e695b324e89599b2a336a2d2df809a783b692866768ecafff65f810ffd7` |
| `examples/settlement-007/virtual-cell-fixtures/arc-state-se-scalp-donor-batch.json` | `arc-state-se-request/1` offline dry-run fixture (`arc-state-se`) | 1531 | `e35fba367eaa0d20eb7d1836a327670cb757b856eda62473eceb74283a0104b3` |
| `examples/settlement-007/virtual-cell-fixtures/arc-stack-dp-incontext.json` | `arc-stack-request/1` offline dry-run fixture (`arc-stack`) | 2189 | `b6b5f88753d96dfff72e8562acadcf7e8ca9a8f65af20d2c12486d404ee3a01f` |
| `examples/settlement-007/virtual-cell-fixtures/tahoe-x1-follicle-compounds.json` | `tahoe-x1-request/1` offline dry-run fixture (`tahoe-x1`) | 2757 | `e07a11e69558d0d773176d94820d34c535314c552a59a31a294f5b09aea955a9` |
| `examples/settlement-007/virtual-cell-fixtures/luna-hair-follicle-niche-3d.json` | `luna-spatial-request/1` offline dry-run fixture (`luna`) | 1731 | `f8ac5c13249336ec77a0f1f5be11f32e8dd6d5f35c25f4bdabad560f1b65b37f` |
| `examples/settlement-007/virtual-cell-fixtures/c2s-scale-dp-bulge-sentence.json` | `c2s-scale-request/1` offline dry-run fixture (`c2s-scale`) | 1786 | `767a75e5fc402e488fc9b0446be6ea564544a1d717477fbfa3ab8bea5fc738f4` |
| `examples/settlement-007/virtual-cell-fixtures/omtx-ar-mpc1-screen.json` | `omtx-screen-request/1` offline dry-run fixture (`omtx`) | 2497 | `f62a3df74f51e0dccd5ea53f59951f20f95224164061a1091edd62388c27a096` |

## Pre-2027 owner review-refresh checklist & offline candidate validator

`scripts/review-refresh-checklist.mjs` reads `docs/data/vdphl01.json`,
`docs/data/trial-record.schema.json`, `docs/atlas.js`, and
`examples/settlement-006/registry-check-2026-12-02.json` strictly read-only (zero writes to
`docs/`, zero network calls) and tracks all 90-day staleness deadlines as of `2026-12-02`:

| Deadline | Review Date | 90-Day Boundary | First Stale Date | Days Remaining (`2026-12-02`) | Affected Scope |
| --- | --- | --- | --- | ---: | --- |
| `atlas-2026-09-28-static-cards` | `2026-09-28` | **`2026-12-27`** | `2026-12-28` | **`25`** (imminent) | `21` static entries in `docs/atlas.js` (`5` hair `pipeline` rows, `6` `hairCompareTrials` cards, `5` `toothPipe` rows, `5` `toothCompareTrials` cards, including `Clascoterone 5%` referencing `NCT05910450` and `NCT05914805`) |
| `vdphl01-2026-10-03-trial-record` | `2026-10-03` | **`2027-01-01`** | `2027-01-02` | **`30`** (imminent) | `docs/data/vdphl01.json` (`NCT06724614` Study 302 and `NCT06972264` Study 304; also injected dynamically into `docs/atlas.js` `pipeline` and `hairCompareTrials`) |
| `atlas-2026-11-12-opened-scope-cards` | `2026-11-12` | `2027-02-10` | `2027-02-11` | `70` (monitor later) | `18` opened-source entries in `docs/atlas.js` (`7` `baldScope` cards, `10` `regenScope` cards, and `1` hair `pipeline` row for `Follicle germ reconstitution`) |

Owner pre-edit checks are pinned for all four tracked registry studies (`NCT05910450`,
`NCT05914805`, `NCT06724614`, `NCT06972264`). Before the human owner edits `docs/data/vdphl01.json`,
a candidate JSON can be preflight-checked offline without modifying `docs/`:

```bash
node scripts/review-refresh-checklist.mjs --validate-candidate /path/to/candidate-vdphl01.json --as-of 2026-12-20
```

The candidate preflight validator fails closed on schema violations (`docs/data/trial-record.schema.json`),
`sourceDate > review.date`, `review.date > asOf`, non-`FRESH` staleness state, non-HTTPS or
placeholder URLs, duplicate URLs, host path leakage, or external compound-atlas coupling.

## Strictly `in_silico_or_synthetic_only` hair-follicle virtual-cell dry-run fixtures

All eight offline dry-run fixtures under `examples/settlement-007/virtual-cell-fixtures/` are
anchored to the 18 hair-follicle / dermal-papilla pathway markers (`AR`, `MPC1`, `MPC2`, `ABCC9`,
`KCNJ8`, `SULT1A1`, `EDA`, `EDAR`, `DKK1`, `SFRP2`, `CD200`, `CD34`, `PDGFRA`, `SOX2`, `LEF1`,
`VCAN`, `KRT15`, `LGR5`) and carry the explicit **Zhao et al. (2025, `hLife`, PMID `42903992`)
single-elderly-donor caveat (`57,181` cells, `n = 1`)** already documented in `docs/atlas.js`
`regenScope`.

Every single fixture was validated directly against `regen-workbench`'s live offline validators
(`regen vc validate --adapter <id>`, plus `regen cellgemma validate` and `regen omtx validate`),
confirming 100% schema compatibility, `evidence_tier: "in_silico_or_synthetic_only"`,
`confirmatory_claim_allowed: false`, and `clinical_or_cosmetic_intervention_authorized: false`.
In `examples/settlement-007/operations-contribution.json`, all eight corresponding
`virtual_cell_tool_hooks` carry `adapter_status: "offline_dry_run_fixture"`,
`evidence_depth_cap: "in_silico_or_synthetic_only"`, `wet_lab_validation_required: true`, and
`clinical_or_therapeutic_authorized: false`, and never elevate or count toward `anagen`'s `2`
pending empirical `longevity_links` (`E3_in_vivo_model` and `E2_target_engagement`; `0` `E4`).

## Live dependencies & standing boundaries

- Active dependencies only (`2`): `habitat-resource-sandbox` and `regen-workbench`.
- Strictly standalone scope: zero external compound-atlas coupling and zero dependencies on any
  retired `settlement-004` repository.
- `BG-001..015` remain UNRESOLVED, `sustainability` remains `not_assessed`,
  `physical_flight_ready` remains `false`, and `habitability_assessed` remains `false`.

## Verification

`examples/settlement-007/owner-review-refresh-checklist.json` is an archived v1 wave snapshot
frozen at `checkpoint/settlement-007-2026-12-02` (decoupled from subsequent live `docs/` edits).
Note that `--validate-candidate` exits `2` once a record exceeds 90 days old unless
`--as-of YYYY-MM-DD` is passed. Verify the current repository and preserved contribution artifact with:

```bash
node scripts/review-refresh-checklist.mjs
node scripts/review-refresh-checklist.mjs --validate-candidate docs/data/vdphl01.json
node scripts/emit-settlement-007.mjs --check
python3 -B scripts/settlement_007_contract.py validate-scenario examples/settlement-007/scenario.json
python3 -B scripts/settlement_007_contract.py validate-contribution examples/settlement-007/operations-contribution.json --scenario examples/settlement-007/scenario.json --repo-root .
npm test
npm run typecheck
npm run lint
# Optional cross-repo virtual-cell check (requires sibling ../regen-workbench):
RUN_SIBLING_INTEGRATION=1 npm test
```

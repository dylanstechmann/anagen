# `settlement-005` Operations, Freshness Audit & Longevity Contribution (`anagen`)

> **Archived wave note:** The body below captures the frozen `checkpoint/settlement-005-2026-12-02` wave snapshot; subsequent live `docs/` and v2 script updates are reflected in `## Verification` below.

Personal hobby and learning project, developed with substantial assistance from AI coding tools.
This note, the offline catalog provenance and freshness audit, and the emitted `settlement-005`
operations contribution are agent-run synthetic records; owner review is pending.

**Not medical or dental advice and not a treatment stack.** The static GitHub Pages reader
(`docs/index.html`, `docs/atlas.js`, `docs/data/*`) and its core August 2026 atlas text remain
untouched, and `anagen` stays strictly decoupled from `geroscience-compound-atlas` hypothesis cards.

## Artifact provenance

| Artifact | Role | Size (bytes) | SHA-256 |
|---|---|---:|---|
| `examples/settlement-005/scenario.json` | Vendored `settlement-operations-scenario/3` contract from `habitat-resource-sandbox` (9 sites, 14 active repos, 6 retired repos) | 15581 | `0be359efe13d7fd471f9e825d8a384507638dda0080895e984ff94ad61611217` |
| `scripts/settlement_005_contract.py` | Vendored pure-stdlib `settlement-005` contract validator | 66976 | `e7835fac2ac0c7d4af753f0c92c229546ca0ee2c5e6a015a1b4ac8db3dfd5607` |
| `examples/settlement-005/catalog-freshness-audit.json` | Offline provenance & review-age audit (`as_of_date: "2026-12-02"`, zero network calls) | 10700 | `da80d83237f5d88d8fc304c78635e4ed7334cd2466aea612afd6114f6e8e60b5` |
| `examples/settlement-005/operations-contribution.json` | Emitted `operations-contribution/3` record (`repo: "anagen"`, `zone_id: "medical-research"`) | 9127 | `fa5313c7d9495e648badc8d0a0f02fd381b66c7ebe42f666c0983cac2e1c3b5b` |

Generated deterministically by pure-ESM Node scripts (`scripts/audit-catalog-freshness.mjs` and
`scripts/emit-settlement-005.mjs`) with exact Python-parity sorted-key canonical JSON (`indent=2`,
trailing LF).

## Offline catalog provenance & freshness audit (`2026-12-02`)

`scripts/audit-catalog-freshness.mjs` runs strictly offline (zero network calls) against the
untouched static atlas and canonical trial data:

- **Opened-source scope URLs (`docs/atlas.js`):**
  - `baldScope`: 7 cards, 20 unique HTTPS URLs (25 citation occurrences, 0 within-card duplicates,
    5 cross-card reused URLs), all stamped `2026-11-12` (`20` days old, `FRESH`).
  - `regenScope`: 10 cards, 31 unique HTTPS URLs (31 citation occurrences, 0 within-card duplicates,
    0 cross-card duplicates), all stamped `2026-11-12` (`20` days old, `FRESH`).
  - Combined opened scopes: `20 + 31 = 51` section-unique opened URLs (`48` distinct URLs across
    both sections with `3` shared citations), `0` invalid URLs, `0` placeholder tokens, `0`
    within-card duplicates, and `0` `geroscience-compound-atlas` coupling hits.
- **Structured trial record (`docs/data/vdphl01.json`):**
  - Evaluated via `scripts/source-staleness.mjs` relative to `2026-12-02`: reviewed `2026-10-03`
    (`60` days old → `FRESH` against the 90-day `maxAgeDays` window), with `3` valid HTTPS review
    source URLs and `2` valid ClinicalTrials.gov `NCT` registry URLs.
  - Explicitly flags the upcoming **`2027-01-01`** 90-day staleness boundary (`30` days remaining;
    becomes `STALE` on `2027-01-02`) without fabricating or upgrading any trial phase, enrollment,
    durability, or regulatory approval.
- **Unlinked pipeline transparency:** `docs/atlas.js` retains 4 unlinked hair pipeline rows and 5
  unlinked tooth pipeline rows (rendered as `Unverified · no linked source is attached to this
  record.`) plus 5 valid static HTTPS URLs across linked pipeline rows.

## Operations tasks (`capabilities: []`)

`anagen` declares `capabilities: []` and two synthetic `evidence_only` auditing tasks (`2` h/wk per
site across the 7 crewed research sites: `deep-space-ship`, `earth-subsurface`, `earth-underwater`,
`mars-subsurface`, `moon-subsurface`, `orbital-station`, `sky-island`; excluding uncrewed
`satellite-platform` and terrestrial field site `earth-surface-rural-florida`):

| Task ID | Skill | Safety class | Hours/wk | `source_ref` | Hallmarks |
|---|---|---|---:|---|---|
| `anagen:automated-trial-schema-and-atlas-provenance-check` | `data_review_evidence` | `S0_software_only` | `1` | `scripts/audit-catalog-freshness.mjs` | `altered_intercellular_communication`, `stem_cell_exhaustion` |
| `anagen:human-registry-and-reconstitution-curation-review` | `data_review_evidence` | `S3_crew_judgement_only` | `1` | `docs/registry-check-2026-10-08.md` | `altered_intercellular_communication`, `stem_cell_exhaustion` |

## Longevity evidence links (`literature_evidence_only`, `owner_review_status: "pending"`)

Mapped under the López-Otín et al. (2023) hallmarks framework (*Cell* 186(2):243-278,
`doi:10.1016/j.cell.2022.11.001`) strictly as descriptive literature/registry maps. Both links keep
`owner_review_status: "pending"` because `docs/registry-check-2026-10-08.md` and the `2026-11-12`
opened-source atlas stamps are agent-run checks awaiting personal review, unlinked pipeline rows
remain explicitly unverified, and `docs/data/vdphl01.json` approaches its `2027-01-01` staleness
boundary:

| Link ID | Hallmark | Approach | `evidence_level` | `evidence_depth` | `owner_review_status` | `source_ref` |
|---|---|---|---|---|---|---|
| `anagen:mini-organ-regeneration-stem-cell-exhaustion` | `stem_cell_exhaustion` | `cell_replacement` | `literature_evidence_only` | `E3_in_vivo_model` | `pending` | `docs/registry-check-2026-10-08.md` |
| `anagen:follicular-niche-signaling-intercellular-communication` | `altered_intercellular_communication` | `tissue_engineering` | `literature_evidence_only` | `E2_target_engagement` | `pending` | `docs/data/vdphl01.json` |

## Live dependencies (strict decoupling)

`anagen` depends **only** on two live `settlement-005` repositories:
- `habitat-resource-sandbox` — canonical `settlement-operations-scenario/3` contract, vendored
  validator, and crew performer capacity for `S3_crew_judgement_only` human review.
- `regen-workbench` — `medical-research` zone `S0_software_only` evidence-desk software-agent
  capacity and shared read-only literature desk context (link-only; no clinical claims imported).

Zero coupling or dependency on `geroscience-compound-atlas`, and zero dependencies on any retired
`settlement-004` repository.

## Boundaries and unresolved gates

- All weekly task hours are synthetic illustrative assumptions for portfolio operations modeling.
- No trial phase, enrollment, durability, or regulatory approval is invented or upgraded.
- `BG-001..015` remain UNRESOLVED, `sustainability` remains `not_assessed`,
  `physical_flight_ready` remains `false`, and `habitability_assessed` remains `false`.
- No clinical, dental, therapeutic, wet-lab protocol, habitation, life-support, or flight readiness
  is claimed.

## Verification

`examples/settlement-005/catalog-freshness-audit.json` is an archived v1 wave snapshot frozen at
`checkpoint/settlement-005-2026-12-02` (decoupled from subsequent live `docs/` edits). Live
`audit-catalog-freshness.mjs` exits `2` once any tracked review exceeds 90 days unless
`--as-of YYYY-MM-DD` is passed. Verify the current repository and preserved contribution artifact with:

```bash
node scripts/audit-catalog-freshness.mjs
node scripts/emit-settlement-005.mjs --check --scenario examples/settlement-005/scenario.json --out examples/settlement-005/operations-contribution.json
python3 -B scripts/settlement_005_contract.py validate-contribution examples/settlement-005/operations-contribution.json --scenario examples/settlement-005/scenario.json --repo-root .
npm test
npm run typecheck
npm run lint
```

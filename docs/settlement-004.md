# `settlement-004` Operations & Longevity Contribution (`anagen`)

Personal hobby and learning project, developed with substantial assistance from AI coding tools.
This note and the emitted `settlement-004` artifact are agent-run synthetic operations and
evidence-mapping records; owner review is pending.

**Not medical or dental advice and not a treatment stack.** The static GitHub Pages reader
(`docs/index.html`, `docs/atlas.js`, `docs/data/*`) and its core August 2026 atlas text remain
untouched, and `anagen` stays decoupled from `geroscience-compound-atlas` hypothesis cards.

## Artifact provenance

| Artifact | Role | Size (bytes) | SHA-256 |
|---|---|---:|---|
| `examples/settlement-004/scenario.json` | Vendored `settlement-operations-scenario/2` contract from `habitat-resource-sandbox` | 12094 | `a6294aebab8d506ac3039c3cfb3256060952581cf8ce54d9908264246b12846b` |
| `scripts/settlement_004_contract.py` | Vendored pure-stdlib `settlement-004` contract validator | 47100 | `79caca0e4e5c874382bf08ba822a8ce6b73cd934e2cd99ef1244705afa416a47` |
| `examples/settlement-004/operations-contribution.json` | Emitted `operations-contribution/2` record (`repo: "anagen"`, `zone_id: "medical-research"`) | 7811 | `feedf2f83e5928c289a38483073a642e2f0f7fae42bf0f50755a47dcf6128908` |

Generated deterministically by pure-ESM Node script `scripts/emit-settlement-004.mjs` with exact
Python-parity sorted-key canonical JSON (`indent=2`, trailing LF).

## Operations tasks (`capabilities: []`)

`anagen` declares `capabilities: []` and two synthetic `evidence_only` auditing tasks (`2` h/wk per
site across the 7 crewed research sites: `deep-space-ship`, `earth-subsurface`, `earth-underwater`,
`mars-subsurface`, `moon-subsurface`, `orbital-station`, `sky-island`; excluding uncrewed
`satellite-platform` and terrestrial field site `earth-surface-rural-florida`):

| Task ID | Skill | Safety class | Hours/wk | `source_ref` | Hallmarks |
|---|---|---|---:|---|---|
| `anagen:automated-trial-schema-and-atlas-provenance-check` | `data_review_evidence` | `S0_software_only` | `1` | `docs/data/trial-record.schema.json` | `altered_intercellular_communication`, `stem_cell_exhaustion` |
| `anagen:human-registry-and-reconstitution-curation-review` | `data_review_evidence` | `S3_crew_judgement_only` | `1` | `docs/registry-check-2026-10-08.md` | `altered_intercellular_communication`, `stem_cell_exhaustion` |

## Longevity evidence links (`literature_evidence_only`)

Mapped under the López-Otín et al. (2023) hallmarks framework (*Cell* 186(2):243-278,
`doi:10.1016/j.cell.2022.11.001`) strictly as descriptive literature/registry maps:

| Link ID | Hallmark | Approach | `evidence_level` | `evidence_depth` | `source_ref` |
|---|---|---|---|---|---|
| `anagen:mini-organ-regeneration-stem-cell-exhaustion` | `stem_cell_exhaustion` | `cell_replacement` | `literature_evidence_only` | `E3_in_vivo_model` | `docs/registry-check-2026-10-08.md` |
| `anagen:follicular-niche-signaling-intercellular-communication` | `altered_intercellular_communication` | `tissue_engineering` | `literature_evidence_only` | `E2_target_engagement` | `docs/data/vdphl01.json` |

## Boundaries and unresolved gates

- All weekly task hours are synthetic illustrative assumptions for portfolio operations modeling.
- No trial phase, enrollment, durability, or regulatory approval is invented or upgraded.
- `BG-001..015` remain UNRESOLVED, `sustainability` remains `not_assessed`,
  `physical_flight_ready` remains `false`, and `habitability_assessed` remains `false`.
- No clinical, dental, therapeutic, wet-lab protocol, habitation, life-support, or flight readiness
  is claimed.

## Verification

```bash
node scripts/emit-settlement-004.mjs --check --scenario examples/settlement-004/scenario.json --out examples/settlement-004/operations-contribution.json
python3 -B scripts/settlement_004_contract.py validate-contribution examples/settlement-004/operations-contribution.json --scenario examples/settlement-004/scenario.json --repo-root .
npm test
```

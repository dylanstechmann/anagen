# Registry check: VDPHL01 and clascoterone rows (2026-12-02)

Personal hobby and learning project, developed with substantial AI assistance. This note and its
companion JSON snapshot (`examples/settlement-006/registry-check-2026-12-02.json`, 9831 bytes,
SHA-256 `13a92dac5a70e0f3f933f98115671deee5a655accdad59e5d2a2b2958ed0d234`) were produced by an
AI coding assistant performing read-only `GET https://clinicaltrials.gov/api/v2/studies/<NCT_ID>`
checks on `2026-12-02` (UTC `2026-12-02T21:21:46Z`). A person has not reviewed them.

It compares what ClinicalTrials.gov API v2 shows on `2026-12-02` against the prior
`docs/registry-check-2026-10-08.md` baseline and what this repository stores. **No row in
`docs/index.html`, `docs/atlas.js`, or `docs/data/vdphl01.json` was changed.** Neither registry
entries nor sponsor press releases are peer-reviewed clinical evidence, and nothing here is
medical or dental advice or a treatment stack.

## Clascoterone (SCALP-1 and SCALP-2)

| Study | Registry ID | HTTP | Overall status | Phase | Enrollment | Primary completion | Study completion | Last update post | Results posted | Diff vs `2026-10-08` |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| SCALP-1 | [NCT05910450](https://clinicaltrials.gov/study/NCT05910450) | 200 | `COMPLETED` | Phase 3 | `703` (`ACTUAL`) | `2026-01-26` (`ACTUAL`) | `2026-01-26` (`ACTUAL`) | `2026-06-08` (`ACTUAL`) | `false` | Unchanged |
| SCALP-2 | [NCT05914805](https://clinicaltrials.gov/study/NCT05914805) | 200 | `COMPLETED` | Phase 3 | `762` (`ACTUAL`) | `2025-07-16` (`ACTUAL`) | `2025-07-16` (`ACTUAL`) | `2025-12-22` (`ACTUAL`) | `false` | Unchanged |

- Combined enrollment remains `703 + 762 = 1,465` actual participants, matching the stored
  `"1,465 men"` figure. Neither trial has posted registry results (`hasResults: false`).
- Response SHA-256 digests (`2026-12-02T21:21:46Z–21:21:47Z`):
  - `NCT05910450`: `20944` bytes, `2104a786f08a565e47ded56ca9955892b1577a95e26d758ab912cf54cd761b1a`
  - `NCT05914805`: `21624` bytes, `ced8344038400137511962be4ef8eccc79f04f7945a091efbd60f98fe898c8d0`

## VDPHL01 (`docs/data/vdphl01.json`, review date `2026-10-03`, untouched)

| Study | Registry ID | HTTP | Overall status | Phase | Enrollment | Primary completion | Study completion | Last update post | Results posted | Diff vs `2026-10-08` |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 302 | [NCT06724614](https://clinicaltrials.gov/study/NCT06724614) | 200 | `ACTIVE_NOT_RECRUITING` | Phase 2 / Phase 3 | `480` (`ESTIMATED`) | `2026-02` (`ESTIMATED`) | `2026-09` (`ESTIMATED`) | `2025-11-06` (`ACTUAL`) | `false` | Unchanged |
| 304 | [NCT06972264](https://clinicaltrials.gov/study/NCT06972264) | 200 | `ACTIVE_NOT_RECRUITING` | Phase 3 | `480` (`ESTIMATED`) | `2026-12` (`ESTIMATED`) | `2027-07` (`ESTIMATED`) | `2026-02-12` (`ACTUAL`) | `false` | Unchanged |

- Response SHA-256 digests (`2026-12-02T21:21:47Z`):
  - `NCT06724614`: `14463` bytes, `aa2c1418fc76f5789eb7481ff6a8936319417834ca51f0dc235029a8ac45224d`
  - `NCT06972264`: `14250` bytes, `d3a65903ff9c03a3493a1e2c7c8cf49f1c90323dea81c14c7aa797f3119ff0a1`
- Side-by-side observations (unchanged from `2026-10-08`):
  - Study 302 (`NCT06724614`): `docs/data/vdphl01.json` stores `519` sponsor-reported participants
    (`171 + 175 + 173`) and `sourceStatus: "sponsor-reported topline; no peer-reviewed report is
    linked in this record"`. ClinicalTrials.gov still shows `480` (`ESTIMATED`), `hasResults:
    false`, and `lastUpdatePostDateStruct: 2025-11-06`, even though the registry's own estimated
    completion (`2026-09`) has now passed.
  - Study 304 (`NCT06972264`): `docs/data/vdphl01.json` lists Study 304 as `planned` with
    confirmatory topline anticipated in `2H26`; ClinicalTrials.gov remains `ACTIVE_NOT_RECRUITING`
    (`480` `ESTIMATED`, `lastUpdatePostDateStruct: 2026-02-12`, `hasResults: false`), with
    estimated primary completion in `2026-12` and estimated study completion in `2027-07`.
  - No sponsor press-release URLs were opened or altered during this read-only API v2 snapshot.

## `docs/data/vdphl01.json` 90-day staleness countdown

| Field | Value |
| --- | --- |
| Record | `docs/data/vdphl01.json` (`4234` bytes, SHA-256 `db30b06c1aa7af4251974de2c77db6feac702519f855b815fbe4f970dd1f1583`) |
| Recorded `review.date` | `2026-10-03` |
| Snapshot `as_of_date` | `2026-12-02` |
| Review age (`days_old`) | `60` days (`FRESH` against `90`-day `maxAgeDays`) |
| Exact countdown (`days_until_staleness_boundary`) | **`30` days** |
| 90-day staleness boundary (`staleness_boundary_date`) | **`2027-01-01`** (`upcoming_staleness_warning: true`) |
| First `STALE` date (`first_stale_date`) | `2027-01-02` |

## What would settle it

A human reviewer inspecting the primary sponsor releases and any subsequent ClinicalTrials.gov
updates or peer-reviewed publications before `2027-01-01`, and recording an explicit owner
adjudication decision outside the agent-generated `examples/settlement-006/owner-s3-worksheet.json`
packet. Until then, all static Pages rows keep their untouched `"August 2026"` labels and
`owner_review_status: "pending"`.

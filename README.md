# ANAGEN

A research atlas of two mini-organs: the hair follicle and the tooth.

This is a personal hobby and learning project, developed with substantial assistance from AI coding tools.

Hair loss is usually miniaturization, not erasure. A lost tooth is six tissues, not a white gap. This site's core map dates to August 2026; updated trial records show individual review dates and sources. It maps approved approaches, trials, and where reconstitution (a germ, not a cream or a screw) actually sits.

Not medical or dental advice.

## Use it (phone, tablet, desktop)

**Live:** [https://dylanstechmann.github.io/anagen/](https://dylanstechmann.github.io/anagen/)

Direct atlas page: [https://dylanstechmann.github.io/anagen/docs/](https://dylanstechmann.github.io/anagen/docs/)

Open that link in Safari or Chrome. On a phone: Share → Add to Home Screen.

The Pages site is a static reader of the atlas (hair + tooth). No account. No API key.

### Atlas Static Reader Enhancements

- **Dark & Light Mode Theming**: Full dark and light theme palette with an in-header toggle button (`#theme-toggle`) and `localStorage` persistence, honoring system `prefers-color-scheme`.
- **Mobile Responsiveness**: Fluid typography scaling (`clamp()`), touch-friendly horizontal tab scrolling (`scroll-snap-type: x mandatory`), and adaptive single/dual-column layouts across small screens.
- **Side-by-Side Trial Comparison**: Interactive trial evaluation panel (`Compare` tab) for both hair and tooth programs:
  - Compares candidates across biological targets, mechanisms of action, clinical trial phases, human evidence, and honest biological limitations.
  - One-click quick comparison presets (e.g. *Clascoterone vs PP405*, *Rescue vs Multiply*, *TRG035 vs Bioengineered Germ*, *PDL Sheets vs REGROTH*).
  - VDPHL01 uses a shared structured record with linked primary sources, registries, and its October 3, 2026 review date. Other entries remain visibly unverified until their source support is individually reviewed and linked.
- **Bald scalps lens**: disease-stratified verdict for the completely bald scalp — approved JAK-inhibitor data for alopecia totalis/universalis, Norwood VI–VII stem-cell and dropout biology, transplant donor arithmetic, scarring limits, and the neogenesis frontier — every row stamped with sources reviewed 2026-11-12.
- **Regenerate tab**: the frontier between moving hair and regrowing it — a five-term parity checklist (throughput × take × patterning × maturation × cycling) applied across printed follicle-bearing skin, microfluidic hair germs, human-cell organoids and spheroids, cell therapies, wound neogenesis, and rejuvenation biology — every row stamped with sources reviewed 2026-11-12.

The full TanStack Start app still runs locally:

```bash
npm install
npm run dev
```

Open [http://localhost:8080](http://localhost:8080).

### Verification

```bash
npm test
npm run typecheck
node scripts/source-staleness.mjs
```

The source review-age check covers structured records in `docs/data/`. Invalid,
future, or impossible dates and incomplete source/milestone metadata report
`UNVERIFIED`; reviews older than 90 days report `STALE`. It checks local metadata
and does not certify external source availability or claim support. The legacy
atlas entries do not yet have complete structured records.

### Portfolio `settlement-004` contribution (synthetic operations & evidence map)

An AI-assisted synthetic `operations-contribution/2` record for the cross-repository
`settlement-004` operations and longevity wave (`zone_id: medical-research`, `capabilities: []`,
`literature_evidence_only` links) lives in
`examples/settlement-004/operations-contribution.json`, emitted deterministically by
`scripts/emit-settlement-004.mjs`, validated by vendored `scripts/settlement_004_contract.py`, and
documented in [docs/settlement-004.md](docs/settlement-004.md). It leaves the static atlas reader
and trial rows untouched and makes no clinical, dental, or therapeutic readiness claim.

### Related CRISPR & base-editing reference (link-only)

For general CRISPR, DNA base-editing, epigenetic (`CRISPRi`/`CRISPRa`), and RNA-editing trade-offs relevant to androgenetic alopecia (`AR`, `SRD5A2`, Wnt inhibitors `DKK1`/`SFRP1`) and ex vivo engineered dermal papilla / follicle germs, see the sibling [`base-editing-hub` balding & hair-follicles guide](https://github.com/dylanstechmann/base-editing-hub/blob/main/applications/balding-and-hair-follicles.md). Link-only reference; adds no atlas rows or clinical claims.

## GitHub Pages

Enabled from branch `main`. Root `index.html` forwards to `docs/`, which is the phone-friendly atlas.

Do not commit API keys.

## License

Personal research project. Cite the papers, not this site, if you write about the biology.

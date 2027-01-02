# Tooth development and iPSC ameloblast markers in GSE184749

Analyzed on 2027-01-02 by an AI agent for Anagen, a personal learning project. The project owner has yet to review the analysis. **Agent-run public-dataset reanalysis; not clinical proof.** Thanks to Alghadeer, Ruohola-Baker, and colleagues for depositing the single-cell and bulk RNA-seq count matrices and annotations. [GEO dataset GSE184749](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE184749) · [Alghadeer et al., Dev Cell 2023 (PMC10629594)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10629594/) · [Patni et al., Int J Oral Sci 2026 (PMC12950815)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12950815/) · [iPSC tooth organoid record](../../programs/ipsc-tooth-organoid.json)

## What the deposited matrices show

This check tracks a fixed 17-gene panel across three deposited `GSE184749` matrices downloaded on 2027-01-02: **8,232** fetal dental epithelial cells (13 annotated clusters, 9–22 gestational weeks), **17,510** fetal dental mesenchymal cells (5 annotated clusters, 9–22 gestational weeks), and **Day 0 versus Day 16** bulk RNA-seq from human iPSC-derived ameloblast differentiation (`n = 2` replicates per condition).

- **Day 16 iPSC differentiation induces early ameloblast and odontogenic signaling markers, not the full secretory enamel program.** Between Day 0 and Day 16 bulk RNA-seq, `AMBN` rises from 0.00 to 164.52 CPM (`log₂FC = +8.37`), alongside `WNT10A` (`+6.84`), `MSX1` (`+5.90`), `BMP4` (`+5.38`), `SOSTDC1` (`+4.75`), `AXIN2` (`+4.03`), `SHH` (`+3.43`), and `PITX2` (`+2.80`), while pluripotency/progenitor `SOX2` drops (`211.21` to `20.10` CPM, `log₂FC = −3.36`). By contrast, secretory enamel matrix and protease transcripts that are prominent in fetal `AM` (early ameloblasts, `n = 85`) and `SAM` (secretory ameloblasts, `n = 177`)—`AMELX` (83.5% / 78.0% detected), `ENAM` (50.6% / 74.0%), and `MMP20` (30.6% / 79.1%)—remain at or near zero in Day 16 2D bulk culture (`0.00`, `0.05`, and `0.30` CPM).
- **Late enamel-maturation markers are absent across both Day 16 culture and 9–22 gw fetal teeth.** `KLK4` and `ODAM` are detected in `0.0%` of fetal `AM` and `SAM` cells (`≤0.35%` in any cluster) and at `0.00–0.17` CPM in bulk RNA-seq, consistent with enamel maturation occurring later than both the sampled fetal window and Day 16 in vitro differentiation.
- **`SOSTDC1` (USAG-1, the target of the TRG035 antibody program) peaks in early/progenitor compartments.** In fetal epithelium, `SOSTDC1` is highest in dental epithelium (`DE`, 23.3%, mean `log₂(CP10K+1) = 0.79`) and outer enamel epithelium (`OEE`, 13.3%, `0.47`), falling to `0.6%` in pre-ameloblasts (`PA`) and `0.0%` in `SAM`. In fetal mesenchyme, it peaks in pre-odontoblasts (`POB`, 10.9%, `0.52`) and dental ectomesenchyme (`DEM`, 4.3%, `0.21`). Fetal expression describes developmental RNA abundance in 9–22 gw tooth germs; it does not establish postnatal human third-dentition reactivation or clinical outcomes for [TRG035](../../data/trg035.json).
- **Odontoblast and cross-lineage signals.** `DSPP` peaks in fetal odontoblasts (`OB`, `n = 681`, 34.4%, mean `log₂(CP10K+1) = 2.05`) and is also detected in `25.9%` of fetal `AM` (`1.42`); conversely, `AMBN` (23.4%) and `MMP20` (25.8%) appear in fetal `OB`. In pooled sci-RNA-seq, cross-compartment detection can reflect transient epithelial–mesenchymal interface expression, ambient RNA, or doublets.

![Dot plot of 17 pre-specified tooth markers across fetal epithelium and mesenchyme compartments alongside Day 16 vs. Day 0 iPSC bulk RNA-seq log2 fold changes.](tooth-markers.svg)

| Gene | Group | Fetal epithelium peak (det% · log₂CP10K) | Fetal mesenchyme peak (det% · log₂CP10K) | iPSC bulk Day 0 → Day 16 CPM (log₂FC) |
| --- | --- | --- | --- | ---: |
| AMELX | Ameloblast / enamel | AM (83.5% · 7.69) | OB (6.3% · 0.34) | 0.10 → 0.00 (−0.27) |
| AMBN | Ameloblast / enamel | SAM (88.1% · 6.76) | OB (23.4% · 1.21) | 0.00 → 164.52 (+8.37) |
| ENAM | Ameloblast / enamel | SAM (74.0% · 4.98) | OB (1.2% · 0.06) | 0.00 → 0.05 (+0.14) |
| MMP20 | Ameloblast / enamel | SAM (79.1% · 5.14) | OB (25.8% · 1.46) | 0.00 → 0.30 (+0.67) |
| KLK4 | Ameloblast / enamel | DE (0.2% · 0.01) | SOBP (0.04% · 0.00) | 0.16 → 0.17 (+0.02) |
| ODAM | Ameloblast / enamel | OE (0.4% · 0.01) | POB (0.02% · 0.00) | 0.00 → 0.00 (+0.00) |
| PITX2 | Epithelium TF | DE (40.8% · 1.44) | POB (3.5% · 0.16) | 0.67 → 7.61 (+2.80) |
| SOX2 | Epithelium TF | OE (7.4% · 0.17) | POB (0.6% · 0.03) | 211.21 → 20.10 (−3.36) |
| DSPP | Odontoblast / mesenchyme | AM (25.9% · 1.42) | OB (34.4% · 2.05) | 0.33 → 0.00 (−0.74) |
| DMP1 | Odontoblast / mesenchyme | AM (9.4% · 0.38) | OB (0.4% · 0.02) | 0.41 → 0.05 (−0.73) |
| MSX1 | Odontoblast / mesenchyme | SIO (19.8% · 0.69) | SOB (18.5% · 0.87) | 0.17 → 39.77 (+5.90) |
| PAX9 | Odontoblast / mesenchyme | SIO (7.0% · 0.21) | DEM (5.7% · 0.27) | 0.23 → 0.25 (+0.05) |
| SOSTDC1 | TRG035 / signaling | DE (23.3% · 0.79) | POB (10.9% · 0.52) | 0.03 → 13.76 (+4.75) |
| BMP4 | TRG035 / signaling | CL (10.3% · 0.19) | SOB (3.6% · 0.16) | 2.20 → 111.98 (+5.38) |
| SHH | TRG035 / signaling | CL (43.9% · 1.45) | OB (1.3% · 0.06) | 0.03 → 5.22 (+3.43) |
| WNT10A | TRG035 / signaling | AM (4.7% · 0.18) | OB (1.3% · 0.06) | 0.00 → 56.91 (+6.84) |
| AXIN2 | TRG035 / signaling | CL (5.6% · 0.14) | POB (0.9% · 0.04) | 15.66 → 263.19 (+4.03) |

## Methods and limitations

- **Pre-specified panel and exact Ensembl mapping.** All 17 genes were chosen ahead of calculation to span enamel matrix/proteases (`AMELX`, `AMBN`, `ENAM`, `MMP20`, `KLK4`, `ODAM`), epithelial tooth-initiation transcription factors (`PITX2`, `SOX2`), odontoblast/mesenchyme markers (`DSPP`, `DMP1`, `MSX1`, `PAX9`), and the USAG-1/BMP/SHH/Wnt axis (`SOSTDC1`, `BMP4`, `SHH`, `WNT10A`, `AXIN2`). Each gene maps uniquely to one GRCh38 Ensembl ID across all three deposited matrices.
- **Normalization.** Both single-cell matrices (`42,174` genes each) are normalized identically per cell to counts per 10,000 UMIs (`CP10K`), reporting `% cells with count > 0` and mean `log₂(CP10K + 1)` across deposited cluster labels (`OE`, `DE`, `OEE`, `CL`, `EK`, `SRO`, `SRI`, `SIO`, `SII`, `IEE`, `PA`, `AM`, `SAM` in epithelium; `DEM`, `SOBP`, `SOB`, `POB`, `OB` in mesenchyme; `09_11w` and `9_11w` harmonized to `9_11w`). Bulk RNA-seq libraries (`Day0` rep 1/2: 15.68M and 7.07M reads; `Day16` rep 1/2: 9.81M and 7.76M reads) are normalized to counts per million (`CPM`) across `60,663` intact feature rows with `log₂((mean Day 16 CPM + 0.5) / (mean Day 0 CPM + 0.5))`.
- **Deposited-file note.** In `GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz`, one non-panel gene (`ENSG00000145362`, *ANK2*) wraps across lines 15468–15470 at 32,759 characters in the deposited file. Those three malformed lines are transparently excluded (`<0.012%` of total library reads); any other malformed row fails the script.
- **Scope and caveats.** Sci-RNA-seq captures sparse nuclear RNA (median `303` UMIs/cell in epithelium, `294` UMIs/cell in mesenchyme), so zero counts combine technical dropout with biological absence. Samples pool multiple fetuses per age group without donor IDs, and `AM`/`SAM` cells come almost entirely from 17–22 gw (`260/262` cells). Mesenchymal label `SOBP` is retained verbatim from the deposited annotation table. The bulk comparison uses `n = 2` replicates per time point from one WTC-11 hiPSC line and reports descriptive fold changes without inferential p-values. Later 3D organoid maturation and mouse kidney-capsule graft experiments (Alghadeer et al. 2023; Patni et al. 2026) are outside the Day 16 2D bulk comparison.

## Input SHA-256 receipts

Downloaded on `2027-01-02` from [NCBI GEO FTP (`GSE184749/suppl/`)](https://ftp.ncbi.nlm.nih.gov/geo/series/GSE184nnn/GSE184749/suppl/):

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `GSE184749_dental_epithelium_cell_annotations.csv.gz` | 99,342 | `84a667f90a0402dd9d64adb81c3ec284bbab888e89bc0cc8e80a62a51faba16e` |
| `GSE184749_dental_epithelium_gene_annotations.csv.gz` | 668,452 | `b9106ddb1b4e54d5bf0f82d8121a0bcdbb4a6f95be8ec6ef96388521e039fa90` |
| `GSE184749_dental_epithelium_counts.mtx.gz` | 9,374,232 | `4ffb82d7d47345fd25e6b9deba43be2295367d5186ad03b8fc49efb78b3bdc24` |
| `GSE184749_dental_mesenchyme_cell_annotations.csv.gz` | 92,115 | `fadbe4fc10fc2af6098a1ec2d510214a06e61b96a67ea3f16e0577d579887757` |
| `GSE184749_dental_mesenchyme_gene_annotations.csv.gz` | 800,455 | `4a3ffca37ac27cb1cfd7209558dda9233402523c885cbd47ab0ed1599e0e6108` |
| `GSE184749_dental_mesenchyme_counts.mtx.gz` | 18,256,085 | `8c9adf07abef747769eb6c1874ac8843064c45fbf5f8f197a30420d770d63ee4` |
| `GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz` | 5,276,929 | `10d5cbdcbb09011358731f475bcbe16066bebabd9d617c9771197bdfa0d95c6d` |

## Rerun the analysis

The [Python script](../../../scripts/gse184749_tooth_markers.py) uses only the Python standard library (ran on Python 3.14.4; requires Python 3.11+). Raw downloads go to `/tmp` and are never stored in this repository. Derived outputs are stored in [tooth-markers.json](tooth-markers.json) and [tooth-markers.svg](tooth-markers.svg).

```bash
mkdir -p /tmp/anagen-gse184749
BASE="https://ftp.ncbi.nlm.nih.gov/geo/series/GSE184nnn/GSE184749/suppl"
for f in \
  GSE184749_dental_epithelium_cell_annotations.csv.gz \
  GSE184749_dental_epithelium_gene_annotations.csv.gz \
  GSE184749_dental_epithelium_counts.mtx.gz \
  GSE184749_dental_mesenchyme_cell_annotations.csv.gz \
  GSE184749_dental_mesenchyme_gene_annotations.csv.gz \
  GSE184749_dental_mesenchyme_counts.mtx.gz \
  GSE184749_Day0_vs_Day16_Diff_bulk_RNAseq_featurecount_result.txt.gz; do
  curl -fL "$BASE/$f" -o "/tmp/anagen-gse184749/$f"
done
python3 scripts/gse184749_tooth_markers.py --data-dir /tmp/anagen-gse184749 --out-dir /tmp/anagen-gse184749-out
diff -u docs/analyses/gse184749/tooth-markers.json /tmp/anagen-gse184749-out/tooth-markers.json
diff -u docs/analyses/gse184749/tooth-markers.svg /tmp/anagen-gse184749-out/tooth-markers.svg
```

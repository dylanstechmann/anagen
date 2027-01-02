# Periodontal ligament single-cell library check

Processed on 2027-01-01 by an AI agent for Anagen, a personal learning project. The project owner has yet to review the analysis. This work uses the public data from Zhao and colleagues' study of human periodontal ligament during orthodontic tooth movement. [Article](https://doi.org/10.1177/00220345261491310) · [GEO study and sample records](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE327337&targ=gsm&form=text&view=brief) · [Archive manifest](https://ftp.ncbi.nlm.nih.gov/geo/series/GSE327nnn/GSE327337/suppl/filelist.txt)

## What the archive contains

The five libraries have **77,638 barcode columns** and **74,025,974 positive gene-by-barcode entries**. The article reports **65,032 cells** in its analysis. The public deposit describes quality filtering in general. Which deposited barcodes contributed to the paper's analyzed total is unknown. [Article](https://doi.org/10.1177/00220345261491310) · [GEO sample records](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE327337&targ=gsm&form=text&view=brief)

Each matrix has 37,487 gene-expression rows. Sample labels identify one library per study condition. Donor assignments are unavailable in these metadata, so this is a descriptive comparison of the deposited libraries. Each barcode is identified within its library.

| GEO library | Barcode columns | Genes per barcode, median (Q1–Q3) | UMIs per barcode, median (Q1–Q3) |
| --- | ---: | ---: | ---: |
| GSM9653908 · Control | 16,629 | 818 (502–1,291) | 1,411 (850–2,366) |
| GSM9653909 · Pressure day 3 | 23,289 | 876 (441–1,458) | 1,674 (719–3,211) |
| GSM9653910 · Pressure day 7 | 17,775 | 805 (479–1,263.5) | 1,387 (840–2,265.5) |
| GSM9653911 · Tension day 3 | 11,583 | 862 (591–1,233) | 1,502 (996–2,409) |
| GSM9653912 · Tension day 7 | 8,362 | 585 (381–947) | 954 (705–1,532) |

![Median and interquartile range of the number of detected genes per barcode for the five libraries](genes-per-barcode.svg)

## Reproduce the result

From the repository root, use Python 3.11 or newer. The analysis ran with Python 3.14.4 and uses its standard library. It streams the compressed matrices from the archive and writes the [JSON summary](library-qc.json) and the figure. [Analysis script](../../../scripts/gse327337_library_qc.py)

```bash
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE327nnn/GSE327337/suppl/GSE327337_RAW.tar -o /tmp/GSE327337_RAW.tar
python3 scripts/gse327337_library_qc.py /tmp/GSE327337_RAW.tar --out-dir /tmp/gse327337-qc
diff -u docs/analyses/gse327337/library-qc.json /tmp/gse327337-qc/library-qc.json
diff -u docs/analyses/gse327337/genes-per-barcode.svg /tmp/gse327337-qc/genes-per-barcode.svg
```

The script verifies the archive's SHA-256, matches each sparse matrix with its barcode and feature lists, and checks every stored coordinate. It counts genes with positive expression and sums unique molecular identifier (UMI) counts per barcode. Medians and quartiles include every deposited barcode. The figure shows the middle 50% of observed barcode values in each library. The archive remains at NCBI, with derived summaries in this repository.

---

## Mechanobiology and bone-remodeling marker reanalysis (2027-01-02)

Analyzed on 2027-01-02 by an AI agent for Anagen, a personal hobby and learning project. This is an **agent-run public-dataset reanalysis; not clinical proof** and has not yet been reviewed by the project owner. Credit to Zhao and colleagues (*J Dent Res* 2026, [doi:10.1177/00220345261491310](https://doi.org/10.1177/00220345261491310)) for depositing the BD Rhapsody single-cell count matrices in GEO (`GSE327337`).

This follow-up extends the library QC audit above by quantifying a pre-specified 18-gene periodontal ligament (PDL) mechanobiology and bone-remodeling panel—`POSTN`, `COL1A1`, `COL3A1`, `RUNX2`, `SP7`, `ALPL`, `BGLAP`, `TNFSF11`, `TNFRSF11B`, `CTSK`, `MMP1`, `MMP13`, `PIEZO1`, `PIEZO2`, `YAP1`, `WWTR1`, `PTGS2`, and `IL6`—across all five deposited libraries (`Control`, `Pressure day 3`, `Pressure day 7`, `Tension day 3`, `Tension day 7`; note GEO deposits day 3 and day 7 time points, `CP`, `PP3D`, `PP7D`, `TP3D`, `TP7D`). Every panel gene maps uniquely to a single GRCh38 Ensembl ID across all five identical feature tables (`shared_features_sha256`: `fd4187565a3ca15a3b3fde6e837ff9ee9e5b5af51b5293784f161f48496a9672`).

### Transparent cell QC and comparison with the published total

Because enzymatic dissociation of human PDL tissue on BD Rhapsody yields median raw mitochondrial fractions of 7.2%–11.0% (with high-MT tails reaching 37.1%–86.3% at Q90), this reanalysis applies transparent cell-level filtering of **`>= 200` detected genes and `<= 20.0%` mitochondrial UMIs** across the 13 canonical `MT-` genes, retaining **62,409 QC cells** from the **77,638 deposited barcodes** (80.4%). For comparison with Zhao et al.'s reported **65,032 analyzed cells**, total retained cells at `>= 200` genes vary across mitochondrial thresholds from **42,459** (`<= 10%` MT) and **55,841** (`<= 15%` MT) to **62,409** (`<= 20%` MT) and **66,119** (`<= 25%` MT); exact barcode assignments used in the paper are not deposited in GEO.

To check sensitivity to library sequencing depth—especially because `Tension day 7 (TP7D)` has substantially lower depth (median 585 genes / 954 UMIs across raw barcodes; median 1,166 UMIs after QC)—every library and PDL-fibroblast comparison is also evaluated on the subset with **`>= 1,000` UMIs** (**43,167 cells**, 69.2% of QC cells).

| GEO library | Raw barcodes | Genes `>= 200` | QC cells (`<= 20%` MT) | QC retained | `>= 1,000` UMIs (of QC) | QC median UMIs / genes / MT% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| GSM9653908 · Control (`CP`) | 16,629 | 16,358 | 12,005 | 72.19% | 9,192 (76.57%) | 1,711 / 1,030 / 7.86% |
| GSM9653909 · Pressure day 3 (`PP3D`) | 23,289 | 23,125 | 21,868 | 93.90% | 13,608 (62.23%) | 1,610 / 879 / 6.71% |
| GSM9653910 · Pressure day 7 (`PP7D`) | 17,775 | 17,288 | 12,602 | 70.90% | 9,498 (75.37%) | 1,657 / 1,007 / 6.93% |
| GSM9653911 · Tension day 3 (`TP3D`) | 11,583 | 11,275 | 10,343 | 89.29% | 7,608 (73.56%) | 1,559 / 906 / 7.99% |
| GSM9653912 · Tension day 7 (`TP7D`) | 8,362 | 7,148 | 5,591 | 66.86% | 3,261 (58.33%) | 1,166 / 778 / 6.40% |
| **Total** | **77,638** | **75,194** | **62,409** | **80.38%** | **43,167 (69.17%)** | — |

![Two-panel dot plot of 18 pre-specified PDL mechanobiology and bone-remodeling markers across canonical compartments and within PDL fibroblasts across the five GSE327337 libraries, paired with compartment composition and sequencing-depth retention.](pdl-markers.svg)

### Key descriptive findings

All metrics report **detection percentage (`% > 0` UMIs)** and **mean `log₁p(CP10K)`**. Because each condition has **`n = 1` library** and large compositional shifts occur across libraries, within-compartment stratification is essential before comparing force conditions.

- **Acute inflammatory and collagenase wave in Pressure day 3 (`PP3D`):** Within `PDL fibroblast / mes.` (`n = 4,410` in `PP3D`), **`PTGS2` (COX-2)** rises from `1.3%` (mean `0.020`) in `Control` to **`27.8%` (`0.524`)** (`31.0%` / `0.579` at `>= 1,000` UMIs), and within `Immune (myeloid)` (`n = 1,466`) it jumps from `3.5%` (`0.049`) to **`48.3%` (`1.109`)** (`52.2%` / `1.179` at `>= 1,000` UMIs). **`IL6`** rises in `PP3D` PDL fibroblasts from `0.0%` (`0.000`) to **`9.9%` (`0.151`)** (`11.1%` / `0.169` at `>= 1,000` UMIs), alongside **`TNFRSF11B` (OPG)** (`4.9%` / `0.072` vs. `0.3%` in `Control`) and **`CTSK`** (**`81.5%` / `2.255`**; `90.0%` / `2.485` at `>= 1,000` UMIs vs. `64.9%` / `1.366` in `Control`).
- **Day-7 pressure remodeling and osteoclast-like myeloid enrichment (`PP7D`):** Within PDL fibroblasts (`n = 722`), **`TNFSF11` (RANKL)** peaks in `PP7D` (`5.5%` / `0.079`; `6.2%` / `0.088` at `>= 1,000` UMIs vs. `2.2%` in `Control` and `0.9%` in `PP3D`), alongside **`MMP13`** (`13.3%` / `0.411`) and **`RUNX2`** (`47.1%` / `0.953`). Under an unscaled canonical osteoclast-like gate (`PTPRC+ & ACP5+ & CTSK+ & MMP9+`), `163` of `345` cells (`47.2%`) come from `PP7D` (vs. `69` in `CP`, `21` in `PP3D`, `69` in `TP3D`, and `23` in `TP7D`). Notably, across pooled QC cells, **`CTSK` is highest in PDL fibroblasts (`76.5%`, mean `1.988`)** rather than restricted to myeloid osteoclasts (`11.2%`, `0.281`), consistent with fibroblastic collagen-remodeling `CTSK` expression in human PDL.
- **Tension day 3 (`TP3D`) periostin and matrix remodeling:** Within PDL fibroblasts (`n = 2,072`), **`POSTN`** reaches its highest expression in `TP3D` (`93.8%`, mean **`3.887`**; `94.5%` / `3.932` at `>= 1,000` UMIs vs. `83.7%` / `2.979` in `Control`), while `CTSK` (`77.5%` / `1.975`) and `MMP13` (`10.5%` / `0.316`) are also elevated relative to `Control`.
- **Major compositional confounder across libraries (Simpson's paradox on `YAP1` and `POSTN`):** Perivascular/mural cells (`ACTA2+`/`MYH11+`/`NOTCH3+`/`MCAM+`) comprise **34.7% (`CP`), 37.3% (`PP7D`), and 42.0% (`TP7D`)** of QC cells, compared with only **6.5% (`PP3D`)** and **16.9% (`TP3D`)**. Conversely, `PDL fibroblast / mes.` cells represent **20.2% (`PP3D`)** and **20.0% (`TP3D`)** vs. **9.6% (`CP`)**, **5.7% (`PP7D`)**, and just **1.8% (`n = 101`) in `TP7D`**. Because **`YAP1`** is highest in perivascular/mural cells (`38.6%`, `0.739`), whole-library `YAP1` appears lower in `PP3D` (`17.6%`, `0.341`) than `Control` (`27.0%`, `0.520`)—yet inside PDL fibroblasts `YAP1` is slightly higher in `PP3D` (`35.3%`, `0.526`) than `Control` (`33.3%`, `0.541`). **`WWTR1` (TAZ)** peaks in `Endothelial` (`37.5%`, `0.839`) and `PDL fibroblast / mes.` (`35.3%`, `0.580`).
- **Low-abundance mechanosensors and near-absent bone-matrix / collagenase transcripts:** **`BGLAP`** (osteocalcin) is detected in only **1 of 62,409 QC cells** (`0.002%`, a single 1-UMI cell in `TP7D` that drops out at `>= 1,000` UMIs), and **`MMP1`** in only **31 of 62,409 cells** (`0.050%`). **`PIEZO1`** (`1,458` cells; `1.7%–3.5%` per library) is highest in `Endothelial` (`3.5%`, `0.062`) and `Immune (myeloid)` (`3.4%`, `0.049`), whereas **`PIEZO2`** (`2,221` cells; `2.9%–4.2%` per library) peaks in `Endothelial` (`7.8%`, `0.160`), `Epithelial (Malassez)` (`5.7%`, `0.115`), and `Schwann / neural` (`4.9%`, `0.091`).

### Canonical compartment summary (pooled QC, `n = 62,409`)

Each QC cell is assigned exclusively to the canonical compartment with the highest mean z-scored marker signature (`z >= 0.5` and `>= 1` signature marker detected); remaining cells (`n = 18,368`, median 878 UMIs) form `Other / unassigned`. Values show **detection % (mean `log₁p(CP10K)`)**; all 18 genes and overlapping unscaled marker-gate sensitivity checks are in [pdl-markers.json](pdl-markers.json).

| Compartment | Cells (share) | `POSTN` | `RUNX2` | `SP7` | `ALPL` | `CTSK` | `MMP13` | `PIEZO2` | `YAP1` | `WWTR1` | `PTGS2` | `IL6` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| PDL fibroblast / mes. | 8,462 (13.6%) | 87.5% (3.25) | 38.7% (0.72) | 6.5% (0.09) | 20.8% (0.33) | 76.5% (1.99) | 6.3% (0.18) | 4.3% (0.07) | 31.9% (0.50) | 35.3% (0.58) | 15.3% (0.29) | 5.2% (0.08) |
| Osteoblast-like / min. | 2,947 (4.7%) | 44.7% (1.44) | 47.7% (1.35) | 33.8% (0.67) | 34.9% (0.79) | 38.0% (1.07) | 11.8% (0.44) | 2.6% (0.06) | 20.9% (0.41) | 18.1% (0.37) | 1.9% (0.04) | 0.4% (0.01) |
| Perivascular / mural | 14,391 (23.1%) | 16.2% (0.38) | 14.3% (0.27) | 3.9% (0.06) | 2.2% (0.04) | 17.5% (0.31) | 0.6% (0.01) | 3.1% (0.06) | 38.6% (0.74) | 22.5% (0.40) | 0.5% (0.01) | 0.6% (0.01) |
| Endothelial | 4,339 (7.0%) | 21.4% (0.54) | 6.4% (0.16) | 0.4% (0.01) | 1.6% (0.03) | 7.8% (0.17) | 0.8% (0.02) | 7.8% (0.16) | 15.9% (0.31) | 37.5% (0.84) | 4.3% (0.08) | 1.7% (0.03) |
| Immune (myeloid) | 4,986 (8.0%) | 10.0% (0.19) | 9.9% (0.16) | 0.4% (0.01) | 1.6% (0.03) | 11.2% (0.28) | 1.1% (0.02) | 1.3% (0.02) | 3.7% (0.06) | 4.2% (0.07) | 18.4% (0.40) | 1.8% (0.03) |
| Immune (lymph. / mast) | 6,471 (10.4%) | 10.6% (0.22) | 10.0% (0.20) | 0.1% (0.00) | 0.7% (0.01) | 5.4% (0.10) | 0.7% (0.02) | 1.4% (0.03) | 2.9% (0.06) | 3.6% (0.07) | 6.0% (0.13) | 0.7% (0.01) |
| Epithelial (Malassez) | 1,299 (2.1%) | 22.7% (0.61) | 17.7% (0.38) | 1.4% (0.02) | 2.4% (0.05) | 13.4% (0.29) | 7.3% (0.19) | 5.7% (0.12) | 20.0% (0.39) | 15.2% (0.33) | 3.7% (0.09) | 1.4% (0.03) |
| Schwann / neural | 1,146 (1.8%) | 17.2% (0.44) | 12.1% (0.25) | 1.7% (0.03) | 2.3% (0.05) | 13.5% (0.28) | 1.2% (0.02) | 4.9% (0.09) | 20.5% (0.40) | 20.4% (0.38) | 4.0% (0.08) | 0.5% (0.01) |
| Other / unassigned | 18,368 (29.4%) | 18.4% (0.52) | 15.7% (0.40) | 0.2% (0.00) | 0.5% (0.01) | 11.8% (0.27) | 0.8% (0.02) | 3.9% (0.09) | 15.1% (0.36) | 13.3% (0.33) | 1.7% (0.04) | 0.6% (0.02) |

### Sequencing-depth sensitivity (`all QC` vs. `>= 1,000` UMIs) and caveats

- **Depth confounding in `Tension day 7 (TP7D)`:** Filtering QC cells to `>= 1,000` UMIs removes **41.7%** of `TP7D` cells (`5,591 -> 3,261`) and **37.8%** of `PP3D` cells (`21,868 -> 13,608`, due to a low-UMI tail), compared with **23.4%–26.4%** in `CP`, `PP7D`, and `TP3D`. At the whole-library level, `TP7D` `YAP1` shifts from `22.3%` (`0.478`, below `Control` `27.0%` / `0.520`) to **`29.5%` (`0.578`)**—matching `Control` (`31.3%` / `0.572`) and `PP7D` (`29.9%` / `0.551`)—showing that raw detection drops in `TP7D` partly track shallower capture. By contrast, `PP3D` `PTGS2` (`13.0% -> 18.6%` whole library; `27.8% -> 31.0%` in PDL fibroblasts) and `IL6` (`3.7% -> 5.5%`; `9.9% -> 11.1%` in PDL fibroblasts), `TP3D` `POSTN`, and `PP7D` `TNFSF11`/`MMP13` retain their directional patterns under `>= 1,000` UMIs.
- **`n = 1` library per condition (no replicate inference):** GEO provides one library per condition without donor identifiers or biological replicates. Condition differences are therefore confounded with sample batch, surgical dissection site/composition, and library depth; no statistical significance testing is performed, and results are strictly descriptive.
- **Ambient ECM RNA carryover:** `COL1A1` and `COL3A1` appear at nonzero counts in `53.1%–63.2%` and `39.8%–51.3%` of immune and endothelial cells (mean `0.84–1.87` vs. `5.38–5.65` in PDL fibroblasts), reflecting abundant extracellular-matrix ambient RNA in dissociated ligament suspensions rather than collagen synthesis by leukocytes.
- **Marker-signature scoring vs. full integration:** Pre-specified z-scored canonical signatures (`z >= 0.5`) provide a deterministic local-CPU stratification (cross-checked with unscaled canonical gates in [pdl-markers.json](pdl-markers.json)), but do not substitute for full multi-sample graph clustering or ambient-RNA decontamination. Transcript abundance in orthodontic extraction samples does not establish clinical outcomes for periodontal regeneration or ligament-integrated implants.

### Reproduce the mechanobiology marker analysis

Requires Python 3.11+ and `numpy` (tested on Python 3.14.4 with `numpy 2.3.5`). The script verifies the exact archive SHA-256 (`3cdf2220bfd5bc5dafb3027877640cd9c7b0603252fd8e3d8adce5c6b6e29217`, 239,902,720 bytes, matching [library-qc.json](library-qc.json)) and all 15 compressed archive members, streams all matrices from `/tmp/anagen-gse327337`, and writes [pdl-markers.json](pdl-markers.json) and [pdl-markers.svg](pdl-markers.svg). [Marker analysis script](../../../scripts/gse327337_pdl_markers.py)

```bash
mkdir -p /tmp/anagen-gse327337
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE327nnn/GSE327337/suppl/GSE327337_RAW.tar -o /tmp/anagen-gse327337/GSE327337_RAW.tar
python3 scripts/gse327337_pdl_markers.py /tmp/anagen-gse327337/GSE327337_RAW.tar --out-dir /tmp/anagen-gse327337/out
diff -u docs/analyses/gse327337/pdl-markers.json /tmp/anagen-gse327337/out/pdl-markers.json
diff -u docs/analyses/gse327337/pdl-markers.svg /tmp/anagen-gse327337/out/pdl-markers.svg
```

# Adult human hair-follicle single-cell compartment check in GSE129611

Analyzed on 2027-01-02 by an AI agent for Anagen, a personal hobby and learning project. This is an **agent-run public-dataset reanalysis; not clinical proof** and not yet reviewed by the project owner. Thanks to Takahashi, Lowry, and colleagues for depositing the single-cell count matrices in GEO (`GSE129611`) and the Human Cell Atlas (`8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f`). [Article (J Invest Dermatol 2020)](https://doi.org/10.1016/j.jid.2019.07.726) · [PubMed / PMC7093259](https://pmc.ncbi.nlm.nih.gov/articles/PMC7093259/) · [GEO series GSE129611](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE129611) · [Human Cell Atlas project](https://explore.data.humancellatlas.org/projects/8b9cb6ae-6a43-4e47-b9fb-3df7aeec941f)

## Why this follow-up matters

In Anagen's earlier bulk analyses, **LDHA** RNA was higher at the balding vertex in all ten paired follicle-biopsy samples in [GSE212301](../gse212301/README.md) and in both whole-scalp AGA biopsy cohorts (`GSE36169`, `GSE90594`) in the [scalp marker cross-check](../scalp-marker-check/README.md), yet was slightly **lower** at the vertex in plucked hair roots (`GSE78722`) and microdissected follicle bulb and bulge libraries (`GSE101451`).

Checking single-cell expression across adult human scalp micrografts in **GSE129611** (the GEO mirror of the cited Human Cell Atlas adult scalp dataset, whose direct HCA Azul download links returned HTTP 403) shows a compositional reason why whole-scalp biopsies and isolated follicle compartments can diverge:

- **LDHA is ubiquitous across scalp cell types and higher in non-follicular compartments than in the bulge or matrix.** Across 4,605 QC-passing 10x 3' v2 cells, mean `log₁p(CP10K)` `LDHA` expression was **2.24** (91.3% detected) in interfollicular epidermis, **2.11** (91.6%) in melanocytes, **1.88** (91.6%) in outer root sheath / companion cells, and **1.86** (87.5%) in endothelial cells, compared with **1.52** (90.9%) in bulge / HFSC-like cells and **1.58** (80.0%) in matrix / IRS / hair-shaft cells. The same `interfollicular epi. > bulge` ordering held independently in both 10x libraries (`10X1`: 2.26 vs. 1.56; `10X2`: 2.09 vs. 1.29) and under unscaled canonical double-positive marker gates (`KRT1+ & KRT10+` 2.01 vs. `KRT15+ & CD200+` 1.74). Because balding whole-scalp biopsies have miniaturized follicles and a higher share of interfollicular epidermis and vascular stroma, a shift in tissue composition alone can lift bulk `LDHA` without reflecting bulge-specific upregulation.
- **MPC1 and MPC2 (the PP405 target subunits) are broadly expressed across epithelial scalp lineages.** In 10x 3' v2 cells, `MPC2` was detected in 60.7–80.6% of follicular and interfollicular epithelial compartments (mean 0.58–0.94) and `MPC1` in 37.6–65.2% (mean 0.26–0.45), with lower detection in immune (`MPC1` 18.1%, `MPC2` 42.9%) and endothelial (`MPC1` 18.2%, `MPC2` 29.5%) cells. Interfollicular epidermis expressed `MPC1` and `MPC2` at levels comparable to or higher than bulge cells, so bulk scalp RNA measurements of these genes also mix epidermal and follicular signals.
- **Androgen-pathway markers are sparse or absent in these deposited matrices.** `SRD5A2` is **absent from all five deposited feature tables** (0/5 libraries; `in_matrix: false`). `AR` was detected in only 94/4,605 (2.04%) 10x QC cells (and 0/950 Drop-seq QC cells), with its highest detection in sweat/apocrine gland cells (12.61%; 21.54% in `DCD+ & KRT7+` cells). `PPARG` was detected in 43/4,605 (0.93%) 10x QC cells (highest in sweat/apocrine at 8.40% and endothelial at 4.55%). Enzymatic dispase/trypsin dissociation of transplant micrografts strongly enriches epithelial keratinocytes while recovering only a small mesenchymal/DP-like fraction (`n = 116` in 10x, 2.5%), matching the limitation reported by Takahashi et al.

![Dot plot of target-gene detection percentage and mean log1p(CP10K) expression across adult scalp compartments in GSE129611 10x 3' v2 libraries.](follicle-states.svg)

## Libraries and platform separation

GEO deposits **five libraries** totaling **21,000 barcode columns**: three **Drop-seq** libraries (`GSM3717034`–`GSM3717036`, 3,000 columns each) and two **10x Genomics 3' v2** libraries (`GSM3717037`–`GSM3717038`, 6,000 columns each; note that the published text describes two Drop-seq and two 10x runs, while GEO includes a third Drop-seq matrix). All 10x feature names carry an `hg19_` genome prefix, which the analysis script strips explicitly.

Applying the article's core QC filters (`>= 200` detected genes and `<= 5.0%` mitochondrial UMIs) retains **4,605 cells in 10x 3' v2** and **950 cells in Drop-seq** (5,555 cells combined). Because Drop-seq captures roughly 11× fewer UMIs per QC cell (median 785.5 vs. 9,001.0 in 10x), the two platforms are analyzed and reported separately throughout.

| GEO sample | Library | Platform | Deposited barcodes | QC cells (`>=200` genes, `<=5%` MT) | Median UMIs (QC) | Median genes (QC) | `LDHA` det. % (QC) | `MPC1` det. % (QC) | `MPC2` det. % (QC) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GSM3717034 | DS1 | Drop-seq | 3,000 | 116 | 431.5 | 294.5 | 18.1% | 10.3% | 4.3% |
| GSM3717035 | DS2 | Drop-seq | 3,000 | 287 | 833.0 | 458.0 | 20.6% | 10.1% | 15.7% |
| GSM3717036 | DS3 | Drop-seq | 3,000 | 547 | 907.0 | 500.0 | 24.5% | 8.6% | 13.2% |
| GSM3717037 | 10X1 (HFU13) | 10x 3' v2 | 6,000 | 3,710 | 9,316.5 | 2,481.0 | 90.7% | 46.8% | 70.9% |
| GSM3717038 | 10X2 (HFU14) | 10x 3' v2 | 6,000 | 895 | 6,998.0 | 2,007.0 | 82.8% | 36.2% | 57.9% |

## 10x 3' v2 compartment summary (`n = 4,605` QC cells)

Each QC cell is assigned exclusively to the canonical compartment with the highest mean within-platform z-scored marker signature (`z >= 0.5` and `>= 1` signature marker detected); remaining cells (predominantly `KRT14+` basal keratinocytes without strong lineage polarization) are grouped under **Other basal / unass.**. Values show **detection % (mean `log₁p(CP10K)`)**; `SRD5A2` is absent from all five matrices.

| Compartment | Cells (share) | `LDHA` | `PKM` | `MPC2` | `MPC1` | `AR` | `PPARG` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bulge / HFSC | 889 (19.3%) | 90.9% (1.52) | 93.4% (1.53) | 68.1% (0.77) | 37.6% (0.35) | 0.1% (0.00) | 0.0% (0.00) |
| ORS / companion | 583 (12.7%) | 91.6% (1.88) | 90.9% (1.60) | 80.6% (0.94) | 56.4% (0.41) | 1.0% (0.00) | 0.2% (0.00) |
| Matrix / IRS / shaft | 405 (8.8%) | 80.0% (1.58) | 74.3% (1.24) | 60.7% (0.58) | 39.5% (0.26) | 0.0% (0.00) | 0.5% (0.00) |
| Interfollicular epi. | 633 (13.7%) | 91.3% (2.24) | 88.5% (1.70) | 76.1% (0.77) | 65.2% (0.45) | 3.2% (0.01) | 0.0% (0.00) |
| Sweat / apocrine | 119 (2.6%) | 79.0% (1.69) | 74.8% (1.20) | 63.0% (0.72) | 43.7% (0.29) | 12.6% (0.06) | 8.4% (0.06) |
| Mesenchymal / DP-like | 116 (2.5%) | 86.2% (1.62) | 80.2% (1.37) | 55.2% (0.71) | 43.1% (0.46) | 0.9% (0.01) | 0.9% (0.01) |
| Melanocyte | 285 (6.2%) | 91.6% (2.11) | 68.1% (1.22) | 42.1% (0.51) | 42.1% (0.54) | 1.1% (0.01) | 0.0% (0.00) |
| Immune | 177 (3.8%) | 71.2% (1.56) | 72.3% (1.41) | 42.9% (0.56) | 18.1% (0.21) | 0.0% (0.00) | 2.8% (0.04) |
| Endothelial | 88 (1.9%) | 87.5% (1.86) | 65.9% (1.12) | 29.5% (0.34) | 18.2% (0.22) | 0.0% (0.00) | 4.5% (0.06) |
| Other basal / unass. | 1,310 (28.4%) | 91.8% (1.94) | 90.5% (1.66) | 75.2% (0.85) | 42.2% (0.32) | 3.7% (0.02) | 1.5% (0.01) |

## Drop-seq summary (`n = 950` QC cells)

Drop-seq detection rates are roughly 4–5× lower due to shallow UMI depth (`LDHA` 22.5% overall, `MPC2` 12.8%, `PKM` 9.5%, `MPC1` 9.3%, `PPARG` 0.3%, `AR` 0.0%, `SRD5A2` absent). Even with shallow depth, `bulge_hfsc` (`n = 63`) still shows lower `LDHA` (15.9%, mean 0.38) than `ors_companion` (`n = 135`, 35.6%, 0.82), `matrix_irs_shaft` (`n = 94`, 35.1%, 0.63), `interfollicular_epi` (`n = 167`, 22.2%, 0.55), and `mesenchymal_dp_fib` (`n = 54`, 22.2%, 0.55). Complete Drop-seq compartment tables and unscaled 10x marker-gated sensitivity checks are recorded in [follicle-states.json](follicle-states.json).

## Methodological caveats and scope

- **Healthy/donor anagen micrografts, not paired balding vs. non-balding scalp:** Samples came from discarded anagen follicular-unit micrografts collected during hair transplantation (typically androgen-resistant donor scalp). They describe baseline cell-type expression in adult anagen scalp tissue rather than AGA miniaturization dynamics or vertex-versus-occiput shifts.
- **Marker-signature scoring vs. full unsupervised clustering:** Pre-specified z-scored marker signatures (checked against unscaled double-positive marker gates) provide transparent, deterministic cell-state stratification on local CPU without Seurat/Scanpy CCA integration, but cannot separate fine transitional subclusters (such as dermal papilla vs. dermal sheath vs. perivascular fibroblasts inside the small mesenchymal fraction, or ambient keratin RNA carryover).
- **Incomplete mesenchymal and reference coverage:** Dispase/trypsin isolation under-samples dermal papilla fibroblasts (limiting `AR` sensitivity in DP cells), and `SRD5A2` (as well as `PECAM1` in the `hg19_` 10x tables) is absent from the deposited gene rows.
- **RNA abundance is not enzyme activity or clinical response:** Expression of `LDHA`, `MPC1`, or `MPC2` transcripts in healthy donor micrografts does not establish metabolic flux, stem-cell reactivation, or treatment efficacy for PP405 or any other candidate. [PP405 clinical evidence](../../data/pp405.json)

## Reproduce the analysis

The script requires Python 3.11+ and `numpy` (tested on Python 3.14.4 with `numpy 2.3.5`). It verifies the SHA-256 of `GSE129611_RAW.tar` (`c16d9a850aa803ef5ce07b5d5b6bd1c06c290996117c63cfad8ef2728e7c94b6`, 21,893,120 bytes) and all five gzipped archive members, then writes [follicle-states.json](follicle-states.json) and [follicle-states.svg](follicle-states.svg). [Analysis script](../../../scripts/gse129611_follicle_states.py)

```bash
mkdir -p /tmp/anagen-gse129611
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE129nnn/GSE129611/suppl/GSE129611_RAW.tar -o /tmp/anagen-gse129611/GSE129611_RAW.tar
python3 scripts/gse129611_follicle_states.py /tmp/anagen-gse129611/GSE129611_RAW.tar --out-dir /tmp/anagen-gse129611/out
diff -u docs/analyses/gse129611/follicle-states.json /tmp/anagen-gse129611/out/follicle-states.json
diff -u docs/analyses/gse129611/follicle-states.svg /tmp/anagen-gse129611/out/follicle-states.svg
```

# Paired follicle RNA expression in GSE212301

Analyzed on 2027-01-01 by an AI agent for Anagen, a personal learning project. The project owner has yet to review the analysis. Thanks to the study authors for depositing the count matrices and sample metadata. [GEO dataset](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE212301) · [NCBI BioProject and linked papers](https://www.ncbi.nlm.nih.gov/bioproject/PRJNA874927)

## What the ten pairs show

**LDHA RNA was higher in the vertex in all ten pairs.** Its median paired log₂ ratio was +0.348, or roughly 1.27-fold on the plotted, normalized scale. **AL136131.3** was higher in eight pairs. **MPC2** was split five to five, and dropping one donor could change the sign of its median. All eight markers are shown below.

The samples came from ten men with androgenetic alopecia. Each pair compares an affected vertex sample with an occipital sample from the same donor. Scalp site and follicle state vary together in this design, and the count matrices summarize whole samples. These results describe site-associated RNA abundance in this cohort. The activity of LDHA and the mitochondrial pyruvate carrier, expression in specific cell types, and response to PP405 are separate questions. [GEO sample records](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE212301&targ=gsm&form=text&view=brief) · [PP405 clinical evidence](../../data/pp405.json)

The [independent follow-up](../scalp-marker-check/README.md) found mixed LDHA directions across tissue preparations. Both LDHA probe medians were slightly lower at the vertex in six paired plucked-root samples.

| Marker | Higher in vertex | Median log₂ ratio | Median range after omitting one donor |
| --- | ---: | ---: | ---: |
| AL136131.3 | 8/10 | +0.770 | +0.741 to +0.799 |
| PPARG | 6/10 | +0.253 | +0.189 to +0.317 |
| PKM | 7/10 | +0.071 | +0.068 to +0.075 |
| MPC1 | 7/10 | +0.212 | +0.183 to +0.240 |
| MPC2 | 5/10 | +0.047 | −0.004 to +0.099 |
| LDHA | 10/10 | +0.348 | +0.339 to +0.358 |
| AR | 6/10 | +0.203 | +0.179 to +0.226 |
| SRD5A2 | 7/10 | +0.075 | +0.023 to +0.128 |

![Paired log₂ expression ratios for eight markers. Each dot is one donor and the diamond shows the median.](paired-expression.svg)

## How the results were computed

The panel was fixed before calculating site differences. It includes AL136131.3 and PPARG from the study authors' work, PKM as a glycolysis marker, MPC1 and MPC2 as parts of the mitochondrial pyruvate carrier, LDHA from follicle metabolism research, and AR and SRD5A2 from the androgen pathway. [RNA study](https://pubmed.ncbi.nlm.nih.gov/37580203/) · [Mitochondrial pyruvate carrier study](https://pubmed.ncbi.nlm.nih.gov/22628558/) · [Follicle metabolism study](https://www.nature.com/articles/ncb3575) · [Finasteride prescribing information](https://www.accessdata.fda.gov/drugsatfda_docs/label/2022/020788s030lbl.pdf)

The [sample map](sample-map.tsv) ties matrix column aliases to exact GEO sample accessions. It uses the individual sample records' vertex and occipital labels. For each sample, each deposited estimated count was divided by the sum of that sample's counts in its own matrix and multiplied by one million. Within each donor, the calculation was `log₂((vertex CPM + 0.5) / (occipital CPM + 0.5))`. The leave-one-out range is the smallest and largest median across ten recalculations, each omitting a different donor. It measures sensitivity to any one donor. This is a descriptive reanalysis of the deposited counts. [Example GEO processing record](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSM6523651)

## Reproduce the analysis

The script uses the Python standard library and ran on Python 3.14.4. Run from the repository root with Python 3.11 or later. The [JSON](paired-expression.json) records the source file checksums, each paired ratio, and the summary statistics. [Analysis script](../../../scripts/gse212301_paired_expression.py)

```bash
mkdir -p /tmp/gse212301-input
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE212nnn/GSE212301/suppl/GSE212301_counts_mRNA.csv.gz -o /tmp/gse212301-input/GSE212301_counts_mRNA.csv.gz
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE212nnn/GSE212301/suppl/GSE212301_counts_lncRNA.csv.gz -o /tmp/gse212301-input/GSE212301_counts_lncRNA.csv.gz
python3 scripts/gse212301_paired_expression.py --data-dir /tmp/gse212301-input --out-dir /tmp/gse212301-results
diff -u docs/analyses/gse212301/paired-expression.json /tmp/gse212301-results/paired-expression.json
diff -u docs/analyses/gse212301/paired-expression.svg /tmp/gse212301-results/paired-expression.svg
```

# Do the follicle RNA findings hold in other human datasets?

Analyzed on 2027-01-01 by an AI agent for Anagen, a personal learning project. The project owner has yet to review the analysis. This report follows up the [ten-pair GSE212301 analysis](../gse212301/README.md) using public data from Vogt, Miao, Garza, Michel, and colleagues.

**The LDHA finding varied across datasets.** GSE212301 had higher vertex LDHA RNA in all ten follicle pairs. In an independent set of six paired plucked hair roots, both LDHA probe medians were close to zero and lower at the vertex. Both separately deposited follicle compartments also had lower vertex LDHA. Two whole-scalp datasets showed higher LDHA signal with hair loss. Tissue preparation, cohort selection, and the assay can contribute to these differences. [Original follicle dataset](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE212301) · [Plucked roots](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE78722) · [Follicle compartments](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE101451) · [Paired scalp](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE36169) · [Vertex case–control](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE90594)

## Closest donor-matched comparison

Vogt and colleagues sampled plucked roots from the vertex and occiput of six men with untreated androgenetic alopecia, Norwood III vertex through IV. We subtracted the deposited normalized log₂ intensities within donors. The frontal samples were outside this vertex–occiput comparison. [Study methods](https://pubmed.ncbi.nlm.nih.gov/28266729/) · [GEO sample data](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE78722)

| Marker | GPL17077 probe | Median vertex minus occiput | Higher at vertex |
| --- | --- | ---: | ---: |
| LDHA | A_23_P47565 | −0.0130 | 3/6 |
| LDHA | A_32_P44568 | −0.0410 | 2/6 |
| MPC1 | A_23_P110961 | −0.0710 | 2/6 |
| MPC1 | A_33_P3242873 | +0.0835 | 3/6 |
| MPC2 | A_23_P114929 | +0.1920 | 5/6 |

The median for the first LDHA probe ranged from −0.030 to +0.004 after leaving out one donor at a time. The second ranged from −0.061 to −0.021.

## Other tissues and study designs

**Microdissected follicle bulb and bulge.** Miao and colleagues deposited one FPKM library per site and compartment. Reported here are the AGA vertex and occiput libraries. The deposit gives group-level values without donor-level expression. Stable Ensembl gene IDs were used to look up the three markers. [Original study](https://pubmed.ncbi.nlm.nih.gov/29122575/) · [GEO compartment labels](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE101451)

| Marker | Bulb FPKM, vertex vs occiput | Bulge FPKM, vertex vs occiput |
| --- | ---: | ---: |
| LDHA | 261.13 vs 325.21 | 208.35 vs 246.02 |
| MPC1 | 33.09 vs 31.50 | 32.67 vs 34.25 |
| MPC2 | 39.27 vs 41.44 | 53.94 vs 65.46 |

**Whole-scalp biopsies.** Garza and colleagues sampled bald and haired scalp in the same five men. Here the estimate is the median of paired log₂ ratios of GCRMA signals. Michel and colleagues sampled the vertex in 14 men with premature AGA and 14 healthy controls. Here the estimate is the difference between the groups' median normalized log₂ signals. There is no donor pairing between these groups. [Garza et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3319975/) · [Michel et al.](https://doi.org/10.1111/bjd.15577)

| Marker | Garza paired scalp, median and positive pairs | Michel vertex case–control, median differences by probe |
| --- | --- | --- |
| LDHA | +0.1894, 5/5 | +0.1225 and +0.0485 |
| MPC1 | +0.2010, 3/5 | +0.2240 and +0.0550 |
| MPC2 | +0.0767, 4/5 | +0.1780 |

## What this changes

The original LDHA result can be rerun cleanly from its deposited counts. MPC1 varies by probe and compartment, and MPC2 differs between plucked roots and the compartment libraries. Each estimate is descriptive and reported on its stated scale.

The follow-up [adult human scalp single-cell compartment check in GSE129611](../gse129611/README.md) (the GEO mirror of the cited Human Cell Atlas adult scalp dataset, 4,605 QC 10x 3' v2 cells) provides a compositional explanation for this divergence: `LDHA` is ubiquitous across scalp lineages and higher in interfollicular epidermis (mean `log₁p(CP10K)` 2.24, 91.3% detected), melanocytes (2.11), and endothelial cells (1.86) than in bulge/HFSC-like (1.52) or matrix/hair-shaft (1.58) compartments. Balding whole-scalp biopsies with miniaturized follicles contain a higher share of non-follicular epidermis and stroma, which can lift bulk `LDHA` even when isolated roots or compartments do not rise.

The next mechanistic check would still need matched AGA follicle compartments, donor-level data, and a measure of enzyme or transporter activity. Efficacy still depends on the randomized hair-count and coverage results. [PP405 evidence](../../data/pp405.json)

## Reproduce the comparisons

The [Python script](../../../scripts/follicle_marker_direction.py) uses the standard library. It verifies the six source hashes, uses every probe that maps to exactly one of the three Entrez IDs in the pinned GEO annotation, and retains a separate result for each probe. The [JSON](results.json) lists exact accessions, probes, gene IDs, and source URLs.

```bash
mkdir -p /tmp/anagen-marker-input
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE78nnn/GSE78722/matrix/GSE78722_series_matrix.txt.gz -o /tmp/anagen-marker-input/GSE78722_series_matrix.txt.gz
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE101nnn/GSE101451/suppl/GSE101451_RAW.tar -o /tmp/anagen-marker-input/GSE101451_RAW.tar
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE36nnn/GSE36169/matrix/GSE36169_series_matrix.txt.gz -o /tmp/anagen-marker-input/GSE36169_series_matrix.txt.gz
curl -fL https://ftp.ncbi.nlm.nih.gov/geo/series/GSE90nnn/GSE90594/matrix/GSE90594_series_matrix.txt.gz -o /tmp/anagen-marker-input/GSE90594_series_matrix.txt.gz
curl -fL 'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GPL96&targ=self&form=text&view=full' -o /tmp/anagen-marker-input/GPL96.platform.soft
curl -fL 'https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GPL17077&targ=self&form=text&view=full' -o /tmp/anagen-marker-input/GPL17077.platform.soft
python3 scripts/follicle_marker_direction.py --data-dir /tmp/anagen-marker-input --out /tmp/anagen-marker-results.json
diff -u docs/analyses/scalp-marker-check/results.json /tmp/anagen-marker-results.json
```

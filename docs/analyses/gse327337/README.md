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

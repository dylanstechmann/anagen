"""Compare three markers across public scalp and hair follicle datasets."""

import argparse
import csv
import gzip
import hashlib
import json
import math
import statistics
import tarfile
from pathlib import Path


GEO = "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc="
FTP = "https://ftp.ncbi.nlm.nih.gov/geo/series/"
GENE_IDS = {"3939": "LDHA", "51660": "MPC1", "25874": "MPC2"}
ENSEMBL_IDS = {
    "ENSG00000134333": "LDHA",
    "ENSG00000060762": "MPC1",
    "ENSG00000143158": "MPC2",
}
INPUTS = {
    "GSE36169_series_matrix.txt.gz": {
        "url": FTP + "GSE36nnn/GSE36169/matrix/GSE36169_series_matrix.txt.gz",
        "sha256": "da4efd58a749132d6d381f7b84fcb533d48ef5f190ef39ad6bf91eaef6be200a",
    },
    "GSE90594_series_matrix.txt.gz": {
        "url": FTP + "GSE90nnn/GSE90594/matrix/GSE90594_series_matrix.txt.gz",
        "sha256": "8fe423213a4bfbf27d1e0c7ae7eff24382e3dfd1bd6fd4bed98a183e4457d79e",
    },
    "GSE78722_series_matrix.txt.gz": {
        "url": FTP + "GSE78nnn/GSE78722/matrix/GSE78722_series_matrix.txt.gz",
        "sha256": "0c77eaf17f3dec77e72801ad3573ac8d92c81a0e08a7896da65b441cfbc5f80c",
    },
    "GSE101451_RAW.tar": {
        "url": FTP + "GSE101nnn/GSE101451/suppl/GSE101451_RAW.tar",
        "sha256": "373a7c29921cf11d9ca0e116621b43bb59d015d7447dfa743e621be6835a8f95",
    },
    "GPL96.platform.soft": {
        "url": GEO + "GPL96&targ=self&form=text&view=full",
        "sha256": "34e01f9a175dc3927f8bd0f8301b164dcb6540ba26ffa360540ae597a360752c",
    },
    "GPL17077.platform.soft": {
        "url": GEO + "GPL17077&targ=self&form=text&view=full",
        "sha256": "af4ee11e8a775a1b9c21e4cd24cf58cdf545029ab830252ac38bf50db7340766",
    },
}


def select_probes(path, gene_id_field):
    with path.open(encoding="utf-8", newline="") as source:
        for line in source:
            if line.strip() == "!platform_table_begin":
                break
        table = csv.DictReader(source, delimiter="\t")
        probes = {
            row["ID"]: GENE_IDS[row[gene_id_field]]
            for row in table
            if row.get(gene_id_field) in GENE_IDS
        }
    if set(probes.values()) != set(GENE_IDS.values()):
        raise ValueError(f"Expected an exact Entrez ID match for all three markers in {path.name}")
    return probes


def read_series(path, probes):
    with gzip.open(path, "rt", encoding="utf-8", newline="") as source:
        rows = csv.reader(source, delimiter="\t")
        characteristics = {}
        samples = []
        for row in rows:
            if not row:
                continue
            if row[0] == "!Sample_geo_accession":
                samples = row[1:]
            if row[0] == "!Sample_title":
                characteristics["title"] = row[1:]
            if row[0] == "!Sample_characteristics_ch1":
                field = row[1].split(": ", 1)[0]
                characteristics[field] = [value.split(": ", 1)[1] for value in row[1:]]
            if row[0] == "!series_matrix_table_begin":
                break
        if next(rows) != ["ID_REF", *samples] or len(samples) != len(set(samples)):
            raise ValueError(f"Series columns disagree with GEO accessions in {path.name}")
        if any(len(values) != len(samples) for values in characteristics.values()):
            raise ValueError(f"Unexpected number of sample labels in {path.name}")

        expression = {}
        for probe, *values in rows:
            if probe in probes:
                signal = tuple(map(float, values))
                if len(signal) != len(samples) or not all(map(math.isfinite, signal)):
                    raise ValueError(f"Invalid data for {probe} in {path.name}")
                if probe in expression:
                    raise ValueError(f"Duplicate values for {probe} in {path.name}")
                expression[probe] = signal
    if set(probes) != set(expression):
        raise ValueError(f"An annotated probe is missing in {path.name}")
    return samples, characteristics, expression


def pair_columns(subjects, sites, reference_site, affected_site, count):
    selected = [
        (subject, site, index)
        for index, (subject, site) in enumerate(zip(subjects, sites, strict=True))
        if site in (reference_site, affected_site)
    ]
    by_site = {(subject, site): index for subject, site, index in selected}
    subject_ids = sorted(set(subjects))
    expected = {(subject, site) for subject in subject_ids for site in (reference_site, affected_site)}
    if len(subject_ids) != count or len(selected) != count * 2 or set(by_site) != expected:
        raise ValueError(f"Expected {count} distinct paired subjects for {reference_site} and {affected_site}")
    return [(by_site[subject, reference_site], by_site[subject, affected_site]) for subject in subject_ids]


def summarize_pairs(samples, pairs, log2_signal, probes):
    summaries = []
    for probe, gene in probes.items():
        values = log2_signal[probe]
        differences = [values[affected] - values[reference] for reference, affected in pairs]
        leave_out = [
            statistics.median(differences[:index] + differences[index + 1 :])
            for index in range(len(differences))
        ]
        summaries.append({
            "gene": gene,
            "probe": probe,
            "median_log2_difference": round(statistics.median(differences), 6),
            "pairs_higher_affected": sum(value > 0 for value in differences),
            "leave_one_out_median_range": [round(min(leave_out), 6), round(max(leave_out), 6)],
            "paired_log2_differences": [round(value, 6) for value in differences],
        })
    return {
        "pairs": [{"reference": samples[reference], "affected": samples[affected]} for reference, affected in pairs],
        "probes": summaries,
    }


def paired_scalp_comparison(samples, characteristics, expression, probes):
    pairs = pair_columns(characteristics["subject"], characteristics["haired or bald"], "Haired", "Bald", 5)
    log2_signal = {probe: tuple(map(math.log2, values)) for probe, values in expression.items()}
    return {
        "contrast": "Bald versus haired scalp within the same donor",
        "platform": "GPL96",
        **summarize_pairs(samples, pairs, log2_signal, probes),
    }


def paired_hair_roots(samples, characteristics, expression, probes):
    subjects = [title.split()[0] for title in characteristics["title"]]
    pairs = pair_columns(subjects, characteristics["region"], "occiput", "vertex", 6)
    return {
        "contrast": "Plucked vertex versus occipital hair roots within the same donor",
        "platform": "GPL17077",
        **summarize_pairs(samples, pairs, expression, probes),
    }


def vertex_case_control(samples, characteristics, expression, probes):
    groups = characteristics["disease state"]
    cases = [index for index, label in enumerate(groups) if label == "alopecia"]
    controls = [index for index, label in enumerate(groups) if label == "healthy control"]
    if len(samples) != 28 or len(cases) != 14 or len(controls) != 14:
        raise ValueError("Expected 14 cases and 14 controls in GSE90594")

    summaries = []
    for probe, gene in probes.items():
        values = expression[probe]
        case_median = statistics.median(values[index] for index in cases)
        control_median = statistics.median(values[index] for index in controls)
        summaries.append({
            "gene": gene,
            "probe": probe,
            "median_case_log2_intensity": round(case_median, 6),
            "median_control_log2_intensity": round(control_median, 6),
            "case_minus_control_log2_intensity": round(case_median - control_median, 6),
        })
    return {
        "contrast": "Vertex scalp in AGA cases versus healthy controls",
        "platform": "GPL17077",
        "case_accessions": [samples[index] for index in cases],
        "control_accessions": [samples[index] for index in controls],
        "probes": summaries,
    }


def read_compartment(archive, member_name):
    info = archive.getmember(member_name)
    if not info.isfile():
        raise ValueError(f"Expected a regular file: {member_name}")
    with archive.extractfile(info) as payload, gzip.open(payload, "rt", encoding="utf-8") as source:
        values = {}
        for row in csv.DictReader(source, delimiter="\t"):
            gene_id = row["#GeneID"]
            if gene_id in ENSEMBL_IDS:
                value = float(row["FPKM"])
                if gene_id in values or not math.isfinite(value) or value <= 0:
                    raise ValueError(f"Invalid FPKM for {gene_id} in {member_name}")
                values[gene_id] = value
    if set(values) != set(ENSEMBL_IDS):
        raise ValueError(f"Missing gene values in {member_name}")
    return values


def follicle_compartment_comparison(path):
    specifications = (
        ("bulb", "GSM2703813_ANBL.txt.gz", "GSM2703811_ABBL.txt.gz"),
        ("bulge", "GSM2703814_ANBG.txt.gz", "GSM2703812_ABBG.txt.gz"),
    )
    result = {}
    with tarfile.open(path, "r:") as archive:
        for compartment, reference_file, affected_file in specifications:
            reference = read_compartment(archive, reference_file)
            affected = read_compartment(archive, affected_file)
            result[compartment] = {
                "reference_member": reference_file,
                "affected_member": affected_file,
                "genes": [
                    {
                        "gene": gene,
                        "ensembl_id": gene_id,
                        "balding_vertex_fpkm": affected[gene_id],
                        "non_balding_occipital_fpkm": reference[gene_id],
                    }
                    for gene_id, gene in ENSEMBL_IDS.items()
                ],
            }
    return {
        "contrast": "One deposited library per site and follicle compartment",
        "compartments": result,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    for filename, source in INPUTS.items():
        with (args.data_dir / filename).open("rb") as file:
            digest = hashlib.file_digest(file, "sha256").hexdigest()
        if digest != source["sha256"]:
            parser.error(f"Unexpected SHA-256 for {filename}: {digest}")
    affymetrix = select_probes(args.data_dir / "GPL96.platform.soft", "ENTREZ_GENE_ID")
    agilent = select_probes(args.data_dir / "GPL17077.platform.soft", "LOCUSLINK_ID")
    paired = paired_scalp_comparison(
        *read_series(args.data_dir / "GSE36169_series_matrix.txt.gz", affymetrix), affymetrix
    )
    case_control = vertex_case_control(
        *read_series(args.data_dir / "GSE90594_series_matrix.txt.gz", agilent), agilent
    )
    plucked = paired_hair_roots(
        *read_series(args.data_dir / "GSE78722_series_matrix.txt.gz", agilent), agilent
    )
    compartments = follicle_compartment_comparison(args.data_dir / "GSE101451_RAW.tar")
    result = {
        "inputs": INPUTS,
        "GSE78722": plucked,
        "GSE101451": compartments,
        "GSE36169": paired,
        "GSE90594": case_control,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

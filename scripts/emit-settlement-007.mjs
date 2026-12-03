#!/usr/bin/env node
/**
 * Pure-ESM deterministic emitter for anagen's settlement-007 hair-follicle /
 * dermal-papilla virtual-cell dry-run fixtures (8 schema-validated offline
 * fixtures) and operations contribution (schema: operations-contribution/5).
 *
 * AI-assisted personal hobby and learning project. Research map of hair-follicle
 * and tooth mini-organ regeneration only; NOT medical or dental advice and not a
 * treatment stack. Strictly standalone and decoupled from unrelated external
 * compound-atlas repositories. All virtual-cell fixtures and hooks are strictly
 * in_silico_or_synthetic_only (adapter_status: "offline_dry_run_fixture",
 * wet_lab_validation_required: true, clinical_or_therapeutic_authorized: false)
 * and never elevate or count toward empirical E1-E4 longevity links.
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const DEFAULT_SCENARIO_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "scenario.json",
);
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "operations-contribution.json",
);
export const DEFAULT_FIXTURES_DIR = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "virtual-cell-fixtures",
);
export const DEFAULT_CHECKLIST_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "owner-review-refresh-checklist.json",
);
export const DEFAULT_CONTRACT_PATH = join(REPO_ROOT, "scripts", "settlement_007_contract.py");

export const SCENARIO_SCHEMA = "settlement-operations-scenario/5";
export const CONTRIBUTION_SCHEMA = "operations-contribution/5";
export const SCENARIO_ID = "settlement-007";
export const REPO_NAME = "anagen";
export const ZONE_ID = "medical-research";
export const FIXTURES_REL_DIR = "examples/settlement-007/virtual-cell-fixtures";
export const GENERATED_BY =
  "node scripts/emit-settlement-007.mjs --scenario examples/settlement-007/scenario.json --out examples/settlement-007/operations-contribution.json --fixtures-dir examples/settlement-007/virtual-cell-fixtures";

export const CREWED_RESEARCH_SITES = Object.freeze([
  "deep-space-ship",
  "earth-subsurface",
  "earth-underwater",
  "mars-subsurface",
  "moon-subsurface",
  "orbital-station",
  "sky-island",
]);

export const HAIR_FOLLICLE_ANCHOR_GENES = Object.freeze([
  "ABCC9",
  "AR",
  "CD200",
  "CD34",
  "DKK1",
  "EDA",
  "EDAR",
  "KCNJ8",
  "KRT15",
  "LEF1",
  "LGR5",
  "MPC1",
  "MPC2",
  "PDGFRA",
  "SFRP2",
  "SOX2",
  "SULT1A1",
  "VCAN",
]);

function compareCodePoints(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortObjectKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort(compareCodePoints)) {
      sorted[key] = sortObjectKeys(value[key]);
    }
    return sorted;
  }
  return value;
}

export function canonicalJson(value) {
  return `${JSON.stringify(sortObjectKeys(value), null, 2)}\n`;
}

export function canonicalJsonBytes(value) {
  return Buffer.from(canonicalJson(value), "utf8");
}

export function sha256Bytes(data) {
  return createHash("sha256").update(data).digest("hex");
}

export function sha256File(filePath) {
  return sha256Bytes(readFileSync(filePath));
}

function sortRecords(records, sortKey, listFields) {
  const out = (records ?? []).map((item) => {
    const copy = { ...item };
    for (const field of listFields) {
      if (Array.isArray(copy[field])) {
        copy[field] = [...copy[field]].sort(compareCodePoints);
      }
    }
    return copy;
  });
  out.sort((a, b) => compareCodePoints(String(a[sortKey] ?? ""), String(b[sortKey] ?? "")));
  return out;
}

export function canonicalizeContribution(obj) {
  const dependencies = (obj.dependencies ?? [])
    .map((dep) => ({ ...dep }))
    .sort((a, b) => {
      const repoCmp = compareCodePoints(String(a.on_repo ?? ""), String(b.on_repo ?? ""));
      return repoCmp !== 0
        ? repoCmp
        : compareCodePoints(String(a.reason ?? ""), String(b.reason ?? ""));
    });
  const out = {
    ...obj,
    tasks: sortRecords(obj.tasks, "task_id", [
      "site_ids",
      "required_skills",
      "longevity_hallmarks",
    ]),
    capabilities: sortRecords(obj.capabilities, "capability_id", ["skills", "site_ids"]),
    longevity_links: sortRecords(obj.longevity_links, "link_id", ["hallmarks"]),
    gates: [...(obj.gates ?? [])],
    dependencies,
  };
  if (Object.hasOwn(obj, "virtual_cell_tool_hooks")) {
    out.virtual_cell_tool_hooks = sortRecords(obj.virtual_cell_tool_hooks, "hook_id", []);
  }
  return out;
}

function assertSafeOutputPath(targetPath) {
  let current = resolve(targetPath);
  while (true) {
    if (existsSync(current) && lstatSync(current).isSymbolicLink()) {
      throw new Error(`refusing to write through symlink path: ${targetPath}`);
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
}

/** Build the 8 strictly in_silico_or_synthetic_only hair-follicle / dermal-papilla
 * virtual-cell dry-run request fixtures validated against regen-workbench's live
 * regen vc / cellgemma / omtx request schemas. */
export function buildAnagenVirtualCellFixtures() {
  const specs = [
    {
      adapter_id: "cellgemma",
      filename: "cellgemma-hair-dp-screen.json",
      hook_id: "anagen:vc-hook-cellgemma",
      model_family: "cellgemma",
      modality: "single-cell perturbation and residual-DEG screening (offline dry-run fixture)",
      schema_version: "cellgemma-perturbation-request/1",
      hook_notes:
        "Offline dry-run cellgemma-perturbation-request/1 fixture anchored to all 18 hair-follicle / dermal-papilla markers (AR, MPC1/MPC2, ABCC9/KCNJ8, SULT1A1, EDA/EDAR, DKK1, SFRP2, CD200, CD34, PDGFRA, SOX2, LEF1, VCAN, KRT15, LGR5) with the Zhao 2025 single-elderly-donor (57,181 cells, n=1) caveat. Strictly in_silico_or_synthetic_only; never upgrades clinical hair-regrowth evidence.",
      payload: {
        schema_version: "cellgemma-perturbation-request/1",
        request_id: "anagen-cellgemma-hair-dp-screen-v1",
        model: "google/cellgemma-e4b",
        perturbation_type: "small_molecule",
        perturbation_label: "synthetic_dht_stress_vs_ar_antagonist_dp_comparator_01",
        dose_or_condition:
          "Exploratory DHT-stressed human dermal papilla perturbation hypothesis vs vehicle control",
        cell_context: {
          species: "Homo sapiens",
          tissue: "adult_human_scalp_hair_follicle_dermal_papilla",
          cell_type: "dermal_papilla_and_bulge_stem_cell_niche",
          donor_or_line_id: "Zhao2025-single-elderly-donor-57181-cells-caveat-placeholder",
        },
        genes: [...HAIR_FOLLICLE_ANCHOR_GENES],
        decoder_dataset: "synthetic_human_scalp_follicle_dp_expression_decoder_placeholder",
        negative_control_panel: [
          "unperturbed_DMSO_vehicle_and_non_balding_occipital_donor_matched_control",
          "single_elderly_donor_Zhao2025_57181_cells_n_equals_1_generalization_caveat_guard",
          "non_follicular_interfollicular_epidermal_and_scarring_fibrosis_specificity_control",
          "non_clinical_boundary_in_silico_scores_never_establish_human_hair_regrowth_or_trial_efficacy",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only CellGemma dry-run fixture for anagen hair-follicle dermal-papilla hypothesis exploration (AR, MPC1, MPC2, ABCC9, KCNJ8, SULT1A1, EDA, EDAR, DKK1, SFRP2, CD200, CD34, PDGFRA, SOX2, LEF1, VCAN, KRT15, LGR5). Carries the Zhao 2025 single-elderly-donor (57,181 cells, n=1, PMID 42903992) caveat; NOT medical advice and separate from clinical trial records.",
      },
    },
    {
      adapter_id: "arc-state-st",
      filename: "arc-state-st-follicle-niche.json",
      hook_id: "anagen:vc-hook-arc-state-st",
      model_family: "arc-state-st",
      modality: "cell-set perturbation state-transition modeling (offline dry-run fixture)",
      schema_version: "arc-state-st-request/1",
      hook_notes:
        "Offline dry-run arc-state-st-request/1 transition fixture probing AR, MPC1/MPC2, ABCC9/KCNJ8/SULT1A1, and DKK1/SFRP2 hair-follicle niche hypotheses with explicit Zhao 2025 single-elderly-donor caveat. Strictly in_silico_or_synthetic_only; Arc Non-Commercial License review required before live runs.",
      payload: {
        schema_version: "arc-state-st-request/1",
        request_id: "anagen-arc-state-st-follicle-niche-v1",
        model: "arc-state-st",
        adata_reference: "synthetic_human_scalp_follicle_dp_bulge_hvg_placeholder.h5ad",
        embed_key: "X_hvg",
        num_hvgs: 2000,
        batch_key: "scalp_region_and_donor_batch",
        perturbation_key: "follicle_perturbation_condition",
        control_label: "non_targeting_vehicle_ctrl",
        perturbations: [
          "AR_antagonist_clascoterone_axis_hypothesis",
          "MPC1_MPC2_lactate_switch_hypothesis",
          "KATP_ABCC9_KCNJ8_SULT1A1_axis_hypothesis",
          "SFRP2_DKK1_wnt_brake_perturbation_hypothesis",
          "non_targeting_vehicle_ctrl",
        ],
        checkpoint: "arcinstitute/ST-Tahoe",
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_hair_follicle_niche",
          cell_type: "dermal_papilla_and_CD200_CD34_KRT15_LGR5_bulge_epithelial_niche",
          donor_or_line_id: "Zhao2025-single-elderly-donor-caveat-multi-donor-placeholder",
        },
        negative_control_panel: [
          "non_targeting_vehicle_ctrl_unperturbed_follicle_cell_set_baseline",
          "linear_PCA_and_HVG_mean_shift_baseline_on_identical_donor_splits",
          "Zhao2025_single_elderly_donor_57181_cells_n_equals_1_confound_warning_requires_multi_donor_scalp_cohorts",
          "non_clinical_boundary_state_transitions_never_upgrade_clinical_hair_regrowth_or_trial_endpoints",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only Arc State ST (state tx) dry-run transition fixture for hair-follicle dermal-papilla and bulge stem-cell niche hypotheses (AR, MPC1, MPC2, ABCC9, KCNJ8, SULT1A1, EDA, EDAR, DKK1, SFRP2, CD200, CD34, PDGFRA, SOX2, LEF1, VCAN, KRT15, LGR5; Zhao 2025 single-donor caveat). Arc Non-Commercial License review required before downloading weights or calling endpoints.",
      },
    },
    {
      adapter_id: "arc-state-se",
      filename: "arc-state-se-scalp-donor-batch.json",
      hook_id: "anagen:vc-hook-arc-state-se",
      model_family: "arc-state-se",
      modality: "single-cell embedding and donor-batch confound audit (offline dry-run fixture)",
      schema_version: "arc-state-se-request/1",
      hook_notes:
        "Offline dry-run arc-state-se-request/1 donor-batch audit fixture directly targeting the Zhao 2025 single-elderly-donor (57,181 cells, n=1) scalp atlas limitation vs occipital/vertex region covariates. Strictly in_silico_or_synthetic_only; Arc Non-Commercial License review required.",
      payload: {
        schema_version: "arc-state-se-request/1",
        request_id: "anagen-arc-state-se-scalp-donor-batch-v1",
        model: "arc-state-se",
        adata_reference: "synthetic_scalp_occipital_vs_vertex_donor_batch_audit_placeholder.h5ad",
        checkpoint: "arcinstitute/SE-600M",
        batch_covariates: [
          "donor_id",
          "scalp_region_occipital_vs_vertex",
          "donor_age_decade",
          "dissociation_protocol",
        ],
        donor_column: "donor_id",
        embed_dim: 1024,
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_occipital_and_vertex_follicles",
          cell_type: "dermal_papilla_PDGFRA_mesenchyme_and_bulge_keratinocyte",
          donor_or_line_id: "Zhao2025-single-elderly-donor-57181-cells-vs-multi-donor-audit-placeholder",
        },
        negative_control_panel: [
          "linear_PCA_and_HVG_baseline_on_identical_donor_grouped_splits",
          "Zhao2025_single_elderly_donor_57181_cells_cannot_separate_donor_identity_from_scalp_aging_signal",
          "scalp_region_occipital_vs_frontal_vertex_and_dissociation_batch_confound_audit",
          "non_clinical_boundary_embedding_separation_does_not_establish_miniaturization_reversal",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only Arc State SE (state emb / SE-600M) dry-run batch-audit fixture anchored to the Zhao 2025 single-elderly-donor (57,181 cells, n=1, PMID 42903992) scalp atlas caveat and cross-donor occipital vs vertex separation (AR, PDGFRA, SOX2, LEF1, VCAN, CD200, CD34, KRT15, LGR5). Arc Non-Commercial License review required.",
      },
    },
    {
      adapter_id: "arc-stack",
      filename: "arc-stack-dp-incontext.json",
      hook_id: "anagen:vc-hook-arc-stack",
      model_family: "arc-stack",
      modality: "tabular multi-context virtual-cell in-context screening (offline dry-run fixture)",
      schema_version: "arc-stack-request/1",
      hook_notes:
        "Offline dry-run arc-stack-request/1 in-context fixture probing dermal-papilla inductive identity loss (SOX2, LEF1, VCAN, PDGFRA vs AR, DKK1, SFRP2) across all 18 anchor markers with the Zhao 2025 single-elderly-donor caveat. Strictly in_silico_or_synthetic_only; Arc Non-Commercial License review required.",
      payload: {
        schema_version: "arc-stack-request/1",
        request_id: "anagen-arc-stack-dp-incontext-v1",
        model: "arc-stack",
        checkpoint: "arcinstitute/Stack-Large-Aligned",
        context_cells_spec: {
          reference_dataset: "synthetic_human_scalp_dp_inductive_reference_counts_placeholder",
          donor_id: "synthetic_occipital_anagen_dp_reference_donor",
          perturbation: "fresh_3D_spheroid_inductive_dp_baseline",
          cell_count: 256,
          cell_type: "inductive_dermal_papilla_SOX2_LEF1_VCAN_PDGFRA",
        },
        query_cells_spec: {
          reference_dataset: "synthetic_human_scalp_dp_inductive_reference_counts_placeholder",
          donor_id: "Zhao2025_single_elderly_donor_caveat_query_holdout",
          perturbation: "2D_passaged_or_DHT_miniaturized_dp_loss_of_inductivity_query",
          cell_count: 128,
          cell_type: "passaged_or_miniaturized_dermal_papilla_AR_DKK1_SFRP2",
        },
        gene_panel: [...HAIR_FOLLICLE_ANCHOR_GENES],
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_hair_follicle_dermal_papilla",
          cell_type: "dermal_papilla_mesenchyme_and_accessory_PDGFRA_stroma",
          donor_or_line_id: "Zhao2025-single-elderly-donor-caveat-incontext-holdout-placeholder",
        },
        negative_control_panel: [
          "label_shuffled_in_context_prompt_null_test_verifying_genuine_conditioning",
          "Zhao2025_single_elderly_donor_57181_cells_holdout_caveat_passaged_clones_are_not_independent_donors",
          "pseudobulk_donor_level_regression_baseline_comparator",
          "non_clinical_boundary_in_context_predictions_never_prove_human_follicle_germ_reconstitution",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only Arc Stack tabular zero-shot in-context dry-run fixture probing dermal-papilla inductive identity loss (SOX2, LEF1, VCAN, PDGFRA vs AR, DKK1, SFRP2, CD200, CD34, KRT15, LGR5, MPC1, MPC2, ABCC9, KCNJ8, SULT1A1, EDA, EDAR) with explicit Zhao 2025 single-elderly-donor caveat. Arc Non-Commercial License review required.",
      },
    },
    {
      adapter_id: "tahoe-x1",
      filename: "tahoe-x1-follicle-compounds.json",
      hook_id: "anagen:vc-hook-tahoe-x1",
      model_family: "tahoe-x1",
      modality: "drug-perturbed single-cell foundation screening (offline dry-run fixture)",
      schema_version: "tahoe-x1-request/1",
      hook_notes:
        "Offline dry-run tahoe-x1-request/1 follicle-pathway compound comparator panel (minoxidil ABCC9/KCNJ8/SULT1A1, clascoterone AR, finasteride, preclinical UK-5099 MPC1/MPC2 tool comparator, DMSO vehicle) across all 18 anchor genes with Tahoe-100M cancer-line shift and Zhao 2025 single-donor caveats. Strictly in_silico_or_synthetic_only.",
      payload: {
        schema_version: "tahoe-x1-request/1",
        request_id: "anagen-tahoe-x1-follicle-compounds-v1",
        model: "tahoe-x1",
        model_variant: "Tx1-1B",
        adata_reference: "synthetic_human_scalp_follicle_compound_response_placeholder.h5ad",
        return_gene_embeddings: true,
        compounds: [
          {
            chembl_id: "CHEMBL801",
            dose_uM: 10.0,
            name: "Minoxidil",
            role: "KATP_ABCC9_KCNJ8_opener_requiring_SULT1A1_activation",
            smiles: "Nc1cc(N2CCCCC2)nc(N)[n+]1[O-]",
          },
          {
            chembl_id: "CHEMBL1201753",
            dose_uM: 1.0,
            name: "Clascoterone",
            role: "topical_AR_antagonist_reference_SCALP_program",
            smiles: "CCC(=O)O[C@]1(C(=O)CO)CC[C@H]2[C@@H]3CCC4=CC(=O)CC[C@]4(C)[C@H]3CC[C@@]21C",
          },
          {
            chembl_id: "CHEMBL710",
            dose_uM: 0.5,
            name: "Finasteride",
            role: "SRD5A2_DHT_suppression_reference_comparator",
            smiles: "CC(C)(C)NC(=O)[C@H]1CC[C@H]2[C@@H]3CC[C@H]4NC(=O)C=C[C@]4(C)[C@H]3CC[C@]12C",
          },
          {
            chembl_id: "CHEMBL309316",
            dose_uM: 5.0,
            name: "UK5099_MPC_tool_comparator",
            role: "preclinical_MPC1_MPC2_tool_comparator_not_PP405",
            smiles: "O=C(O)C(=Cc1cn(-c2ccccc2)c2ccccc12)C#N",
          },
          {
            dose_uM: 0.0,
            name: "DMSO_vehicle_control",
            role: "vehicle_negative_control",
            smiles: "CS(=O)C",
          },
        ],
        genes: [...HAIR_FOLLICLE_ANCHOR_GENES],
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_hair_follicle_niche",
          cell_type: "dermal_papilla_and_outer_root_sheath_bulge_progenitor",
          donor_or_line_id: "Zhao2025-single-elderly-donor-caveat-primary-scalp-comparator",
        },
        negative_control_panel: [
          "DMSO_vehicle_null_and_non_specific_cytotoxicity_comparator",
          "primary_human_scalp_dp_vs_Tahoe100M_cancer_cell_line_domain_shift_audit",
          "Zhao2025_single_elderly_donor_57181_cells_n_equals_1_caveat_and_SULT1A1_sulfotransferase_activation_guard",
          "non_clinical_boundary_in_silico_compound_embeddings_never_replace_SCALP_or_VDPHL01_human_trials",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only Tahoe-x1 dry-run compound panel anchored to hair-follicle pathway comparators (minoxidil ABCC9/KCNJ8/SULT1A1, clascoterone AR, finasteride androgen-axis comparator, preclinical UK-5099 MPC1/MPC2 tool comparator — explicitly NOT PP405's clinical structure — plus DMSO vehicle). Tahoe-100M is predominantly cancer cell lines; outputs are strictly computational and NOT medical advice.",
      },
    },
    {
      adapter_id: "luna",
      filename: "luna-hair-follicle-niche-3d.json",
      hook_id: "anagen:vc-hook-luna",
      model_family: "luna",
      modality: "2D/3D spatial tissue architecture reconstruction prior (offline dry-run fixture)",
      schema_version: "luna-spatial-request/1",
      hook_notes:
        "Offline dry-run luna-spatial-request/1 3D hair-follicle dermal-papilla / bulge spatial reconstruction fixture carrying the Zhao 2025 single-elderly-donor (57,181 cells, n=1) caveat and histology non-substitution rule. Strictly in_silico_or_synthetic_only; verify EPFL LUNA license card before live runs.",
      payload: {
        schema_version: "luna-spatial-request/1",
        request_id: "anagen-luna-hair-follicle-niche-3d-v1",
        model: "luna-epfl",
        adata_reference:
          "Zhao2025_human_scalp_57181_cells_single_donor_dissociated_scrna_placeholder.h5ad",
        dimensions: 3,
        diffusion_steps: 200,
        roi_cell_budget: 4000,
        spatial_prior_reference:
          "human_scalp_hair_follicle_bulb_bulge_dermal_papilla_MERFISH_prior_placeholder",
        tissue_compartments: [
          "dermal_papilla_SOX2_LEF1_VCAN_core",
          "perifollicular_PDGFRA_dermal_sheath_cup",
          "bulge_CD200_CD34_KRT15_LGR5_stem_niche",
          "matrix_keratinocyte_and_placode_EDA_EDAR_zone",
        ],
        seed: 42,
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_pilosebaceous_hair_follicle_unit",
          cell_type: "dermal_papilla_bulge_and_dermal_sheath_niche",
          donor_or_line_id: "Zhao2025-single-elderly-donor-57181-cells-caveat-placeholder",
        },
        negative_control_panel: [
          "spatial_coordinate_permutation_null_control",
          "held_out_physical_human_scalp_histology_or_MERFISH_section_neighborhood_recovery_check",
          "Zhao2025_single_elderly_donor_57181_cells_n_equals_1_demographic_and_cycle_stage_caveat",
          "histology_non_substitution_rule_generative_3D_coordinates_never_prove_cycling_human_follicle_reconstitution",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only LUNA 3D spatial reconstruction dry-run fixture for the human hair-follicle dermal-papilla and bulge niche (SOX2, LEF1, VCAN, PDGFRA, CD200, CD34, KRT15, LGR5, EDA, EDAR, AR, DKK1, SFRP2) carrying the Zhao 2025 single-elderly-donor (57,181 cells, n=1, PMID 42903992) caveat. Verify EPFL LUNA checkpoint weight license card before any live run.",
      },
    },
    {
      adapter_id: "c2s-scale",
      filename: "c2s-scale-dp-bulge-sentence.json",
      hook_id: "anagen:vc-hook-c2s-scale",
      model_family: "c2s-scale",
      modality: "cell-sentence transcriptomic LLM hypothesis screening (offline dry-run fixture)",
      schema_version: "c2s-scale-request/1",
      hook_notes:
        "Offline dry-run c2s-scale-request/1 cell-sentence fixture spanning all 18 hair-follicle dermal-papilla and bulge anchor markers with gene-rank-shuffle null control and Zhao 2025 single-donor caveat. Strictly in_silico_or_synthetic_only; review Gemma / Apache-2.0 / CC-BY-4.0 terms before live runs.",
      payload: {
        schema_version: "c2s-scale-request/1",
        request_id: "anagen-c2s-scale-dp-bulge-sentence-v1",
        model: "c2s-scale",
        model_variant: "C2S-Scale-Gemma-2-2B",
        task: "cell_type_prediction",
        top_k_genes: 20,
        cell_sentence: [
          "VCAN",
          "LEF1",
          "SOX2",
          "PDGFRA",
          "AR",
          "DKK1",
          "SFRP2",
          "CD200",
          "CD34",
          "KRT15",
          "LGR5",
          "MPC1",
          "MPC2",
          "ABCC9",
          "KCNJ8",
          "SULT1A1",
          "EDA",
          "EDAR",
        ],
        max_new_tokens: 128,
        prompt_template:
          "Classify whether this rank-ordered human scalp hair-follicle cell sentence reflects inductive anagen dermal papilla (VCAN/LEF1/SOX2/PDGFRA), androgen-stressed miniaturizing niche (AR/DKK1/SFRP2), or quiescent bulge progenitor context (CD200/CD34/KRT15/LGR5/MPC1/MPC2), and state single-donor uncertainty explicitly.",
        cell_context: {
          species: "Homo sapiens",
          tissue: "human_scalp_hair_follicle",
          cell_type: "dermal_papilla_and_bulge_progenitor_niche",
          donor_or_line_id: "Zhao2025-single-elderly-donor-57181-cells-caveat-placeholder",
        },
        negative_control_panel: [
          "gene_rank_shuffled_cell_sentence_null_prompt_test",
          "Zhao2025_single_elderly_donor_57181_cells_n_equals_1_cohort_caveat_control",
          "interfollicular_epidermal_and_cicatricial_fibrosis_specificity_comparator",
          "non_clinical_boundary_cell_sentence_outputs_are_not_diagnostic_or_therapeutic_claims",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only C2S-Scale dry-run cell-sentence fixture across all 18 hair-follicle dermal-papilla and bulge anchor markers with explicit Zhao 2025 single-elderly-donor (57,181 cells, n=1, PMID 42903992) caveat. Review Apache-2.0 / CC-BY-4.0 / Gemma Terms of Use before any live deployment.",
      },
    },
    {
      adapter_id: "omtx",
      filename: "omtx-ar-mpc1-screen.json",
      hook_id: "anagen:vc-hook-omtx",
      model_family: "omtx",
      modality: "hosted structural and ligand-affinity surrogate screen (offline dry-run fixture)",
      schema_version: "omtx-screen-request/1",
      hook_notes:
        "Offline dry-run omtx-screen-request/1 fixture anchored to human AR LBD reference fragment (CHEMBL1871 / UniProt P10275) paired with clascoterone, preclinical UK-5099 MPC1/MPC2 tool comparator, non-AR minoxidil, and inactive aspirin controls. Strictly in_silico_or_synthetic_only; HTTPS-only.",
      payload: {
        schema_version: "omtx-screen-request/1",
        request_id: "anagen-omtx-ar-mpc1-screen-v1",
        model: "omtx-hosted-bio",
        hub_model: "lula-2",
        target_name:
          "Human Androgen Receptor LBD reference fragment (AR / UniProt P10275; paired MPC1/MPC2 pathway context)",
        target_chembl_id: "CHEMBL1871",
        protein_sequence:
          "PIFLNVLEAIEPGVVCAGHDNNQPDSFAALLSSLNELGERQLVHVVKWAKALPGFRNLHVDDQMAVIQYSWMGLMVFAMGWRSFTNVNSRMLYFAPDLVFNEYRMHKSRMYSQCVRMRHLSQEFGWLQITPQEFLCMKALLLFSIIPVDGLKNQKFFDELRMNYIKELDRIIACKRKNPTSCSRRFYQLTKLLDSVQPIARELHQFTFDLLIKSHMVSVDFPEMMAEIISVQVPKILSGKVKPIYFHTQ",
        candidate_ligands: [
          {
            chembl_id: "CHEMBL1201753",
            id: "clascoterone_ar_reference",
            name: "Clascoterone",
            role: "topical_AR_antagonist_reference_SCALP_program",
            smiles: "CCC(=O)O[C@]1(C(=O)CO)CC[C@H]2[C@@H]3CCC4=CC(=O)CC[C@]4(C)[C@H]3CC[C@@]21C",
          },
          {
            chembl_id: "CHEMBL309316",
            id: "uk5099_mpc1_tool_comparator",
            name: "UK-5099 (preclinical MPC1/MPC2 tool comparator)",
            role: "preclinical_MPC1_MPC2_pathway_tool_comparator_not_PP405",
            smiles: "O=C(O)C(=Cc1cn(-c2ccccc2)c2ccccc12)C#N",
          },
          {
            chembl_id: "CHEMBL801",
            id: "minoxidil_katp_pathway_comparator",
            name: "Minoxidil",
            role: "non_AR_KATP_ABCC9_KCNJ8_pathway_comparator",
            smiles: "Nc1cc(N2CCCCC2)nc(N)[n+]1[O-]",
          },
          {
            chembl_id: "CHEMBL25",
            id: "aspirin_negative_control",
            name: "Aspirin",
            role: "known_inactive_non_binder_control",
            smiles: "CC(=O)Oc1ccccc1C(=O)O",
          },
        ],
        poll_timeout_seconds: 120,
        negative_control_panel: [
          "PAINS_and_reactive_aggregator_filter_verification_before_ranking",
          "known_inactive_non_binder_aspirin_and_cross_target_minoxidil_specificity_controls",
          "computational_score_non_substitution_rule_predicted_affinity_is_not_measured_IC50_Ki_Kd_or_hair_count",
          "OMTX_commercial_API_terms_retention_and_cost_review_required_before_live_call",
        ],
        target_repo: REPO_NAME,
        notes:
          "Synthetic in_silico_or_synthetic_only OMTX /v2/hub/lula-2/start dry-run screen anchored to hair-follicle AR (CHEMBL1871 / UniProt P10275) and preclinical MPC1/MPC2 tool comparator UK-5099 (explicitly NOT PP405's clinical structure), paired with non-AR minoxidil and inactive aspirin controls. Dry-run placeholder fragment only; fetch full verified sequences via regen uniprot before any live call. HTTPS-only; NOT medical advice.",
      },
    },
  ];

  return specs.map((spec) => {
    const bytes = canonicalJsonBytes(spec.payload);
    return {
      ...spec,
      bytes,
      byte_length: bytes.length,
      repo_rel_path: `${FIXTURES_REL_DIR}/${spec.filename}`,
      sha256: sha256Bytes(bytes),
    };
  });
}

export function buildAnagenContribution(scenarioPath = DEFAULT_SCENARIO_PATH) {
  const scenarioRaw = readFileSync(scenarioPath);
  const scenario = JSON.parse(scenarioRaw.toString("utf8"));
  if (!scenario || typeof scenario !== "object" || Array.isArray(scenario)) {
    throw new Error(`invalid scenario root in ${scenarioPath}`);
  }
  if (scenario.schema !== SCENARIO_SCHEMA || scenario.scenario_id !== SCENARIO_ID) {
    throw new Error(
      `expected ${SCENARIO_SCHEMA} (${SCENARIO_ID}) at ${scenarioPath}, got ${scenario.schema} (${scenario.scenario_id})`,
    );
  }
  const scenarioSha256 = sha256Bytes(scenarioRaw);
  const fixtures = buildAnagenVirtualCellFixtures();

  const virtualCellToolHooks = fixtures.map((fx) => ({
    hook_id: fx.hook_id,
    model_family: fx.model_family,
    modality: fx.modality,
    adapter_status: "offline_dry_run_fixture",
    evidence_depth_cap: "in_silico_or_synthetic_only",
    wet_lab_validation_required: true,
    clinical_or_therapeutic_authorized: false,
    source_ref: fx.repo_rel_path,
    notes: fx.hook_notes,
  }));

  const contribution = {
    schema: CONTRIBUTION_SCHEMA,
    scenario_id: scenario.scenario_id,
    scenario_sha256: scenarioSha256,
    repo: REPO_NAME,
    zone_id: ZONE_ID,
    generated_by: GENERATED_BY,
    disclaimer:
      "AI-assisted personal hobby and learning operations, pre-2027 review-refresh preflight, and offline virtual-cell dry-run fixture contribution for anagen (settlement-007, operations-contribution/5, zone medical-research, 14-repo active portfolio, primary tie-break policy prefer_non_humanoid_stationary_first). Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a supplement or treatment stack, with no fabricated trial phases, enrollments, durability, or regulatory approvals, and strictly standalone without external compound-atlas coupling. Static GitHub Pages files (docs/index.html, docs/atlas.js, docs/data/vdphl01.json, docs/data/trial-record.schema.json) remain untouched. All weekly task hours are synthetic and illustrative, capabilities remains empty ([]), and the 2 empirical longevity_links remain strictly literature_evidence_only (E3_in_vivo_model and E2_target_engagement; 0 E4) with owner_review_status set to pending. All 8 additive virtual_cell_tool_hooks point to schema-validated offline_dry_run_fixture JSONs strictly capped at in_silico_or_synthetic_only (wet_lab_validation_required=true, clinical_or_therapeutic_authorized=false) and never elevate empirical E1-E4 links. BG-001..015 remain UNRESOLVED, sustainability remains not_assessed, physical_flight_ready remains false, and habitability_assessed remains false. No flight, clinical, dental, wet-lab protocol, therapeutic, habitation, life-support, agronomic, fabrication, or construction readiness is claimed.",
    tasks: [
      {
        task_id: "anagen:automated-trial-schema-and-atlas-provenance-check",
        title: "Automated trial-record schema, pre-2027 refresh preflight, and static atlas provenance check",
        zone_id: ZONE_ID,
        site_ids: [...CREWED_RESEARCH_SITES],
        required_skills: ["data_review_evidence"],
        safety_class: "S0_software_only",
        hours_per_week: "1",
        status: "evidence_only",
        source_ref: "scripts/review-refresh-checklist.mjs",
        longevity_hallmarks: ["stem_cell_exhaustion", "altered_intercellular_communication"],
      },
      {
        task_id: "anagen:human-registry-and-reconstitution-curation-review",
        title:
          "Human clinical-trial registry and mini-organ reconstitution-frontier curation review",
        zone_id: ZONE_ID,
        site_ids: [...CREWED_RESEARCH_SITES],
        required_skills: ["data_review_evidence"],
        safety_class: "S3_crew_judgement_only",
        hours_per_week: "1",
        status: "evidence_only",
        source_ref: "examples/settlement-007/owner-review-refresh-checklist.json",
        longevity_hallmarks: ["stem_cell_exhaustion", "altered_intercellular_communication"],
      },
    ],
    capabilities: [],
    longevity_links: [
      {
        link_id: "anagen:mini-organ-regeneration-stem-cell-exhaustion",
        hallmarks: ["stem_cell_exhaustion"],
        approach: "cell_replacement",
        evidence_level: "literature_evidence_only",
        evidence_depth: "E3_in_vivo_model",
        owner_review_status: "pending",
        description:
          "Literature and clinical-registry map of hair-follicle and tooth mini-organ regeneration and epithelial-mesenchymal germ reconstitution (cataloging preclinical rodent cycling follicle and tooth germ studies alongside the 2026-12-02 ClinicalTrials.gov v2 snapshot for NCT05910450, NCT05914805, NCT06724614, and NCT06972264 and the pre-2027 owner refresh checklist in examples/settlement-007/owner-review-refresh-checklist.json — tracking both the 2026-12-27 deadline for 21 docs/atlas.js entries reviewed 2026-09-28 and the 2027-01-01 deadline for docs/data/vdphl01.json reviewed 2026-10-03 — without inventing trial phases, enrollments, durability, or regulatory approvals; owner review remains pending). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/registry-check-2026-12-02.md",
      },
      {
        link_id: "anagen:follicular-niche-signaling-intercellular-communication",
        hallmarks: ["altered_intercellular_communication"],
        approach: "tissue_engineering",
        evidence_level: "literature_evidence_only",
        evidence_depth: "E2_target_engagement",
        owner_review_status: "pending",
        description:
          "Literature and structured trial-record map of epithelial-mesenchymal niche signaling and anti-androgen, Wnt, JAK-STAT, metabolic, and vasodilatory hair-follicle pathway trials cataloged in the untouched static atlas (anchored by schema-backed docs/data/vdphl01.json alongside scripts/review-refresh-checklist.mjs offline preflight candidate validation ahead of the 2027-01-01 90-day staleness boundary; owner review remains pending). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/data/vdphl01.json",
      },
    ],
    longevity_note:
      "Literature-evidence-only map under the López-Otín et al. (2023) hallmarks framework preserving two empirical hallmarks supported by anagen's untouched static hair-follicle and tooth regeneration atlas: stem_cell_exhaustion (cell_replacement, E3_in_vivo_model, owner_review_status=pending) and altered_intercellular_communication (tissue_engineering, E2_target_engagement, owner_review_status=pending; 0 E4). Paired with pre-2027 refresh tracking (examples/settlement-007/owner-review-refresh-checklist.json covering both 2026-12-27 and 2027-01-01 deadlines plus offline --validate-candidate preflight). All 8 additive virtual_cell_tool_hooks under examples/settlement-007/virtual-cell-fixtures/ (cellgemma, arc-state-st, arc-state-se, arc-stack, tahoe-x1, luna, c2s-scale, omtx) stay strictly in_silico_or_synthetic_only (offline_dry_run_fixture), carry the Zhao 2025 single-donor caveat, and never elevate or count toward empirical E1-E4 longevity_links.",
    virtual_cell_tool_hooks: virtualCellToolHooks,
    gates: [
      "AI-assisted personal hobby and learning project (agent-run settlement-007 emission; owner S3 review remains pending; examples/settlement-007/owner-review-refresh-checklist.json carries authorizing=false and human_owner_approval_required=true); all weekly task hours are synthetic illustrative assumptions for operations bookkeeping only.",
      "Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a clinical protocol, clinic directory, or treatment stack; no trial phase, enrollment, durability, or regulatory approval is fabricated or upgraded.",
      "Static GitHub Pages reader (docs/index.html, docs/atlas.js, docs/data/vdphl01.json, docs/data/trial-record.schema.json) remains completely untouched; examples/settlement-007/owner-review-refresh-checklist.json tracks both upcoming 90-day staleness deadlines (2026-12-27 with 25 days remaining for 21 docs/atlas.js entries reviewed 2026-09-28, and 2027-01-01 with 30 days remaining for docs/data/vdphl01.json reviewed 2026-10-03) plus offline --validate-candidate preflight checks across NCT05910450, NCT05914805, NCT06724614, and NCT06972264.",
      "Strictly standalone hair-follicle and tooth regeneration repository scope; zero external compound-atlas coupling and zero dependencies on any retired settlement-004 repository.",
      "All 8 virtual_cell_tool_hooks (cellgemma, arc-state-st, arc-state-se, arc-stack, tahoe-x1, luna, c2s-scale, omtx) carry adapter_status='offline_dry_run_fixture', evidence_depth_cap='in_silico_or_synthetic_only', wet_lab_validation_required=true, and clinical_or_therapeutic_authorized=false; anchored to the 18 hair-follicle markers and Zhao 2025 single-elderly-donor caveat without ever elevating empirical E1-E4 longevity_links.",
      "anagen contributes capabilities=[] and relies on external software_agent or crew capacity (S0_software_only) and human crew authority (S3_crew_judgement_only) across the 7 crewed research sites; uncrewed satellite-platform and terrestrial farm field site earth-surface-rural-florida are excluded.",
      "BG-001..015 remain UNRESOLVED (human authority required; constructionBlocked=true, nonHabitable=true); sustainability remains not_assessed across all 9 settlement-007 sites; deep-space-ship enters comparative_transit_ledger bookkeeping only with physical_flight_ready=false and habitability_assessed=false.",
    ],
    dependencies: [
      {
        on_repo: "habitat-resource-sandbox",
        reason:
          "Provides the canonical settlement-operations-scenario/5 9-site and 14-active-repo contract (examples/settlement-007/scenario.json, primary tie-break policy prefer_non_humanoid_stationary_first, virtual_cell_adapter_statuses vocabulary), vendored validator (scripts/settlement_007_contract.py), and crew performer capacities required for S3_crew_judgement_only clinical-registry and reconstitution-frontier curation review across the 7 crewed research sites.",
      },
      {
        on_repo: "regen-workbench",
        reason:
          "Provides the medical-research zone S0_software_only evidence-desk software-agent capacity for automated schema, provenance, and freshness audits and live offline virtual-cell request schema validation (tools/regen_virtual_cells.py and tools/regen_cellgemma.py across all 8 offline_dry_run_fixture hair-follicle files; strictly in_silico_or_synthetic_only and separate from clinical hair-regrowth evidence).",
      },
    ],
  };

  return canonicalizeContribution(contribution);
}

export function emitAnagenSettlement007({
  scenarioPath = DEFAULT_SCENARIO_PATH,
  outPath = DEFAULT_OUT_PATH,
  fixturesDir = DEFAULT_FIXTURES_DIR,
} = {}) {
  const fixtures = buildAnagenVirtualCellFixtures();
  assertSafeOutputPath(fixturesDir);
  mkdirSync(fixturesDir, { recursive: true });
  const writtenFixtures = [];
  for (const fx of fixtures) {
    const target = join(fixturesDir, fx.filename);
    assertSafeOutputPath(target);
    writeFileSync(target, fx.bytes);
    writtenFixtures.push({
      adapter_id: fx.adapter_id,
      bytes: fx.byte_length,
      filename: fx.filename,
      path: target,
      schema_version: fx.schema_version,
      sha256: fx.sha256,
    });
  }

  const contribution = buildAnagenContribution(scenarioPath);
  const contribPayload = canonicalJsonBytes(contribution);
  assertSafeOutputPath(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, contribPayload);

  return {
    contribution,
    contributionBytes: contribPayload.length,
    contributionOutPath: outPath,
    contributionSha256: sha256Bytes(contribPayload),
    fixtures: writtenFixtures,
  };
}

export function parseCliArgs(argv) {
  let scenarioPath = DEFAULT_SCENARIO_PATH;
  let outPath = DEFAULT_OUT_PATH;
  let fixturesDir = DEFAULT_FIXTURES_DIR;
  let checkOnly = false;
  const seen = new Set();

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      if (seen.has("--check")) throw new Error("duplicate argument: --check");
      seen.add("--check");
      checkOnly = true;
    } else if (arg === "--scenario") {
      if (seen.has("--scenario")) throw new Error("duplicate argument: --scenario");
      seen.add("--scenario");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) throw new Error("--scenario requires a path argument");
      scenarioPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--scenario=")) {
      if (seen.has("--scenario")) throw new Error("duplicate argument: --scenario");
      seen.add("--scenario");
      scenarioPath = resolve(arg.slice("--scenario=".length));
    } else if (arg === "--out") {
      if (seen.has("--out")) throw new Error("duplicate argument: --out");
      seen.add("--out");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) throw new Error("--out requires a path argument");
      outPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--out=")) {
      if (seen.has("--out")) throw new Error("duplicate argument: --out");
      seen.add("--out");
      outPath = resolve(arg.slice("--out=".length));
    } else if (arg === "--fixtures-dir") {
      if (seen.has("--fixtures-dir")) throw new Error("duplicate argument: --fixtures-dir");
      seen.add("--fixtures-dir");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--fixtures-dir requires a path argument");
      }
      fixturesDir = resolve(next);
      i += 1;
    } else if (arg.startsWith("--fixtures-dir=")) {
      if (seen.has("--fixtures-dir")) throw new Error("duplicate argument: --fixtures-dir");
      seen.add("--fixtures-dir");
      fixturesDir = resolve(arg.slice("--fixtures-dir=".length));
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  return { checkOnly, fixturesDir, outPath, scenarioPath };
}

function main(argv = process.argv.slice(2)) {
  const { checkOnly, fixturesDir, outPath, scenarioPath } = parseCliArgs(argv);
  if (checkOnly) {
    const fixtures = buildAnagenVirtualCellFixtures();
    for (const fx of fixtures) {
      const target = join(fixturesDir, fx.filename);
      const committed = readFileSync(target);
      if (!fx.bytes.equals(committed)) {
        console.error(
          `DRIFT: ${target} differs from re-emitted bytes (committed=${sha256Bytes(committed)}, rebuilt=${fx.sha256})`,
        );
        process.exitCode = 2;
        return;
      }
    }
    const contribution = buildAnagenContribution(scenarioPath);
    const rebuiltContrib = canonicalJsonBytes(contribution);
    const committedContrib = readFileSync(outPath);
    if (!rebuiltContrib.equals(committedContrib)) {
      console.error(
        `DRIFT: ${outPath} differs from re-emitted bytes (committed=${sha256Bytes(committedContrib)}, rebuilt=${sha256Bytes(rebuiltContrib)})`,
      );
      process.exitCode = 2;
      return;
    }
    console.log(
      `OK: contribution=${sha256Bytes(committedContrib)} (${committedContrib.length} bytes), fixtures=${fixtures.length}`,
    );
    return;
  }

  const result = emitAnagenSettlement007({ fixturesDir, outPath, scenarioPath });
  for (const fx of result.fixtures) {
    console.log(`Wrote ${fx.filename} (${fx.bytes} bytes, sha256=${fx.sha256})`);
  }
  console.log(
    `Wrote ${result.contributionOutPath} (${result.contributionBytes} bytes, sha256=${result.contributionSha256})`,
  );
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
  }
}

if (isMainModule()) {
  try {
    main();
  } catch (error) {
    console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
  }
}

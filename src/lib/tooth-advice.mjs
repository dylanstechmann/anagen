/** @typedef {"ok" | "crazed" | "gone"} EnamelState */
/** @typedef {"vital" | "dead" | "na"} PulpState */
/** @typedef {"ok" | "dry" | "gone"} PdlState */
/** @typedef {"ok" | "fracture" | "necrotic"} BoneState */
/** @typedef {"ok" | "recede" | "scar"} GingivaState */

/**
 * @typedef {{
 *   enamel: EnamelState,
 *   pulp: PulpState,
 *   pdl: PdlState,
 *   bone: BoneState,
 *   gingiva: GingivaState,
 * }} ToothState
 */

/**
 * @typedef {{
 *   title: string,
 *   body: string,
 *   path: string,
 *   germ: string,
 *   original: string,
 * }} ToothAdvice
 */

/**
 * Derive a teaching sequence from the five selected tooth/socket tissue states.
 * Frame constraints (necrotic bone, fractured socket, gingival burn scar) take
 * priority over organ-level choices, and missing-tooth states handle PDL/enamel
 * mismatches and gingival recession explicitly.
 *
 * @param {ToothState} s
 * @returns {ToothAdvice}
 */
export function adviseTooth(s) {
  if (s.bone === "necrotic") {
    return {
      title: "Rebuild the nest first",
      body: "Thermal necrosis of alveolar bone is a contraindication for a germ, an implant, and a daydream. Debride, wait for living bone, regenerate the ridge, then talk about organs. A germ in dead bone does not erupt. It sequesters.",
      path: "Bone → gingiva → germ or implant",
      germ: "Blocked",
      original: s.pulp === "na" ? "None" : "Unlikely",
    };
  }

  if (s.bone === "fracture" || s.gingiva === "scar") {
    const frameIssues = [];
    if (s.bone === "fracture") {
      frameIssues.push("fractured sockets need reduction, stabilization, and healing time");
    }
    if (s.gingiva === "scar") {
      frameIssues.push("a gingival burn scar needs assessment of blood supply and the soft-tissue seal");
    }
    const toothIntact = s.enamel === "ok" && s.pulp === "vital" && s.pdl === "ok";
    const organNote =
      s.pulp === "na"
        ? "With the tooth absent, germ reconstitution or an implant waits until the bone and soft-tissue bed is viable."
        : toothIntact
          ? "The tooth organ itself is intact; stabilizing and restoring the surrounding bone and gingival frame protects the original tooth without needing replacement."
          : s.pdl === "ok"
            ? "Stabilizing the frame preserves a chance to rescue the remaining root and living PDL."
            : "Once the frame is rebuilt, damaged PDL or root structure moves the organ plan toward autotransplant, germ reconstitution, or implant.";

    return {
      title: "Sequence the frame first",
      body: `Gingiva and bone set the order: ${frameIssues.join("; ")}. ${organNote} Alignment is orthodontics after whatever sits in the socket has stable roots.`,
      path:
        s.pulp === "na"
          ? "Frame (bone, gingiva) → replacement (autotransplant, germ, implant) → bite"
          : toothIntact
            ? "Frame (bone, gingiva) → protect original tooth → ortho only if the bite drifted"
            : "Frame (bone, gingiva) → organ (rescue, autotransplant, germ, implant) → bite",
      germ: toothIntact ? "Not indicated" : "After the nest",
      original:
        s.pulp === "na"
          ? "None"
          : toothIntact
            ? "Intact (protect after frame care)"
            : "Partial",
    };
  }

  if (s.pulp === "na") {
    const notes = [];
    if (s.pdl === "ok" || s.enamel !== "gone") {
      notes.push(
        "Contradictory inputs flagged: 'No tooth' was selected alongside an existing crown or living PDL; treating this scenario as an empty socket.",
      );
    }
    notes.push(
      "The nest is empty and the bone is alive. An implant will chew. A bioengineered germ is how you get a periodontal ligament, proprioception, and a tooth that can still be moved. A vat-grown mineralized tooth is a custom screw. USAG-1 antibody is only in play if a latent third-dentition bud still exists at that address — unlikely after trauma destroyed the site.",
    );
    if (s.gingiva === "recede") {
      notes.push("Receded gingiva still requires soft-tissue augmentation to seal the socket margin.");
    }
    return {
      title: "Germ, not a finished tooth",
      body: notes.join(" "),
      path:
        s.gingiva === "recede"
          ? "Soft-tissue graft → germ transplant (research) or implant (clinic) or autotransplant if a donor molar exists"
          : "Soft-tissue frame → germ transplant (research) or implant (clinic) or autotransplant if a donor molar exists",
      germ: "The research path",
      original: "None (tooth absent)",
    };
  }

  const qualifiers = [];
  if (s.enamel === "gone") {
    qualifiers.push("With the crown gone, post/core and prosthetic coverage are needed if sound root structure remains.");
  }
  if (s.gingiva === "recede") {
    qualifiers.push("Gingival recession needs root-coverage grafting or periodontal attachment therapy alongside organ care.");
  }
  const qualifierSuffix = qualifiers.length ? ` ${qualifiers.join(" ")}` : "";

  if (s.pdl === "ok") {
    if (s.pulp === "vital" && s.enamel === "ok") {
      return {
        title: "Keep and protect the original organ",
        body: `Enamel, vital pulp, living periodontal ligament, and alveolar bone are intact. No endodontic treatment, crown replacement, or bioengineered germ is indicated; focus on conservative protection and monitoring.${qualifierSuffix}`,
        path:
          s.gingiva === "recede"
            ? "Periodontal care / root-coverage graft → conservative monitoring → ortho only if the bite drifted"
            : "Conservative protection and monitoring → ortho only if the bite drifted",
        germ: "Not indicated",
        original: "Intact",
      };
    }
    const needsEndo = s.pulp === "dead";
    const needsCrown = s.enamel !== "ok";
    const steps = [];
    if (needsEndo) steps.push("Endo / regenerative pulp");
    else steps.push("Vital pulp protection");
    if (s.gingiva === "recede") steps.push("periodontal graft");
    if (needsCrown) steps.push("crown / restoration");
    steps.push("ortho if the bite drifted");
    return {
      title: "Rescue the original organ",
      body: `The tooth is still an organ. If the pulp is vital, protect it. If not, endodontics or regenerative pulp keeps the root and the ligament. Crowns and composites fake enamel. That is not failure — enamel never was alive.${qualifierSuffix}`,
      path: steps.join(" → "),
      germ: "Not indicated",
      original: needsCrown ? "Possible, minus enamel" : "Possible, intact crown",
    };
  }

  if (s.pdl === "dry") {
    return {
      title: "Ligament is the clock",
      body: `Avulsion with a dried PDL often ends in ankylosis and replacement resorption. Reimplantation can still be tried. Do not confuse a fused root with a restored organ. If the root is lost later, you are in the reconstitution queue — with a socket that may still be usable.${qualifierSuffix}`,
      path: "Urgent replant if the extra-oral time was short → watch for ankylosis → germ or autotransplant if the root fails",
      germ: "Later, if the socket lives",
      original: "Time-limited",
    };
  }

  return {
    title: "Ligament destroyed — plan replacement or reconstitution",
    body: `The socket bone is intact. With a destroyed PDL, a dentist can assess whether any remaining attachment can support the root. Studies of PDL cell sheets have focused on periodontal defects around existing roots. If the root is lost, autotransplantation and an osseointegrated implant are replacement options in suitable cases. Bioengineered tooth germs remain research.${qualifierSuffix}`,
    path: "Assess residual attachment → evaluate whether the root can be preserved or needs replacement",
    germ: "Candidate if root is lost",
    original: "Unlikely without PDL",
  };
}

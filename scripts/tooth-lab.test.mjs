import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { adviseTooth } from "../src/lib/tooth-advice.mjs";

const root = process.cwd();

test("bone: 'necrotic' always blocks germ/implant and requires rebuilding the nest first", () => {
  for (const pdl of ["ok", "dry", "gone"]) {
    for (const gingiva of ["ok", "recede", "scar"]) {
      for (const pulp of ["vital", "dead", "na"]) {
        const res = adviseTooth({ enamel: "ok", pulp, pdl, bone: "necrotic", gingiva });
        assert.equal(res.title, "Rebuild the nest first");
        assert.equal(res.germ, "Blocked");
        assert.equal(res.original, pulp === "na" ? "None" : "Unlikely");
        assert.match(res.body, /Thermal necrosis/);
      }
    }
  }
});

test("bone: 'fracture' or gingiva: 'scar' sequences frame first without misclassifying tooth absence or healthy PDL", () => {
  const fracAbsent = adviseTooth({
    enamel: "gone",
    pulp: "na",
    pdl: "gone",
    bone: "fracture",
    gingiva: "ok",
  });
  assert.equal(fracAbsent.title, "Sequence the frame first");
  assert.equal(fracAbsent.germ, "After the nest");
  assert.equal(fracAbsent.original, "None");
  assert.match(fracAbsent.path, /replacement/);
  assert.doesNotMatch(fracAbsent.path, /rescue/);
  assert.match(fracAbsent.body, /fractured sockets/);
  assert.match(fracAbsent.body, /tooth absent/);

  const scarOkPdl = adviseTooth({
    enamel: "crazed",
    pulp: "dead",
    pdl: "ok",
    bone: "ok",
    gingiva: "scar",
  });
  assert.equal(scarOkPdl.title, "Sequence the frame first");
  assert.equal(scarOkPdl.original, "Partial");
  assert.match(scarOkPdl.body, /burn scar/);
  assert.match(scarOkPdl.body, /living PDL/);

  const bothFrame = adviseTooth({
    enamel: "gone",
    pulp: "dead",
    pdl: "dry",
    bone: "fracture",
    gingiva: "scar",
  });
  assert.match(bothFrame.body, /fractured sockets/);
  assert.match(bothFrame.body, /burn scar/);
  assert.match(bothFrame.body, /damaged PDL/);

  // Intact tooth organ with gingival scar or socket fracture must not suggest a bioengineered germ
  for (const frame of [
    { bone: "ok", gingiva: "scar" },
    { bone: "fracture", gingiva: "ok" },
  ]) {
    const intactFrame = adviseTooth({
      enamel: "ok",
      pulp: "vital",
      pdl: "ok",
      ...frame,
    });
    assert.equal(intactFrame.title, "Sequence the frame first");
    assert.equal(intactFrame.germ, "Not indicated");
    assert.equal(intactFrame.original, "Intact (protect after frame care)");
    assert.match(intactFrame.path, /protect original tooth/);
  }
});

test("pulp: 'na' handles empty socket, contradictory pdl/enamel inputs, and gingival recession", () => {
  const cleanAbsent = adviseTooth({
    enamel: "gone",
    pulp: "na",
    pdl: "gone",
    bone: "ok",
    gingiva: "ok",
  });
  assert.equal(cleanAbsent.title, "Germ, not a finished tooth");
  assert.equal(cleanAbsent.germ, "The research path");
  assert.equal(cleanAbsent.original, "None (tooth absent)");
  assert.doesNotMatch(cleanAbsent.body, /Contradictory inputs flagged/);

  const contradictoryPdl = adviseTooth({
    enamel: "gone",
    pulp: "na",
    pdl: "ok",
    bone: "ok",
    gingiva: "ok",
  });
  assert.equal(contradictoryPdl.title, "Germ, not a finished tooth");
  assert.match(contradictoryPdl.body, /Contradictory inputs flagged/);

  const contradictoryEnamel = adviseTooth({
    enamel: "ok",
    pulp: "na",
    pdl: "gone",
    bone: "ok",
    gingiva: "recede",
  });
  assert.equal(contradictoryEnamel.title, "Germ, not a finished tooth");
  assert.match(contradictoryEnamel.body, /Contradictory inputs flagged/);
  assert.match(contradictoryEnamel.body, /Receded gingiva/);
  assert.match(contradictoryEnamel.path, /^Soft-tissue graft/);
});

test("pdl: 'gone' with healthy bone and gingiva routes to explicit PDL-destroyed branch (never frame-scar fallback)", () => {
  const res = adviseTooth({
    enamel: "crazed",
    pulp: "dead",
    pdl: "gone",
    bone: "ok",
    gingiva: "ok",
  });
  assert.equal(res.title, "Ligament destroyed — plan replacement or reconstitution");
  assert.equal(res.germ, "Candidate if root is lost");
  assert.equal(res.original, "Unlikely without PDL");
  assert.match(res.body, /destroyed PDL/);
  assert.doesNotMatch(res.body, /burn scar|fractured/i);
});

test("pdl: 'dry' and pdl: 'ok' handle enamel: 'gone' and gingiva: 'recede' qualifiers", () => {
  const dryRecede = adviseTooth({
    enamel: "gone",
    pulp: "dead",
    pdl: "dry",
    bone: "ok",
    gingiva: "recede",
  });
  assert.equal(dryRecede.title, "Ligament is the clock");
  assert.match(dryRecede.body, /post\/core and prosthetic coverage/);
  assert.match(dryRecede.body, /Gingival recession/);

  const okIntact = adviseTooth({
    enamel: "ok",
    pulp: "vital",
    pdl: "ok",
    bone: "ok",
    gingiva: "ok",
  });
  assert.equal(okIntact.title, "Keep and protect the original organ");
  assert.equal(okIntact.germ, "Not indicated");
  assert.equal(okIntact.original, "Intact");
  assert.doesNotMatch(okIntact.path, /Endo|crown/i);

  const okClean = adviseTooth({
    enamel: "crazed",
    pulp: "vital",
    pdl: "ok",
    bone: "ok",
    gingiva: "ok",
  });
  assert.equal(okClean.title, "Rescue the original organ");
  assert.equal(okClean.germ, "Not indicated");
  assert.match(okClean.path, /Vital pulp protection/);
  assert.match(okClean.path, /crown \/ restoration/);

  const okRecedeGone = adviseTooth({
    enamel: "gone",
    pulp: "dead",
    pdl: "ok",
    bone: "ok",
    gingiva: "recede",
  });
  assert.equal(okRecedeGone.title, "Rescue the original organ");
  assert.match(okRecedeGone.path, /Endo \/ regenerative pulp/);
  assert.match(okRecedeGone.path, /periodontal graft/);
  assert.match(okRecedeGone.body, /post\/core and prosthetic coverage/);
  assert.match(okRecedeGone.body, /Gingival recession/);
});

test("all 243 tissue combinations produce complete advice without throwing, and ToothLab uses adviseTooth", () => {
  const enamels = ["ok", "crazed", "gone"];
  const pulps = ["vital", "dead", "na"];
  const pdls = ["ok", "dry", "gone"];
  const bones = ["ok", "fracture", "necrotic"];
  const gingivas = ["ok", "recede", "scar"];

  let count = 0;
  for (const enamel of enamels) {
    for (const pulp of pulps) {
      for (const pdl of pdls) {
        for (const bone of bones) {
          for (const gingiva of gingivas) {
            const res = adviseTooth({ enamel, pulp, pdl, bone, gingiva });
            assert.ok(typeof res.title === "string" && res.title.length > 0);
            assert.ok(typeof res.body === "string" && res.body.length > 0);
            assert.ok(typeof res.path === "string" && res.path.length > 0);
            assert.ok(typeof res.germ === "string" && res.germ.length > 0);
            assert.ok(typeof res.original === "string" && res.original.length > 0);
            count += 1;
          }
        }
      }
    }
  }
  assert.equal(count, 243);

  const labTsx = readFileSync(join(root, "src/components/tooth-lab.tsx"), "utf8");
  assert.match(labTsx, /from "@\/lib\/tooth-advice\.mjs"/);
  assert.match(labTsx, /aria-pressed=\{state\[key\] === opt\.id\}/);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import vm from "node:vm";
import { adviseTooth as srcAdviseTooth } from "../src/lib/tooth-advice.mjs";

const root = process.cwd();
const html = readFileSync(join(root, "docs/index.html"), "utf8");
const js = readFileSync(join(root, "docs/atlas.js"), "utf8");
const dataTs = readFileSync(join(root, "src/lib/data.ts"), "utf8");
const toothDataTs = readFileSync(join(root, "src/lib/tooth-data.ts"), "utf8");
const vdphl01 = JSON.parse(readFileSync(join(root, "docs/data/vdphl01.json"), "utf8"));
const topicalMinoxidil = JSON.parse(
  readFileSync(join(root, "docs/data/topical-minoxidil.json"), "utf8"),
);
const oralFinasteride = JSON.parse(
  readFileSync(join(root, "docs/data/oral-finasteride.json"), "utf8"),
);
const oralMinoxidil = JSON.parse(readFileSync(join(root, "docs/data/oral-minoxidil.json"), "utf8"));
const dutasteride = JSON.parse(readFileSync(join(root, "docs/data/dutasteride.json"), "utf8"));
const topicalFinasteride = JSON.parse(
  readFileSync(join(root, "docs/data/topical-finasteride.json"), "utf8"),
);
const microneedling = JSON.parse(readFileSync(join(root, "docs/data/microneedling.json"), "utf8"));
const clascoterone = JSON.parse(readFileSync(join(root, "docs/data/clascoterone.json"), "utf8"));
const cccaWoundPilot = JSON.parse(
  readFileSync(join(root, "docs/data/ccca-wound-pilot.json"), "utf8"),
);
const pp405 = JSON.parse(readFileSync(join(root, "docs/data/pp405.json"), "utf8"));
const hmi115 = JSON.parse(readFileSync(join(root, "docs/data/hmi-115.json"), "utf8"));
const abs201 = JSON.parse(readFileSync(join(root, "docs/data/abs-201.json"), "utf8"));
const epi001 = JSON.parse(readFileSync(join(root, "docs/data/epi-001.json"), "utf8"));
const kx826 = JSON.parse(readFileSync(join(root, "docs/data/kx-826.json"), "utf8"));
const gt20029 = JSON.parse(readFileSync(join(root, "docs/data/gt20029.json"), "utf8"));
const olx72021 = JSON.parse(readFileSync(join(root, "docs/data/olx72021.json"), "utf8"));
const rls1496 = JSON.parse(readFileSync(join(root, "docs/data/rls-1496.json"), "utf8"));
const tdm105795 = JSON.parse(readFileSync(join(root, "docs/data/tdm-105795.json"), "utf8"));
const amp303 = JSON.parse(readFileSync(join(root, "docs/data/amp-303.json"), "utf8"));
const et02 = JSON.parse(readFileSync(join(root, "docs/data/et-02.json"), "utf8"));
const sdscCellTherapy = JSON.parse(
  readFileSync(join(root, "docs/data/sdsc-cell-therapy.json"), "utf8"),
);
const wihn = JSON.parse(readFileSync(join(root, "docs/data/wihn.json"), "utf8"));
const trg035 = JSON.parse(readFileSync(join(root, "docs/data/trg035.json"), "utf8"));
const regroth = JSON.parse(readFileSync(join(root, "docs/data/regroth.json"), "utf8"));
const cellSheets = JSON.parse(readFileSync(join(root, "docs/data/pdl-cell-sheets.json"), "utf8"));
const ligamentImplant = JSON.parse(
  readFileSync(join(root, "docs/data/pdl-integrated-implant.json"), "utf8"),
);
const hairTransplant = JSON.parse(
  readFileSync(join(root, "docs/programs/hair-transplant.json"), "utf8"),
);
const organtech = JSON.parse(readFileSync(join(root, "docs/programs/organtech.json"), "utf8"));
const toothGerm = JSON.parse(
  readFileSync(join(root, "docs/programs/bioengineered-tooth-germ.json"), "utf8"),
);
const toothOrganoid = JSON.parse(
  readFileSync(join(root, "docs/programs/ipsc-tooth-organoid.json"), "utf8"),
);
const autotransplant = JSON.parse(
  readFileSync(join(root, "docs/programs/tooth-autotransplantation.json"), "utf8"),
);
const orthodonticRetention = JSON.parse(
  readFileSync(join(root, "docs/programs/orthodontic-retention.json"), "utf8"),
);
const periodontalRegen = JSON.parse(
  readFileSync(join(root, "docs/programs/periodontal-regeneration.json"), "utf8"),
);
const conventionalImplant = JSON.parse(
  readFileSync(join(root, "docs/programs/conventional-dental-implant.json"), "utf8"),
);
const ipscOrganoid = JSON.parse(
  readFileSync(join(root, "docs/programs/ipsc-organoid.json"), "utf8"),
);

/** Fake fetch for the shared records. `overrides` swaps a file's payload; null makes it a 404. */
function recordFetch(overrides = {}) {
  const payloads = {
    "vdphl01.json": vdphl01,
    "topical-minoxidil.json": topicalMinoxidil,
    "oral-finasteride.json": oralFinasteride,
    "oral-minoxidil.json": oralMinoxidil,
    "dutasteride.json": dutasteride,
    "topical-finasteride.json": topicalFinasteride,
    "microneedling.json": microneedling,
    "hair-transplant.json": hairTransplant,
    "clascoterone.json": clascoterone,
    "ccca-wound-pilot.json": cccaWoundPilot,
    "pp405.json": pp405,
    "hmi-115.json": hmi115,
    "abs-201.json": abs201,
    "epi-001.json": epi001,
    "kx-826.json": kx826,
    "gt20029.json": gt20029,
    "olx72021.json": olx72021,
    "rls-1496.json": rls1496,
    "tdm-105795.json": tdm105795,
    "amp-303.json": amp303,
    "et-02.json": et02,
    "sdsc-cell-therapy.json": sdscCellTherapy,
    "wihn.json": wihn,
    "trg035.json": trg035,
    "regroth.json": regroth,
    "pdl-cell-sheets.json": cellSheets,
    "pdl-integrated-implant.json": ligamentImplant,
    "organtech.json": organtech,
    "bioengineered-tooth-germ.json": toothGerm,
    "ipsc-tooth-organoid.json": toothOrganoid,
    "tooth-autotransplantation.json": autotransplant,
    "orthodontic-retention.json": orthodonticRetention,
    "periodontal-regeneration.json": periodontalRegen,
    "conventional-dental-implant.json": conventionalImplant,
    "ipsc-organoid.json": ipscOrganoid,
    ...overrides,
  };
  return async (url) => {
    const payload = payloads[String(url).split("/").at(-1)];
    return payload
      ? { ok: true, json: async () => payload }
      : { ok: false, status: 404, json: async () => ({}) };
  };
}
const trialSchema = JSON.parse(
  readFileSync(join(root, "docs/data/trial-record.schema.json"), "utf8"),
);

function createFakeDom() {
  const byId = new Map();
  const allElements = [];

  const doc = {
    activeElement: null,
    documentElement: { dataset: {} },
    createTextNode(text) {
      return {
        nodeType: 3,
        textContent: String(text ?? ""),
        parentElement: null,
      };
    },
    createElement(tag) {
      const el = makeElement(String(tag).toLowerCase());
      allElements.push(el);
      return el;
    },
    getElementById(id) {
      return byId.get(id) ?? null;
    },
    querySelector(selector) {
      return doc.documentElement._queryAll(selector, true)[0] ?? null;
    },
    querySelectorAll(selector) {
      return doc.documentElement._queryAll(selector, false);
    },
  };

  function makeClassList(el) {
    const set = new Set();
    const syncToAttr = () => {
      el._attrs.set("class", [...set].join(" "));
    };
    return {
      add(...tokens) {
        for (const t of tokens) if (t) set.add(t);
        syncToAttr();
      },
      remove(...tokens) {
        for (const t of tokens) set.delete(t);
        syncToAttr();
      },
      toggle(token, force) {
        if (force === undefined) {
          if (set.has(token)) set.delete(token);
          else set.add(token);
        } else if (force) {
          set.add(token);
        } else {
          set.delete(token);
        }
        syncToAttr();
        return set.has(token);
      },
      contains(token) {
        return set.has(token);
      },
      _resetFromString(cls) {
        set.clear();
        for (const part of String(cls || "").split(/\s+/)) {
          if (part) set.add(part);
        }
      },
    };
  }

  function makeDataset(el) {
    return new Proxy(
      {},
      {
        get(_target, prop) {
          if (typeof prop !== "string") return undefined;
          const attr = `data-${prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
          return el._attrs.get(attr);
        },
        set(_target, prop, value) {
          if (typeof prop !== "string") return false;
          const attr = `data-${prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
          el._attrs.set(attr, String(value));
          return true;
        },
      },
    );
  }

  function matchesSelector(el, selector) {
    if (selector === '[role="tab"]') return el._attrs.get("role") === "tab";
    if (selector === "[data-panel]") return el._attrs.has("data-panel");
    if (selector === 'meta[name="theme-color"]') {
      return el.tagName === "META" && el._attrs.get("name") === "theme-color";
    }
    if (selector.startsWith(".")) return el.classList.contains(selector.slice(1));
    if (selector.startsWith("#")) return el._attrs.get("id") === selector.slice(1);
    return el.tagName.toLowerCase() === selector.toLowerCase();
  }

  function makeElement(tag) {
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      _attrs: new Map(),
      _children: [],
      _listeners: new Map(),
      parentElement: null,
      style: {},
      value: "",
      get firstChild() {
        return el._children[0] ?? null;
      },
      get childNodes() {
        return el._children;
      },
      get children() {
        return el._children.filter((c) => c.nodeType === 1);
      },
      get id() {
        return el._attrs.get("id") ?? "";
      },
      set id(val) {
        if (val) {
          el._attrs.set("id", String(val));
          byId.set(String(val), el);
        }
      },
      get className() {
        return el._attrs.get("class") ?? "";
      },
      set className(val) {
        el._attrs.set("class", String(val));
        el.classList._resetFromString(val);
      },
      get textContent() {
        return el._children.map((c) => c.textContent).join("");
      },
      set textContent(val) {
        el._children.length = 0;
        if (val !== null && val !== undefined && String(val) !== "") {
          el.appendChild(doc.createTextNode(String(val)));
        }
      },
      get innerHTML() {
        throw new Error("innerHTML access is disallowed in safe DOM rendering");
      },
      set innerHTML(_val) {
        throw new Error("innerHTML assignment is disallowed in safe DOM rendering");
      },
      get outerHTML() {
        throw new Error("outerHTML access is disallowed in safe DOM rendering");
      },
      set outerHTML(_val) {
        throw new Error("outerHTML assignment is disallowed in safe DOM rendering");
      },
      insertAdjacentHTML() {
        throw new Error("insertAdjacentHTML is disallowed in safe DOM rendering");
      },
      setAttribute(name, val) {
        const strVal = String(val);
        el._attrs.set(name, strVal);
        if (name === "id") byId.set(strVal, el);
        if (name === "class") el.classList._resetFromString(strVal);
        if (name === "value") el.value = strVal;
      },
      getAttribute(name) {
        return el._attrs.has(name) ? el._attrs.get(name) : null;
      },
      removeAttribute(name) {
        el._attrs.delete(name);
      },
      hasAttribute(name) {
        return el._attrs.has(name);
      },
      appendChild(child) {
        if (child.nodeType === 1) child.parentElement = el;
        el._children.push(child);
        return child;
      },
      removeChild(child) {
        const idx = el._children.indexOf(child);
        if (idx !== -1) {
          el._children.splice(idx, 1);
          if (child.nodeType === 1) child.parentElement = null;
        }
        return child;
      },
      addEventListener(type, fn) {
        if (!el._listeners.has(type)) el._listeners.set(type, []);
        el._listeners.get(type).push(fn);
      },
      dispatchEvent(event) {
        const ev = {
          target: el,
          preventDefault() {},
          ...event,
        };
        let cur = el;
        while (cur) {
          const handlers = cur._listeners?.get(ev.type) ?? [];
          for (const h of handlers) h(ev);
          cur = cur.parentElement;
        }
      },
      focus() {
        doc.activeElement = el;
      },
      closest(selector) {
        let cur = el;
        while (cur && cur.nodeType === 1) {
          if (matchesSelector(cur, selector)) return cur;
          cur = cur.parentElement;
        }
        return null;
      },
      _queryAll(selector, firstOnly) {
        const out = [];
        const walk = (node) => {
          for (const child of node._children ?? []) {
            if (child.nodeType !== 1) continue;
            if (matchesSelector(child, selector)) {
              out.push(child);
              if (firstOnly) return;
            }
            walk(child);
            if (firstOnly && out.length) return;
          }
        };
        walk(el);
        return out;
      },
      querySelector(selector) {
        return el._queryAll(selector, true)[0] ?? null;
      },
      querySelectorAll(selector) {
        return el._queryAll(selector, false);
      },
    };
    el.classList = makeClassList(el);
    el.dataset = makeDataset(el);
    return el;
  }

  // Build skeleton matching docs/index.html
  const rootEl = makeElement("html");
  rootEl.dataset = {};
  doc.documentElement = rootEl;

  const head = makeElement("head");
  const themeMeta = makeElement("meta");
  themeMeta.setAttribute("name", "theme-color");
  themeMeta.setAttribute("content", "#09090b");
  head.appendChild(themeMeta);
  rootEl.appendChild(head);

  const body = makeElement("body");
  rootEl.appendChild(body);

  const add = (parent, tag, attrs = {}) => {
    const node = makeElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, v);
    }
    parent.appendChild(node);
    return node;
  };

  const themeToggle = add(body, "button", {
    id: "theme-toggle",
    type: "button",
    "aria-label": "Dark, switch to light theme",
  });
  add(themeToggle, "span", { id: "theme-icon" });
  add(themeToggle, "span", { id: "theme-text" });

  const organTabs = add(body, "div", { id: "organ-tabs", role: "tablist" });
  add(organTabs, "button", { id: "org-hair", class: "on", role: "tab", "aria-selected": "true" });
  add(organTabs, "button", { id: "org-tooth", role: "tab", "aria-selected": "false" });

  const hair = add(body, "div", { id: "hair" });
  add(hair, "div", { id: "hair-tabs", role: "tablist" });
  for (const [panelKey, childId] of [
    ["home", "hair-horizons"],
    ["stack", "hair-stack"],
    ["pipeline", "hair-pipe"],
    ["compare", "hair-compare"],
    ["biology", "hair-bio"],
    ["myths", "hair-myths"],
    ["bald", "hair-bald"],
    ["regen", "hair-regen"],
  ]) {
    const sec = add(hair, "section", {
      id: `hair-panel-${panelKey}`,
      "data-panel": panelKey,
      class: panelKey === "home" ? "" : "hidden",
    });
    if (panelKey === "home") add(sec, "p", { id: "hair-hero-kicker", class: "kicker" });
    if (panelKey === "regen") add(sec, "span", { id: "regen-review-copy" });
    add(sec, "div", { id: childId });
  }
  const labSec = add(hair, "section", {
    id: "hair-panel-lab",
    "data-panel": "lab",
    class: "hidden",
  });
  const nw = add(labSec, "input", { id: "nw", type: "range", min: "1", max: "7", value: "3" });
  nw.value = "3";
  add(labSec, "span", { id: "nw-label" });
  add(labSec, "i", { id: "bar-vis" });
  add(labSec, "i", { id: "bar-dorm" });
  add(labSec, "p", { id: "lab-copy" });

  const tooth = add(body, "div", { id: "tooth", class: "hidden" });
  add(tooth, "div", { id: "tooth-tabs", role: "tablist" });
  for (const [panelKey, childId] of [
    ["home", "tooth-horizons"],
    ["methods", "tooth-methods"],
    ["stack", "tooth-stack"],
    ["pipeline", "tooth-pipe"],
    ["compare", "tooth-compare"],
    ["organ", "tooth-org"],
    ["lab", "tooth-lab"],
    ["trauma", "tooth-trauma"],
  ]) {
    const sec = add(tooth, "section", {
      id: `tooth-panel-${panelKey}`,
      "data-panel": panelKey,
      class: panelKey === "home" ? "" : "hidden",
    });
    if (panelKey === "home") add(sec, "p", { id: "tooth-hero-kicker", class: "kicker" });
    add(sec, "div", { id: childId });
  }

  const evidenceHub = add(body, "section", { id: "evidence-hub", class: "evidence-hub" });
  add(evidenceHub, "div", { id: "evidence-hub-guides", class: "hub-grid hub-guides" });
  add(evidenceHub, "div", { id: "evidence-hub-analyses", class: "hub-grid hub-analyses" });

  add(body, "button", { id: "dock-top", type: "button" });

  return { doc, themeMeta };
}

function bootAtlas({ fetchImpl, savedTheme = null, prefersLight = false, initialHash = "" }) {
  const { doc, themeMeta } = createFakeDom();
  const storageMap = new Map();
  if (savedTheme !== null) storageMap.set("anagen_theme", savedTheme);

  const windowListeners = new Map();
  const locationObj = { hash: initialHash };
  const scrollCalls = [];

  const windowObj = {
    location: locationObj,
    matchMedia(query) {
      return {
        matches:
          (query === "(prefers-color-scheme: light)" && prefersLight) ||
          (query === "(prefers-reduced-motion: reduce)" && false),
      };
    },
    scrollTo(opts) {
      scrollCalls.push(opts);
    },
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of windowListeners.get(ev.type) ?? []) fn(ev);
    },
  };

  const activeTimers = new Map();
  let nextTimerId = 1;
  const warnings = [];
  const fakeSetTimeout = (fn, ms) => {
    const id = nextTimerId;
    nextTimerId += 1;
    activeTimers.set(id, { fn, ms });
    return id;
  };
  const fakeClearTimeout = (id) => {
    activeTimers.delete(id);
  };

  const sandbox = vm.createContext({
    document: doc,
    window: windowObj,
    location: locationObj,
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
    },
    URL,
    AbortController,
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    fetch: fetchImpl,
    console: {
      warn(...args) {
        warnings.push(args);
      },
      error() {},
      log() {},
    },
  });

  // docs/atlas.js has a single import.meta.url reference inside fetchJsonRecord
  const runnableJs = js.replace(/import\.meta\.url/g, '"https://anagen.example/atlas.js"');
  vm.runInContext(runnableJs, sandbox, { filename: "docs/atlas.js" });

  return {
    doc,
    themeMeta,
    storageMap,
    locationObj,
    windowObj,
    scrollCalls,
    activeTimers,
    warnings,
    testHooks: sandbox.__anagenTestHooks,
  };
}

function collectNodes(rootNode) {
  const nodes = [];
  const walk = (n) => {
    nodes.push(n);
    for (const child of n._children ?? []) walk(child);
  };
  walk(rootNode);
  return nodes;
}

test("docs/index.html runs synchronous pre-paint theme script and exposes PWA/a11y metadata", () => {
  assert.ok(html.includes('[data-theme="light"]'), "Missing light mode theme rules");
  assert.ok(html.includes("color-scheme: dark"), "Missing dark mode color scheme");
  assert.ok(html.includes('id="theme-toggle"'), "Missing #theme-toggle button");
  assert.ok(html.includes('id="hair-compare"'), "Missing #hair-compare container");
  assert.ok(html.includes('id="tooth-compare"'), "Missing #tooth-compare container");
  assert.ok(html.includes('rel="apple-touch-icon"'), "Missing apple-touch-icon");
  assert.ok(html.includes("scroll-padding-top:"), "Missing html scroll-padding-top");
  assert.ok(html.includes("scroll-padding-bottom:"), "Missing html scroll-padding-bottom");
  assert.ok(html.includes('id="lab-copy" aria-live="polite"'), "Missing aria-live on #lab-copy");

  const inlineScriptMatch = html.match(/<head>[\s\S]*?<script>([\s\S]*?)<\/script>/);
  assert.ok(inlineScriptMatch, "Missing synchronous pre-paint theme script in <head>");
  const inlineScript = inlineScriptMatch[1];

  for (const [saved, prefersLight, expectedTheme, expectedColor] of [
    ["light", false, "light", "#fafafa"],
    ["dark", true, "dark", "#09090b"],
    [null, true, "light", "#fafafa"],
    [null, false, "dark", "#09090b"],
  ]) {
    const { doc, themeMeta } = createFakeDom();
    const sandbox = vm.createContext({
      document: doc,
      localStorage: { getItem: () => saved },
      window: { matchMedia: () => ({ matches: prefersLight }) },
    });
    vm.runInContext(inlineScript, sandbox);
    assert.equal(doc.documentElement.dataset.theme, expectedTheme);
    assert.equal(themeMeta.getAttribute("content"), expectedColor);
  }
});

async function flushMicrotasks(rounds = 8) {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve();
  }
}

test("docs/atlas.js renders synchronously without blocking on fetch, hydrates on partial 404, and keeps Stage I <= 100%", async () => {
  assert.ok(!/^\s*await\s+fetch\(/m.test(js), "docs/atlas.js must not have top-level await fetch");

  const { doc, storageMap } = bootAtlas({
    fetchImpl: () => Promise.reject(new Error("offline file://")),
  });

  // Immediate synchronous render check before async fetch settles
  assert.equal(doc.getElementById("hair-horizons").children.length, 3);
  const stack = doc.getElementById("hair-stack");
  assert.equal(stack.children.length, 10);
  const needling = Array.from(stack.children).find((card) =>
    collectNodes(card).some((node) => node.tagName === "H2" && node.textContent === "Microneedling"),
  );
  assert.ok(needling);
  assert.match(needling.textContent, /mixed short-term results/);
  assert.match(needling.textContent, /245 women found no added benefit/);
  assert.ok(
    collectNodes(needling).some((node) =>
      node.tagName === "A" && node.getAttribute("href") === "https://pubmed.ncbi.nlm.nih.gov/42190753/",
    ),
  );
  assert.equal(doc.getElementById("hair-pipe").children.length, 17);
  assert.equal(doc.getElementById("hair-compare-grid").children.length, 2);
  assert.equal(doc.getElementById("tooth-compare-grid").children.length, 2);
  assert.equal(doc.getElementById("hair-bald").children.length, 7);
  assert.equal(doc.getElementById("hair-regen").children.length, 10);
  assert.equal(doc.getElementById("tooth-org").children.length, 7);
  assert.match(doc.getElementById("nw-label").textContent, /^III ·/);

  // initTheme must NOT write initial OS theme into localStorage before an explicit user click
  assert.equal(storageMap.has("anagen_theme"), false);

  // Stage 1 Norwood slider must preserve visible + dormant <= 100%
  const nw = doc.getElementById("nw");
  nw.value = "1";
  nw.dispatchEvent({ type: "input" });
  const visPct = Number.parseFloat(doc.getElementById("bar-vis").style.width);
  const dormPct = Number.parseFloat(doc.getElementById("bar-dorm").style.width);
  assert.ok(visPct + dormPct <= 100, `Stage I bars exceeded 100%: ${visPct}% + ${dormPct}%`);
  assert.match(nw.getAttribute("aria-valuetext"), /Stage I —/);

  // Card headings use h2 (no h1 -> h3 skip)
  const pipeHeadings = collectNodes(doc.getElementById("hair-pipe")).filter(
    (n) => n.tagName === "H2" || n.tagName === "H3",
  );
  assert.ok(pipeHeadings.length > 0 && pipeHeadings.every((n) => n.tagName === "H2"));

  await flushMicrotasks();

  const pipeNotice = doc.getElementById("hair-pipe").children[0];
  assert.equal(pipeNotice.getAttribute("role"), "status");
  assert.equal(pipeNotice.className, "notice");
  assert.match(pipeNotice.textContent, /bundled static summaries/i);

  const compareNotice = doc.getElementById("hair-compare-notice").children[0];
  assert.equal(compareNotice.getAttribute("role"), "status");
  assert.equal(compareNotice.className, "notice");
  assert.match(compareNotice.textContent, /bundled static summaries/i);

  // Partial 404: every other JSON file hydrates while 1 fails with a scoped notice
  const sentinelVdphl = structuredClone(vdphl01);
  sentinelVdphl.signal = "HYDRATED_PARTIAL_VDPHL01";
  const partialBoot = bootAtlas({
    fetchImpl: recordFetch({ "vdphl01.json": sentinelVdphl, "organtech.json": null }),
  });
  await flushMicrotasks();
  assert.equal(
    partialBoot.activeTimers.size,
    0,
    "all fetch timeout timers must be cleared on settle",
  );
  assert.match(partialBoot.doc.getElementById("hair-pipe").textContent, /HYDRATED_PARTIAL_VDPHL01/);
  const partialNotice = partialBoot.doc.getElementById("hair-compare-notice").children[0];
  assert.ok(partialNotice);
  assert.match(partialNotice.textContent, /organtech\.json/);

  // Hung fetch aborts when timeout fires, clears timers, logs failure reason, and renders notice
  let abortedCount = 0;
  const serveRecord = recordFetch();
  const hungBoot = bootAtlas({
    fetchImpl: (urlObj, init) => {
      if (String(urlObj).endsWith("vdphl01.json")) {
        return new Promise((_resolve, reject) => {
          init.signal.addEventListener("abort", () => {
            abortedCount += 1;
            const err = new Error("aborted by timeout");
            err.name = "AbortError";
            reject(err);
          });
        });
      }
      return serveRecord(urlObj);
    },
  });
  await flushMicrotasks();
  // Progressive hydration: the fast records are already hydrated while vdphl01 is still pending
  assert.match(
    hungBoot.doc.getElementById("hair-pipe").textContent,
    new RegExp(`Reviewed on ${clascoterone.review.date}`),
  );
  assert.equal(
    hungBoot.activeTimers.size,
    1,
    "one pending timeout timer should remain for hung fetch",
  );
  for (const timer of hungBoot.activeTimers.values()) timer.fn();
  await flushMicrotasks();
  assert.equal(abortedCount, 1);
  assert.equal(hungBoot.activeTimers.size, 0);
  assert.ok(hungBoot.warnings.length >= 1);
  assert.match(JSON.stringify(hungBoot.warnings), /aborted by timeout/);
  const hungPipeNotice = hungBoot.doc.getElementById("hair-pipe").children[0];
  assert.equal(hungPipeNotice.getAttribute("role"), "status");
  assert.match(hungPipeNotice.textContent, /vdphl01\.json/);
  const hungCompareNotice = hungBoot.doc.getElementById("hair-compare-notice").children[0];
  assert.equal(hungCompareNotice.getAttribute("role"), "status");
  assert.match(hungCompareNotice.textContent, /vdphl01\.json/);

  // Malformed HTTP 200 payload (missing id) must NOT mutate unlinked entries and must surface notice
  const bogusPayloadBoot = bootAtlas({
    fetchImpl: recordFetch({ "vdphl01.json": { name: "HIJACKED_UNLINKED", error: "gateway" } }),
  });
  await flushMicrotasks();
  assert.equal(
    bogusPayloadBoot.doc.getElementById("hair-pipe").textContent.includes("HIJACKED_UNLINKED"),
    false,
    "JSON payload without matching id must never overwrite unlinked entries",
  );
  assert.ok(bogusPayloadBoot.doc.getElementById("hair-compare-notice").children.length > 0);

  // Cross-record mismatched id (clascoterone payload returned at vdphl01.json URL) must NOT overwrite sibling card
  const crossRecordHijack = structuredClone(clascoterone);
  crossRecordHijack.signal = "CROSS_RECORD_HIJACK";
  const crossBoot = bootAtlas({
    fetchImpl: recordFetch({ "vdphl01.json": crossRecordHijack }),
  });
  await flushMicrotasks();
  assert.equal(
    crossBoot.doc.getElementById("hair-pipe").textContent.includes("CROSS_RECORD_HIJACK"),
    false,
    "mismatched record.id must not overwrite sibling card",
  );
  assert.match(crossBoot.doc.getElementById("hair-compare-notice").textContent, /vdphl01\.json/);
});

test("docs/atlas.js hydrates every shared JSON record, handles tabs, keyboard, hashchange, theme WCAG label, and Compare presets", async () => {
  const mVdphl01 = structuredClone(vdphl01);
  const mClasco = structuredClone(clascoterone);
  const mPp405 = structuredClone(pp405);
  const mHmi115 = structuredClone(hmi115);
  const mAbs201 = structuredClone(abs201);
  const mOrgan = structuredClone(organtech);
  mVdphl01.signal = "SENTINEL_VDPHL01_SIGNAL";
  mClasco.signal = "SENTINEL_CLASCOTERONE_SIGNAL";
  mPp405.signal = "SENTINEL_PP405_SIGNAL";
  mHmi115.signal = "SENTINEL_HMI115_SIGNAL";
  mAbs201.signal = "SENTINEL_ABS201_SIGNAL";
  mAbs201.comparison.evidence = "SENTINEL_ABS201_COMPARE";
  mOrgan.signal = "SENTINEL_ORGANTECH_SIGNAL";
  mOrgan.comparison.evidence = "SENTINEL_ORGANTECH_COMPARE";

  const { doc, themeMeta, storageMap, locationObj, windowObj } = bootAtlas({
    fetchImpl: recordFetch({
      "vdphl01.json": mVdphl01,
      "clascoterone.json": mClasco,
      "pp405.json": mPp405,
      "hmi-115.json": mHmi115,
      "abs-201.json": mAbs201,
      "organtech.json": mOrgan,
    }),
  });
  await flushMicrotasks();

  // Every hydrated record appears in Pipeline with zero error notices
  const pipeText = doc.getElementById("hair-pipe").textContent;
  assert.match(pipeText, /SENTINEL_VDPHL01_SIGNAL/);
  assert.match(pipeText, /SENTINEL_CLASCOTERONE_SIGNAL/);
  assert.match(pipeText, /SENTINEL_PP405_SIGNAL/);
  assert.match(pipeText, /SENTINEL_HMI115_SIGNAL/);
  assert.match(pipeText, /SENTINEL_ABS201_SIGNAL/);
  assert.match(pipeText, /SENTINEL_ORGANTECH_SIGNAL/);
  assert.equal(doc.getElementById("hair-compare-notice").children.length, 0);

  // Linked Compare cards omit Unverified and show hydrated content (including tsuji-germ -> organtech)
  const compareContainer = doc.getElementById("hair-compare");
  const presetButtons = compareContainer.querySelectorAll(".preset-btn");
  assert.equal(presetButtons[0].getAttribute("aria-pressed"), "true");
  assert.equal(presetButtons[1].getAttribute("aria-pressed"), "false");
  assert.doesNotMatch(doc.getElementById("hair-compare-grid").textContent, /Unverified/);

  presetButtons[1].dispatchEvent({ type: "click" });
  assert.equal(presetButtons[1].getAttribute("aria-pressed"), "true");
  assert.equal(presetButtons[0].getAttribute("aria-pressed"), "false");
  assert.match(doc.getElementById("hair-compare-grid").textContent, /SENTINEL_ORGANTECH_COMPARE/);
  assert.doesNotMatch(doc.getElementById("hair-compare-grid").textContent, /Unverified/);

  // Tab switching via click + keyboard navigation
  const hairTabs = doc.getElementById("hair-tabs");
  const compareTab = doc.getElementById("hair-tab-compare");
  compareTab.dispatchEvent({ type: "click" });
  assert.equal(compareTab.getAttribute("aria-selected"), "true");
  assert.equal(compareTab.getAttribute("tabindex"), "0");
  assert.equal(doc.getElementById("hair-panel-compare").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("hair-panel-home").classList.contains("hidden"), true);

  compareTab.focus();
  hairTabs.dispatchEvent({ type: "keydown", key: "ArrowRight" });
  assert.equal(doc.activeElement.id, "hair-tab-biology");
  hairTabs.dispatchEvent({ type: "keydown", key: "ArrowLeft" });
  assert.equal(doc.activeElement.id, "hair-tab-compare");
  hairTabs.dispatchEvent({ type: "keydown", key: "End" });
  assert.equal(doc.activeElement.id, "hair-tab-regen");
  hairTabs.dispatchEvent({ type: "keydown", key: "Home" });
  assert.equal(doc.activeElement.id, "hair-tab-home");

  // Organ switching + hashchange
  const orgTooth = doc.getElementById("org-tooth");
  const orgHair = doc.getElementById("org-hair");
  orgTooth.dispatchEvent({ type: "click" });
  assert.equal(locationObj.hash, "#tooth");
  assert.equal(doc.getElementById("tooth").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("hair").classList.contains("hidden"), true);

  locationObj.hash = "#hair";
  windowObj.dispatchEvent({ type: "hashchange" });
  assert.equal(doc.getElementById("hair").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("tooth").classList.contains("hidden"), true);
  assert.equal(orgHair.getAttribute("aria-selected"), "true");

  // Compare Quick Pairs & select change (including re-syncing aria-pressed)
  presetButtons[2].dispatchEvent({ type: "click" });
  const cards = doc.getElementById("hair-compare-grid").children;
  assert.match(cards[0].textContent, /Clascoterone/);
  assert.match(cards[1].textContent, /VDPHL01/);
  assert.equal(presetButtons[2].getAttribute("aria-pressed"), "true");

  const selA = doc.getElementById("hair-compare-sel-a");
  selA.value = "hmi-115";
  selA.dispatchEvent({ type: "change" });
  assert.equal(presetButtons[2].getAttribute("aria-pressed"), "false");
  const hmi115Card = doc.getElementById("hair-compare-grid").children[0].textContent;
  assert.match(hmi115Card, /SENTINEL_HMI115_SIGNAL/);
  assert.ok(hmi115Card.includes(`Reviewed on ${hmi115.review.date}`));

  selA.value = "wihn";
  selA.dispatchEvent({ type: "change" });
  const wihnCard = doc.getElementById("hair-compare-grid").children[0].textContent;
  assert.match(wihnCard, /WIHN/);
  assert.doesNotMatch(wihnCard, /Unverified/);
  assert.ok(wihnCard.includes(`Reviewed on ${wihn.review.date}`));
  assert.match(wihnCard, /PMID 17507982/);
  assert.match(wihnCard, /ccca-wound-pilot\.json/);

  selA.value = "abs-201";
  selA.dispatchEvent({ type: "change" });
  const abs201Card = doc.getElementById("hair-compare-grid").children[0].textContent;
  assert.match(abs201Card, /SENTINEL_ABS201_COMPARE/);
  assert.ok(abs201Card.includes(`Reviewed on ${abs201.review.date}`));
  assert.match(abs201Card, /NCT07317544/);

  // The four newest records hydrate both the Pipeline row and the Compare card
  for (const record of [kx826, gt20029, olx72021, tdm105795]) {
    assert.ok(pipeText.includes(record.signal), `${record.id} signal missing from Pipeline`);
    selA.value = record.id;
    selA.dispatchEvent({ type: "change" });
    const card = doc.getElementById("hair-compare-grid").children[0].textContent;
    for (const text of [
      record.name,
      record.comparison.target,
      record.comparison.evidence,
      record.comparison.limits,
      record.comparison.timeline,
      `Reviewed on ${record.review.date}`,
      ...record.registryIds.map(({ id }) => id),
    ]) {
      assert.ok(card.includes(text), `${record.id} Compare card missing: ${text}`);
    }
    assert.doesNotMatch(card, /must load before results can be shown/);
  }

  // Theme toggle persists ONLY on click and obeys WCAG 2.5.3 Label in Name (no conflicting aria-pressed)
  const toggle = doc.getElementById("theme-toggle");
  assert.equal(toggle.hasAttribute("aria-pressed"), false);
  toggle.dispatchEvent({ type: "click" });
  assert.equal(doc.documentElement.dataset.theme, "light");
  assert.equal(toggle.getAttribute("aria-label"), "Light, switch to dark theme");
  assert.equal(themeMeta.getAttribute("content"), "#fafafa");
  assert.equal(storageMap.get("anagen_theme"), "light");
});

test("docs/atlas.js neutralizes XSS payloads, rejects http:// and javascript: URLs, and filters null/bad sources without innerHTML", async () => {
  const poisonedVdphl01 = structuredClone(vdphl01);
  poisonedVdphl01.signal = '<img src=x onerror="alert(1)"> synthetic signal';
  poisonedVdphl01.comparison.limits = "<script>alert(2)</script> safe limit";
  poisonedVdphl01.sourceStatus = "<b>bold-status</b>";
  poisonedVdphl01.registryIds = [
    null,
    { study: "BadHttp", id: "NCT00000001", url: "http://clinicaltrials.gov/study/NCT00000001" },
    {
      study: "<img src=x>",
      id: "NCT06724614",
      url: "https://clinicaltrials.gov/study/NCT06724614",
    },
  ];
  poisonedVdphl01.review.sources = [
    null,
    {
      label: "REJECTED_JS_LABEL",
      url: "javascript:alert(1)",
      sourceDate: "2026-10-03",
    },
    {
      label: "REJECTED_HTTP_LABEL",
      url: "http://example.com/insecure",
      sourceDate: "2026-10-03",
    },
    {
      label: "<img src=x onerror=alert(3)> Legit HTTPS",
      url: "https://clinicaltrials.gov/study/NCT06724614",
      sourceDate: "2026-10-03",
    },
  ];

  const { doc } = bootAtlas({
    fetchImpl: recordFetch({ "vdphl01.json": poisonedVdphl01 }),
  });
  await flushMicrotasks();

  const presets = doc.getElementById("hair-compare").querySelectorAll(".preset-btn");
  presets[2].dispatchEvent({ type: "click" });

  const allNodes = collectNodes(doc.documentElement);
  const forbiddenTags = allNodes.filter(
    (n) => n.tagName === "IMG" || n.tagName === "SCRIPT" || n.tagName === "B",
  );
  assert.equal(forbiddenTags.length, 0, "XSS strings must never produce live HTML elements");

  const links = allNodes.filter((n) => n.tagName === "A");
  assert.ok(links.length > 0);
  const externalLinks = links.filter((a) => !a.classList.contains("hub-link"));
  const hubLinks = links.filter((a) => a.classList.contains("hub-link"));
  assert.ok(externalLinks.length > 0);
  assert.ok(hubLinks.length > 0);
  for (const a of externalLinks) {
    const href = a.getAttribute("href");
    assert.ok(href && href.startsWith("https://"), `Unsafe href rendered: ${href}`);
    assert.equal(a.getAttribute("rel"), "noopener noreferrer");
  }
  for (const a of hubLinks) {
    const href = a.getAttribute("href");
    assert.ok(
      href && /^\.\/[a-zA-Z0-9._/-]+$/.test(href) && !href.includes(".."),
      `Unsafe local hub href rendered: ${href}`,
    );
    assert.equal(a.getAttribute("rel"), "noopener noreferrer");
  }

  // Rejected javascript: and http:// source/registry labels must not appear anywhere in rendered text
  const pipeText = doc.getElementById("hair-pipe").textContent;
  assert.equal(pipeText.includes("REJECTED_JS_LABEL"), false);
  assert.equal(pipeText.includes("REJECTED_HTTP_LABEL"), false);
  assert.equal(pipeText.includes("BadHttp"), false);

  // Safe textContent preserves raw strings literally without HTML parsing
  assert.match(pipeText, /<img src=x onerror="alert\(1\)">/);
  assert.match(pipeText, /<img src=x onerror=alert\(3\)> Legit HTTPS/);
  assert.match(pipeText, /<b>bold-status<\/b>/);
  assert.match(doc.getElementById("hair-compare-grid").textContent, /<script>alert\(2\)<\/script>/);
});

test("VDPHL01 record distinguishes controlled, open-label, and crossover evidence", () => {
  const allowedStatuses = trialSchema.properties.status.enum;
  assert.ok(allowedStatuses.includes(vdphl01.status));
  for (const st of [
    "planned",
    "authorized",
    "recruiting",
    "completed",
    "results-reported",
    "approved",
  ]) {
    assert.ok(allowedStatuses.includes(st));
  }
  assert.equal(vdphl01.status, "results-reported");
  assert.deepEqual(
    vdphl01.milestones.map(({ study, status, sourceDate }) => [study, status, sourceDate]),
    [
      ["302", "results-reported", "2026-04-27"],
      ["207", "results-reported", "2026-07-15"],
      ["304", "results-reported", "2026-10-19"],
      ["302", "results-reported", "2026-11-09"],
    ],
  );
  assert.match(vdphl01.review.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(vdphl01.sourceStatus, /sponsor-reported/);
  assert.equal(vdphl01.denominators.total, 519);
  assert.equal(
    vdphl01.denominators.onceDaily + vdphl01.denominators.twiceDaily + vdphl01.denominators.placebo,
    519,
  );
  assert.equal(vdphl01.registryIds.find((trial) => trial.study === "302").id, "NCT06724614");
  assert.equal(vdphl01.registryIds.find((trial) => trial.study === "304").id, "NCT06972264");
  assert.equal(vdphl01.registryIds.find((trial) => trial.study === "207").id, "NCT06527365");
  assert.equal(vdphl01.registryIds.find((trial) => trial.study === "306").id, "NCT07146022");
  for (const source of vdphl01.review.sources) {
    assert.ok(source.label);
    assert.equal(new URL(source.url).protocol, "https:");
    assert.ok(source.sourceDate);
  }
  for (const { sourceDate } of vdphl01.milestones) {
    assert.ok(vdphl01.review.sources.some((source) => source.sourceDate === sourceDate));
  }
  assert.equal(vdphl01.denominatorScope, "Study 302 Part A");
  assert.equal(vdphl01.outcomes.objectiveHairCount.type, "co-primary");
  assert.equal(vdphl01.outcomes.patientReportedImproved.type, "co-primary");
  assert.equal(vdphl01.outcomes.patientReportedAnyImprovement.type, "secondary");
  assert.match(vdphl01.outcomes.patientReportedAnyImprovement.interpretation, /not an objective/);
  assert.match(vdphl01.signal, /not hair density/);

  const { study304PartA, study302PartB, study207Women, study306Women } = vdphl01.outcomes;
  assert.deepEqual(study304PartA.denominators, {
    onceDaily: 178,
    twiceDaily: 177,
    placebo: 181,
    total: 536,
  });
  assert.equal(study304PartA.objectiveHairCount.type, "co-primary");
  assert.deepEqual(study304PartA.objectiveHairCount.values, {
    onceDaily: 28.6,
    twiceDaily: 36.4,
    placebo: 6.6,
  });
  assert.equal(study304PartA.patientReportedImproved.type, "co-primary");
  assert.deepEqual(study304PartA.patientReportedImproved.values, {
    onceDailyPercent: 55.7,
    twiceDailyPercent: 68.7,
    placeboPercent: 15,
  });
  assert.equal(study304PartA.patientReportedAnyImprovement.type, "secondary");
  assert.match(study302PartB.interpretation, /no concurrent placebo group/);
  assert.equal(Object.hasOwn(study302PartB.objectiveHairCount.values, "placebo"), false);
  assert.equal(study207Women.timepointMonths, 6);
  assert.equal(study207Women.registryPrimaryEndpointMonth, 12);
  assert.deepEqual(study207Women.objectiveHairCount.values, { onceDaily: 22.7, twiceDaily: 23.3 });
  assert.equal(study207Women.safety.n, 28);
  assert.equal(study207Women.safety.withHypertrichosis, 6);
  assert.equal(study207Women.safety.discontinuedDueToAdverseEvent, 1);
  assert.equal(study306Women.registryEstimatedEnrollment, 552);
  assert.equal(study306Women.sponsorReportedEnrollment, 556);
  assert.equal(study306Women.registryResultsPosted, false);
});

test("HMI-115 record keeps the completed, unreported Phase 2 apart from the uncontrolled Phase 1b figure", () => {
  assert.equal(hmi115.status, "recruiting");
  assert.deepEqual(
    hmi115.milestones.map(({ phase, status, sourceDate }) => [phase, status, sourceDate]),
    [
      ["Phase 1b", "completed", "2024-09-19"],
      ["Phase 2", "completed", "2025-06-04"],
      ["Phase 2b/3", "recruiting", "2026-10-21"],
    ],
  );
  for (const { sourceDate } of hmi115.milestones) {
    assert.ok(hmi115.review.sources.some((source) => source.sourceDate === sourceDate));
  }
  assert.equal(hmi115.outcomes.phase2.enrollment, 192);
  assert.deepEqual(hmi115.outcomes.phase1bOpenLabel.denominators, { men: 12, women: 4, total: 16 });
  assert.match(hmi115.outcomes.phase1bOpenLabel.interpretation, /no placebo group/);
  assert.match(hmi115.signal, /no posted results/);
  assert.match(hmi115.signal, /no figure for the four women/);

  for (const surface of [js, dataTs]) {
    assert.doesNotMatch(surface, /AGA signals in men and women|readout anticipated 2026/);
  }
});

test("ABS-201 record keeps sponsor-reported interim data apart from recruiting registry status", () => {
  assert.equal(abs201.status, "recruiting");
  assert.deepEqual(
    abs201.milestones.map(({ phase, status, sourceDate }) => [phase, status, sourceDate]),
    [
      ["Phase 1", "recruiting", "2026-06-24"],
      ["Phase 2a", "recruiting", "2026-12-15"],
    ],
  );
  for (const { sourceDate } of abs201.milestones) {
    assert.ok(abs201.review.sources.some((source) => source.sourceDate === sourceDate));
  }
  assert.equal(abs201.registryIds[0].id, "NCT07317544");
  assert.equal(abs201.outcomes.phase1Sad.enrollment, 32);
  assert.equal(abs201.outcomes.phase1Sad.halfLifeDaysAtLeast, 65);
  const { headlineRegistry, interimPhase2a } = abs201.outcomes;
  assert.equal(headlineRegistry.targetEnrollment, 227);
  assert.equal(headlineRegistry.resultsPosted, false);
  assert.equal(interimPhase2a.visitDay, 176);
  assert.deepEqual(interimPhase2a.participantsAtVisit, { treatedMen: 7, pooledPlaceboMen: 2 });
  const { targetAreaHairCountNonVellus, totalHairCount } = interimPhase2a;
  assert.equal(targetAreaHairCountNonVellus.placeboAdjustedMeanIncrease, 30.6);
  assert.equal(totalHairCount.placeboAdjustedMeanIncrease, 52.3);
  for (const measure of [targetAreaHairCountNonVellus, totalHairCount]) {
    assert.equal(
      Number((measure.treatedMeanChange - measure.pooledPlaceboMeanChange).toFixed(1)),
      measure.placeboAdjustedMeanIncrease,
    );
  }
  assert.match(abs201.signal, /Sponsor-reported interim/);
  assert.match(abs201.signal, /seven men on 300 mg and two in pooled placebo groups/);
  assert.match(abs201.sourceStatus, /no results posted/);
  assert.match(abs201.comparison.limits, /same PRLR target as HMI-115/);
  assert.match(abs201.comparison.limits, /Safety summaries pool active and placebo/);
  assert.equal(abs201.review.date, "2026-12-30");
});

test("PP405 record keeps completed Phase 2a results separate from recruiting male and female trials", () => {
  assert.equal(pp405.status, "recruiting");
  assert.deepEqual(
    pp405.milestones.map(({ study, phase, status, sourceDate }) => [
      study,
      phase,
      status,
      sourceDate,
    ]),
    [
      ["Phase 2a", "Phase 2", "completed", "2026-10-21"],
      ["AWAKEN", "Phase 2/3", "recruiting", "2026-12-09"],
      ["AWAKENING", "Phase 2", "recruiting", "2026-12-17"],
    ],
  );
  assert.deepEqual(
    pp405.registryIds.map(({ study, id }) => [study, id]),
    [
      ["AWAKEN", "NCT07819435"],
      ["AWAKENING", "NCT07907783"],
      ["Phase 2a", "NCT06393452"],
    ],
  );
  for (const { sourceDate } of pp405.milestones) {
    assert.ok(pp405.review.sources.some((source) => source.sourceDate === sourceDate));
  }
  for (const source of pp405.review.sources) {
    assert.ok(source.label);
    assert.equal(new URL(source.url).protocol, "https:");
    assert.ok(source.sourceDate);
  }
  assert.equal(pp405.outcomes.phase2a.n, 78);
  assert.equal(pp405.outcomes.phase2a.registryResultsFirstPosted, "2026-09-22");
  assert.match(pp405.outcomes.phase2a.note, /safety measures/);
  assert.equal(pp405.outcomes.awaken.targetN, 600);
  assert.equal(pp405.outcomes.awakening.targetN, 200);
  assert.equal(pp405.outcomes.awaken.registryStatus, "recruiting");
  assert.equal(pp405.outcomes.awakening.registryStatus, "recruiting");
  assert.equal(
    pp405.outcomes.phase2a.randomizedSafetyThroughDay84.pp405.n +
      pp405.outcomes.phase2a.randomizedSafetyThroughDay84.vehicle.n,
    pp405.outcomes.phase2a.n,
  );
  assert.match(pp405.signal, /Pelage reported/);
  assert.match(pp405.signal, /no subgroup counts/);
  assert.match(pp405.sourceStatus, /no hair-growth measures/);
  assert.match(pp405.sourceStatus, /no results posted/);
  assert.equal(pp405.review.date, "2026-12-31");
  assert.doesNotMatch(js, /Phase 2a complete; AWAKEN/);
});

test("KX-826 record keeps the failed first Phase 3 beside the positive one and does not imply approval", () => {
  assert.equal(kx826.status, "results-reported");
  assert.deepEqual(
    kx826.milestones.map(({ study, status, sourceDate }) => [study, status, sourceDate]),
    [
      ["KX0826-CN-1003", "results-reported", "2023-11-27"],
      ["KX0826-CN-1010", "results-reported", "2025-07-24"],
      ["KX0826-CN-1010", "results-reported", "2026-03-18"],
      ["1.0% one-year safety", "completed", "2026-11-03"],
    ],
  );
  for (const { sourceDate } of kx826.milestones) {
    assert.ok(kx826.review.sources.some((source) => source.sourceDate === sourceDate));
  }
  const { phase3Stage, firstPhase3, chinaApplication } = kx826.outcomes;
  assert.equal(phase3Stage.n, 666);
  // Stored differences must equal the stored arm-level changes minus placebo.
  for (const strength of ["strength1_0", "strength0_5"]) {
    assert.equal(
      (phase3Stage.changeFromBaseline[strength] - phase3Stage.changeFromBaseline.placebo).toFixed(
        2,
      ),
      phase3Stage.differenceFromPlacebo[strength].toFixed(2),
    );
  }
  assert.equal(firstPhase3.n, 740);
  assert.equal(firstPhase3.metPrimaryEndpointVersusPlacebo, false);
  assert.equal(chinaApplication.approved, false);
  for (const text of [kx826.signal, kx826.comparison.evidence]) {
    assert.match(text, /740/, "every results summary must mention the earlier 740-man trial");
    assert.match(text, /did not (?:reach statistical significance against|beat) placebo/);
  }
  assert.match(kx826.signal, /acceptance is not approval/);
  assert.match(kx826.sourceStatus, /do not cite that registry number/);
});

test("GT20029, OLX72021 and TDM-105795 records state what their trials did not show", () => {
  assert.equal(gt20029.outcomes.phase2.n, 180);
  assert.equal(gt20029.outcomes.phase2.sitesInChina, 12);
  assert.equal(Object.keys(gt20029.outcomes.phase2.pVersusMatchingPlacebo).length, 2);
  assert.match(gt20029.signal, /Two of the four active schedules beat their matching placebo/);
  assert.match(
    gt20029.comparison.limits,
    /The strongest schedule \(1\.0% once daily\) did not beat matching placebo/,
  );
  const gtHkex = gt20029.outcomes.phase2.sponsorHkexDisclosedTopline;
  assert.equal(gtHkex.strength0_5OnceDaily.changeFromBaselineHairsPerCm2, 16.8);
  assert.equal(gtHkex.strength0_5OnceDaily.differenceVsMatchingPlaceboHairsPerCm2, 6.69);
  assert.equal(gtHkex.strength1_0TwiceWeekly.changeFromBaselineHairsPerCm2, 11.94);
  assert.equal(gtHkex.strength1_0TwiceWeekly.differenceVsMatchingPlaceboHairsPerCm2, 7.36);
  assert.equal(gtHkex.recommendedPhase3Dose, "1.0% twice weekly");
  assert.equal(gtHkex.sexualAdverseEventsObserved, 0);
  assert.ok(
    gt20029.review.sources.some(
      (s) =>
        s.url === "https://www1.hkexnews.hk/listedco/listconews/sehk/2024/0421/2024042100021.pdf" &&
        s.sourceDate === "2024-04-21",
    ),
  );

  assert.equal(olx72021.status, "recruiting");
  assert.match(olx72021.signal, /^No human hair-count result has been reported\./);
  assert.match(olx72021.comparison.limits, /mouse regrowth does not establish an effect in people/);

  const phase2 = tdm105795.outcomes.phase2;
  const arms = ["strength0_0025", "strength0_02", "vehicle"];
  for (const key of ["denominators", "completed"]) {
    assert.equal(
      arms.reduce((sum, arm) => sum + phase2[key][arm], 0),
      phase2[key].total,
      `${key} arms must add up to the stored total`,
    );
  }
  assert.match(tdm105795.signal, /posts no statistical comparison/);
  assert.match(tdm105795.sourceStatus, /24\.3 .* registry now lists 22\.4/);

  for (const record of [gt20029, olx72021, tdm105795]) {
    for (const { sourceDate } of record.milestones) {
      assert.ok(
        record.review.sources.some((source) => source.sourceDate === sourceDate),
        `${record.id} milestone ${sourceDate} has no matching source`,
      );
    }
  }
});

test("Pages show Clascoterone and VDPHL01 results and sources only after their shared records load", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  const compare = doc.getElementById("hair-compare");
  const preset = Array.from(compare.querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.b === "vdphl01",
  );
  assert.ok(preset);
  preset.dispatchEvent({ type: "click" });

  for (const containerId of ["hair-pipe", "hair-compare-grid"]) {
    const text = doc.getElementById(containerId).textContent;
    assert.match(text, /The shared Clascoterone trial record must load/);
    assert.match(text, /The shared VDPHL01 trial record must load/);
    assert.doesNotMatch(text, /1,465|2\.39×|Study 304 readout planned/);
  }
  await flushMicrotasks();
  assert.equal(doc.getElementById("hair-compare-notice").children.length, 0, "every record loaded");
  for (const containerId of ["hair-pipe", "hair-compare-grid"]) {
    const container = doc.getElementById(containerId);
    for (const record of [clascoterone, vdphl01]) {
      const card = Array.from(container.children).find((child) =>
        collectNodes(child).some(
          (node) => node.tagName === "H2" && node.textContent === record.name,
        ),
      );
      assert.ok(card, `Missing ${record.id} card in ${containerId}`);
      assert.ok(card.textContent.includes(record.signal));
      assert.ok(card.textContent.includes(`Reviewed on ${record.review.date}`));
      const urls = collectNodes(card)
        .filter((node) => node.tagName === "A")
        .map((node) => node.getAttribute("href"));
      for (const { url } of [...record.review.sources, ...record.registryIds]) {
        assert.ok(
          urls.includes(url),
          `Missing ${record.id} evidence link in ${containerId}: ${url}`,
        );
      }
    }
  }
  const oralPreset = Array.from(compare.querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.a === oralMinoxidil.id && button.dataset.b === vdphl01.id,
  );
  assert.ok(oralPreset);
  oralPreset.dispatchEvent({ type: "click" });
  const [oralCard, extendedReleaseCard] = doc.getElementById("hair-compare-grid").children;
  assert.ok(oralCard.textContent.includes(oralMinoxidil.signal));
  assert.ok(oralCard.textContent.includes(oralMinoxidil.comparison.limits));
  assert.ok(extendedReleaseCard.textContent.includes(vdphl01.signal));
  const oralLinks = collectNodes(oralCard)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const { url } of oralMinoxidil.review.sources) {
    assert.ok(oralLinks.includes(url), `Missing oral minoxidil trial source ${url}`);
  }
  const selector = doc.getElementById("hair-compare-sel-a");
  selector.value = dutasteride.id;
  selector.dispatchEvent({ type: "change" });
  const dutasterideCard = doc.getElementById("hair-compare-grid").children[0];
  assert.ok(dutasterideCard.textContent.includes(dutasteride.signal));
  assert.ok(dutasterideCard.textContent.includes(dutasteride.sourceStatus));
  assert.match(dutasterideCard.textContent, /33\.0 hairs \(98\.33% CI 6\.1–60\.0\)/);
  const dutasterideLinks = collectNodes(dutasterideCard)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const { url } of dutasteride.review.sources) {
    assert.ok(dutasterideLinks.includes(url), `Missing dutasteride source ${url}`);
  }
  const topicalPreset = Array.from(compare.querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.a === topicalFinasteride.id && button.dataset.b === clascoterone.id,
  );
  assert.ok(topicalPreset);
  topicalPreset.dispatchEvent({ type: "click" });
  const [finasterideCard, clascoteroneCard] = doc.getElementById("hair-compare-grid").children;
  assert.ok(finasterideCard.textContent.includes(topicalFinasteride.signal));
  assert.ok(finasterideCard.textContent.includes(topicalFinasteride.sourceStatus));
  assert.ok(clascoteroneCard.textContent.includes(clascoterone.signal));
  const canada = topicalFinasteride.outcomes.regulatory.canada;
  assert.equal(canada.databaseStatus, "Approved");
  assert.equal(canada.marketDate, null);
  const finasterideLinks = collectNodes(finasterideCard)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const { url } of topicalFinasteride.review.sources) {
    assert.ok(finasterideLinks.includes(url), `Missing topical finasteride source ${url}`);
  }
});

test("React and Pages share canonical hair records without retracted OrganTech milestone or unverified DNA edit claims", () => {
  assert.ok(dataTs.includes('import clascoteroneRecord from "../../docs/data/clascoterone.json"'));
  assert.ok(dataTs.includes('import pp405Record from "../../docs/data/pp405.json"'));
  assert.ok(dataTs.includes('import vdphl01Record from "../../docs/data/vdphl01.json"'));
  assert.ok(dataTs.includes('import dutasterideRecord from "../../docs/data/dutasteride.json"'));
  assert.ok(dataTs.includes('import hmi115Record from "../../docs/data/hmi-115.json"'));
  assert.ok(dataTs.includes('import abs201Record from "../../docs/data/abs-201.json"'));
  assert.ok(dataTs.includes('import epi001Record from "../../docs/data/epi-001.json"'));
  assert.ok(dataTs.includes('import kx826Record from "../../docs/data/kx-826.json"'));
  assert.ok(dataTs.includes('import gt20029Record from "../../docs/data/gt20029.json"'));
  assert.ok(dataTs.includes('import olx72021Record from "../../docs/data/olx72021.json"'));
  assert.ok(dataTs.includes('import tdm105795Record from "../../docs/data/tdm-105795.json"'));
  assert.ok(dataTs.includes('import amp303Record from "../../docs/data/amp-303.json"'));
  assert.ok(dataTs.includes('import et02Record from "../../docs/data/et-02.json"'));
  assert.ok(dataTs.includes('import sdscCellTherapyRecord from "../../docs/data/sdsc-cell-therapy.json"'));
  assert.ok(dataTs.includes('import wihnRecord from "../../docs/data/wihn.json"'));
  assert.ok(dataTs.includes('import organtechRecord from "../../docs/programs/organtech.json"'));
  assert.equal(dataTs.includes("First-in-human aimed"), false);
  assert.equal(dataTs.includes("First-in-human targeted"), false);
  assert.equal(js.includes("First-in-human aimed"), false);
  assert.equal(js.includes("First-in-human targeted"), false);

  assert.ok(js.includes("./data/vdphl01.json"));
  assert.ok(js.includes("./data/clascoterone.json"));
  assert.ok(js.includes("./data/pp405.json"));
  assert.ok(js.includes("./data/hmi-115.json"));
  assert.ok(js.includes("./data/abs-201.json"));
  assert.ok(js.includes("./data/epi-001.json"));
  assert.ok(js.includes("./data/kx-826.json"));
  assert.ok(js.includes("./data/gt20029.json"));
  assert.ok(js.includes("./data/olx72021.json"));
  assert.ok(js.includes("./data/tdm-105795.json"));
  assert.ok(js.includes("./data/amp-303.json"));
  assert.ok(js.includes("./data/et-02.json"));
  assert.ok(js.includes("./data/sdsc-cell-therapy.json"));
  assert.ok(js.includes("./data/wihn.json"));
  assert.ok(js.includes("./programs/organtech.json"));
  assert.ok(js.includes("./programs/orthodontic-retention.json"));
  assert.match(html, /Reviewed rows list their own dates and primary sources\./);
  assert.doesNotMatch(html, /(?:Clascoterone|VDPHL01) reviewed \d{4}-\d{2}-\d{2}/);

  assert.ok(js.includes("DNA edit"));
  assert.ok(js.includes("Stop pattern balding"));
  assert.ok(js.includes("Change hair color"));
  assert.ok(js.includes("UNVERIFIED"));
  assert.ok(js.includes("does not describe how to perform either edit"));
  assert.ok(html.includes("UNVERIFIED"));
  assert.equal(js.includes("gRNA"), false);
  assert.equal(js.includes("Cas9"), false);
});

test("React and Pages pipeline rows list the same programs with matching review sources", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();

  const hairPipe = doc.getElementById("hair-pipe");
  assert.equal(hairPipe.children.length, 17);
  const hairPipeText = hairPipe.textContent;
  for (const name of [
    "KX-826",
    "ABS-201",
    "EPI-001",
    "CCCA wound-healing pilot",
    "GT20029",
    "OLX72021",
    "TDM-105795",
    "RLS-1496",
    "AMP-303",
    "ET-02",
    "Wound-induced hair follicle neogenesis (WIHN)",
    "iPSC follicle organoids",
  ]) {
    assert.ok(hairPipeText.includes(name), `Pages hair pipeline missing ${name}`);
  }
  for (const record of [
    "abs201",
    "epi001",
    "cccaWoundPilot",
    "kx826",
    "gt20029",
    "olx72021",
    "tdm105795",
    "amp303",
    "et02",
    "wihn",
  ]) {
    assert.ok(
      dataTs.includes(`toPipelineItem(${record}Record, "trial")`),
      `React pipeline missing ${record} record`,
    );
  }
  assert.ok(
    dataTs.includes('toPipelineItem(\n  sdscCellTherapyRecord,\n  "trial",\n)') ||
      dataTs.includes('toPipelineItem(sdscCellTherapyRecord, "trial")'),
    "React data must wire sdscCellTherapyRecord",
  );
  for (const legacyId of ["amp303", "et02"]) {
    assert.equal(
      dataTs.includes(`id: "${legacyId}"`),
      false,
      `React pipeline must not retain legacy inline id ${legacyId}`,
    );
  }
  assert.equal(/\bid:\s*"ipsc",/.test(dataTs), false, "React pipeline must use ipsc-organoid");
  assert.ok(
    dataTs.includes('import ipscOrganoidRecord from "../../docs/programs/ipsc-organoid.json"'),
  );
  assert.ok(dataTs.includes('toPipelineItem(ipscOrganoidRecord, "program")'));
  assert.ok(dataTs.includes('toPipelineItem(rls1496Record, "trial")'));
  const picker = doc.getElementById("hair-compare-sel-a");
  picker.value = rls1496.id;
  picker.dispatchEvent({ type: "change" });
  const rubedoCompare = doc.getElementById("hair-compare-grid").children[0];
  for (const view of [hairPipe, rubedoCompare]) {
    assert.ok(view.textContent.includes(rls1496.signal));
    assert.ok(view.textContent.includes(rls1496.sourceStatus));
    assert.match(view.textContent, /microneedling/);
    assert.match(view.textContent, /day 29/);
  }
  const preset = Array.from(doc.getElementById("hair-compare").querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.b === ipscOrganoid.id,
  );
  assert.ok(preset);
  preset.dispatchEvent({ type: "click" });
  const organoidCompare = doc.getElementById("hair-compare-grid").children[1];
  assert.ok(organoidCompare.textContent.includes(ipscOrganoid.comparison.limits));
  for (const view of [hairPipe, organoidCompare]) {
    assert.ok(view.textContent.includes(ipscOrganoid.signal));
    const links = collectNodes(view)
      .filter((node) => node.tagName === "A")
      .map((node) => node.getAttribute("href"));
    for (const { url } of ipscOrganoid.review.sources) {
      assert.ok(links.includes(url), `Missing iPSC organoid study ${url}`);
    }
  }

  // Hydrated hair-pipe renders every canonical primary source URL for AMP-303, ET-02, and WIHN
  const hairPipeLinks = collectNodes(hairPipe)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const record of [amp303, et02, wihn]) {
    for (const { url } of record.review.sources) {
      assert.ok(hairPipeLinks.includes(url), `Pages hair pipeline missing ${record.id} source ${url}`);
    }
  }

  const toothPipe = doc.getElementById("tooth-pipe");
  assert.equal(toothPipe.children.length, 6);
  assert.equal(toothPipe.textContent.includes("Unverified"), false);
  for (const view of [toothPipe, doc.getElementById("tooth-compare-grid")]) {
    assert.match(view.textContent, /target of 30 healthy/);
    assert.match(view.textContent, /target of 24 children/);
    assert.match(view.textContent, /at least one growing tooth germ at week 32/);
    assert.ok(view.textContent.includes(trg035.sourceStatus));
    assert.ok(view.textContent.includes(toothGerm.signal));
    const links = collectNodes(view)
      .filter((node) => node.tagName === "A")
      .map((node) => node.getAttribute("href"));
    for (const { url } of [...trg035.review.sources, ...toothGerm.review.sources]) {
      assert.ok(links.includes(url), `Missing whole-tooth evidence source ${url}`);
    }
  }
  assert.ok(
    toothDataTs.includes('import toothGermRecord from "../../docs/programs/bioengineered-tooth-germ.json"'),
  );
  assert.ok(toothDataTs.includes("...toothGermRecord"));
  assert.ok(
    toothDataTs.includes('import toothOrganoidRecord from "../../docs/programs/ipsc-tooth-organoid.json"'),
  );
  assert.ok(toothDataTs.includes("...toothOrganoidRecord"));
  assert.ok(
    toothDataTs.includes('import cellSheetRecord from "../../docs/data/pdl-cell-sheets.json"'),
  );
  assert.ok(toothDataTs.includes("...cellSheetRecord"));
  const toothPresets = Array.from(
    doc.getElementById("tooth-compare").querySelectorAll(".preset-btn"),
  );
  const donorPreset = toothPresets.find(
    (button) => button.dataset.a === autotransplant.id && button.dataset.b === toothGerm.id,
  );
  assert.ok(donorPreset);
  donorPreset.dispatchEvent({ type: "click" });
  const donorCard = doc.getElementById("tooth-compare-grid").children[0];
  assert.ok(donorCard.textContent.includes(autotransplant.signal));
  assert.ok(donorCard.textContent.includes(autotransplant.comparison.limits));
  const donorLinks = collectNodes(donorCard)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const { url } of autotransplant.review.sources) {
    assert.ok(donorLinks.includes(url), `Missing donor tooth study ${url}`);
  }
  assert.ok(
    toothDataTs.includes(
      'import autotransplantRecord from "../../docs/programs/tooth-autotransplantation.json"',
    ),
  );
  for (const record of [toothOrganoid, cellSheets]) {
    const preset = toothPresets.find((button) => button.dataset.b === record.id);
    assert.ok(preset, `No comparison preset for ${record.id}`);
    preset.dispatchEvent({ type: "click" });
    const compareCard = doc.getElementById("tooth-compare-grid").children[1];
    assert.ok(compareCard.textContent.includes(record.comparison.limits));
    for (const view of [toothPipe, compareCard]) {
      assert.ok(view.textContent.includes(record.signal));
      const links = collectNodes(view)
        .filter((node) => node.tagName === "A")
        .map((node) => node.getAttribute("href"));
      for (const { url } of record.review.sources) {
        assert.ok(links.includes(url), `Missing ${record.id} study ${url}`);
      }
    }
  }
  assert.ok(toothDataTs.includes('import trg035Record from "../../docs/data/trg035.json"'));
  assert.ok(toothDataTs.includes("...trg035Record"));
  assert.ok(toothDataTs.includes('import regrothRecord from "../../docs/data/regroth.json"'));
  assert.ok(toothDataTs.includes("...regrothRecord"));
  assert.ok(
    toothDataTs.includes(
      'import periodontalRegenRecord from "../../docs/programs/periodontal-regeneration.json"',
    ),
  );
  assert.ok(
    toothDataTs.includes(
      'import conventionalImplantRecord from "../../docs/programs/conventional-dental-implant.json"',
    ),
  );
  assert.equal(toothDataTs.includes("Unverified"), false);
  const regrothPreset = toothPresets.find(
    (button) => button.dataset.a === regroth.id && button.dataset.b === periodontalRegen.id,
  );
  assert.ok(regrothPreset, "Missing REGROTH vs Periodontal Regeneration preset");
  regrothPreset.dispatchEvent({ type: "click" });
  const [regrothCompareCard, perioRegenCompareCard] =
    doc.getElementById("tooth-compare-grid").children;
  for (const view of [toothPipe, regrothCompareCard]) {
    assert.ok(view.textContent.includes(regroth.signal));
    assert.ok(view.textContent.includes(regroth.sourceStatus));
    const links = collectNodes(view)
      .filter((node) => node.tagName === "A")
      .map((node) => node.getAttribute("href"));
    for (const { url } of [...regroth.review.sources, ...regroth.registryIds]) {
      assert.ok(links.includes(url), `Missing REGROTH evidence source ${url}`);
    }
  }
  assert.ok(perioRegenCompareCard.textContent.includes(periodontalRegen.comparison.evidence));
  const perioLinks = collectNodes(perioRegenCompareCard)
    .filter((node) => node.tagName === "A")
    .map((node) => node.getAttribute("href"));
  for (const { url } of periodontalRegen.review.sources) {
    assert.ok(perioLinks.includes(url), `Missing periodontal regeneration source ${url}`);
  }
});

test("the CCCA pilot shows participant flow and distinguishes registry and journal estimates", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();
  const compare = doc.getElementById("hair-compare");
  const preset = Array.from(compare.querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.b === "ccca-wound-pilot",
  );
  assert.ok(preset);
  preset.dispatchEvent({ type: "click" });
  const card = doc.getElementById("hair-compare-grid").children[1];
  assert.ok(card.textContent.includes(cccaWoundPilot.signal));
  assert.ok(card.textContent.includes(cccaWoundPilot.sourceStatus));

  const { participantFlow, registryPrimaryOutcome, publishedAnalysis } = cccaWoundPilot.outcomes;
  assert.equal(participantFlow.enrolled - participantFlow.lostBeforeTreatment, 19);
  assert.equal(participantFlow.startedTreatment - participantFlow.lostAfterTreatment, 13);
  assert.equal(registryPrimaryOutcome.meanChangeHairs, 2.6);
  assert.equal(publishedAnalysis.reportedMeanGainOverNineWeeksHairs, 29.6);
});

test("EPI-001 Compare shows the recruited study and planned Phase IIa separately", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();
  const compare = doc.getElementById("hair-compare");
  const preset = Array.from(compare.querySelectorAll(".preset-btn")).find(
    (button) => button.dataset.a === "epi-001",
  );
  assert.ok(preset);
  preset.dispatchEvent({ type: "click" });

  const card = doc.getElementById("hair-compare-grid").children[0];
  assert.ok(card.textContent.includes(epi001.signal));
  assert.ok(card.textContent.includes(epi001.sourceStatus));
  assert.match(card.textContent, /Epibiotech plans Phase IIa in 2027/);
  assert.equal(epi001.outcomes.phase1and2a.targetEnrollment, 42);
  assert.equal(epi001.outcomes.phase1and2a.registryHasResults, false);
  assert.match(epi001.outcomes.phase1and2a.primaryEndpoint, /toxicities within four weeks/);
  assert.ok(epi001.outcomes.phase1and2a.secondaryEndpoints.includes("Change from baseline in total hair count"));
});

test("the implant record resolves in tooth Pipeline and Compare with its interim human evidence", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();
  const { humanPilot } = ligamentImplant.outcomes;
  assert.equal(humanPilot.targetEnrollmentPeople, 6);
  assert.equal(humanPilot.treatedAtInterim.people, 4);
  assert.equal(humanPilot.treatedAtInterim.implants, 4);
  assert.equal(
    humanPilot.assessedAtWeek24People + humanPilot.assessedAtWeek18People,
    humanPilot.treatedAtInterim.people,
  );
  assert.match(humanPilot.mobilityAndStabilityEndpoints.periotestWithFixation, /Periotest/);
  assert.match(
    humanPilot.mobilityAndStabilityEndpoints.periotestAndMillerWithoutFixation,
    /Miller classification/,
  );
  assert.equal(humanPilot.completionSchedule.sponsorPlannedCompletion, "2027-02");
  assert.equal(humanPilot.completionSchedule.clinicalTrialsGovEstimatedCompletion, "2027-07");
  assert.equal(humanPilot.completionSchedule.registryResultsPosted, false);

  const selector = doc.getElementById("tooth-compare-sel-a");
  selector.value = ligamentImplant.id;
  selector.dispatchEvent({ type: "change" });
  for (const id of ["tooth-pipe", "tooth-compare-grid"]) {
    const view = doc.getElementById(id);
    assert.ok(view.textContent.includes(ligamentImplant.signal));
    assert.ok(view.textContent.includes(ligamentImplant.sourceStatus));
    const links = collectNodes(view)
      .filter((node) => node.tagName === "A")
      .map((node) => node.getAttribute("href"));
    for (const { url } of ligamentImplant.review.sources) {
      assert.ok(links.includes(url), `Missing pdl-integrated-implant source in ${id}: ${url}`);
    }
  }

  const { doc: unavailable } = bootAtlas({
    fetchImpl: recordFetch({ "pdl-integrated-implant.json": null }),
  });
  await flushMicrotasks();
  assert.match(unavailable.getElementById("tooth-pipe").textContent, /bundled static summaries/);
  assert.match(
    unavailable.getElementById("tooth-pipe").textContent,
    /Interim observations cover four people/,
  );
  assert.doesNotMatch(
    unavailable.getElementById("hair-pipe").textContent,
    /bundled static summaries/,
  );
});

test("Wave 1/2 benchmark records hydrate Hair/Tooth Stack and Compare with full React parity", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();

  assert.equal(doc.getElementById("hair-compare-notice").children.length, 0);
  assert.equal(doc.getElementById("tooth-compare-notice").children.length, 0);
  assert.equal(doc.getElementById("hair-compare-sel-a").children.length, 25);
  assert.equal(doc.getElementById("tooth-compare-sel-a").children.length, 10);

  // Enriched Wave 1 trial fields (VDPHL01 Study 304 safety, oral-minoxidil NCT07273799, clascoterone Phase 2 women)
  const study304Safety = vdphl01.outcomes.study304PartA.safety;
  assert.equal(study304Safety.onceDaily.anyTeae, 75);
  assert.equal(study304Safety.twiceDaily.anyTeae, 76);
  assert.equal(study304Safety.placebo.anyTeae, 51);
  assert.equal(study304Safety.onceDaily.peripheralEdema, 5);
  assert.equal(study304Safety.twiceDaily.peripheralEdema, 8);
  assert.equal(study304Safety.placebo.peripheralEdema, 1);
  assert.ok(oralMinoxidil.registryIds.some((r) => r.id === "NCT07273799"));
  assert.equal(clascoterone.outcomes.phase2Women.eudractId, "2019-000950-78");
  assert.equal(clascoterone.outcomes.phase2Women.exposedTotal, 293);

  // React imports all 7 new benchmark records cleanly
  for (const imp of [
    'docs/data/topical-minoxidil.json"',
    'docs/data/oral-finasteride.json"',
    'docs/data/microneedling.json"',
    'docs/programs/hair-transplant.json"',
  ]) {
    assert.ok(dataTs.includes(imp), `src/lib/data.ts missing ${imp}`);
  }

  // Hair Stack hydrates all 7 JSON-backed cards with primary sources
  const hairStack = doc.getElementById("hair-stack");
  for (const [heading, record] of [
    ["Topical minoxidil", topicalMinoxidil],
    ["Oral finasteride 1 mg", oralFinasteride],
    ["Topical finasteride spray", topicalFinasteride],
    ["Oral dutasteride", dutasteride],
    ["Low-dose oral minoxidil", oralMinoxidil],
    ["Follicular unit transplant", hairTransplant],
    ["Microneedling", microneedling],
  ]) {
    const card = Array.from(hairStack.children).find((el) =>
      collectNodes(el).some((n) => n.tagName === "H2" && n.textContent === heading),
    );
    assert.ok(card, `Hair Stack missing card ${heading}`);
    assert.ok(card.textContent.includes(record.signal), `Hair Stack ${heading} missing signal`);
    assert.ok(
      card.textContent.includes(`Reviewed on ${record.review.date}`),
      `Hair Stack ${heading} missing review date`,
    );
    const urls = collectNodes(card)
      .filter((n) => n.tagName === "A")
      .map((n) => n.getAttribute("href"));
    for (const { url } of record.review.sources) {
      assert.ok(urls.includes(url), `Hair Stack ${heading} missing source ${url}`);
    }
  }

  // Tooth Stack hydrates all 5 JSON-backed cards with primary sources
  assert.ok(
    toothDataTs.includes('docs/programs/orthodontic-retention.json"'),
    "src/lib/tooth-data.ts missing orthodontic-retention.json",
  );
  const toothStack = doc.getElementById("tooth-stack");
  for (const [heading, record] of [
    ["Periodontal regeneration", periodontalRegen],
    ["PDL cell sheets", cellSheets],
    ["Autotransplantation", autotransplant],
    ["Osseointegrated implant", conventionalImplant],
    ["Orthodontics / orthognathic", orthodonticRetention],
  ]) {
    const card = Array.from(toothStack.children).find((el) =>
      collectNodes(el).some((n) => n.tagName === "H2" && n.textContent === heading),
    );
    assert.ok(card, `Tooth Stack missing card ${heading}`);
    assert.ok(card.textContent.includes(record.signal), `Tooth Stack ${heading} missing signal`);
    assert.ok(
      card.textContent.includes(`Reviewed on ${record.review.date}`),
      `Tooth Stack ${heading} missing review date`,
    );
    const urls = collectNodes(card)
      .filter((n) => n.tagName === "A")
      .map((n) => n.getAttribute("href"));
    for (const { url } of record.review.sources) {
      assert.ok(urls.includes(url), `Tooth Stack ${heading} missing source ${url}`);
    }
  }
});

test("Compare Swap A/B, same-item guard, order-insensitive presets, hash deep-linking, milestones, sourceDate, dynamic dates, and Evidence Hub", async () => {
  // 1. Deep-link boot into Tooth Compare with a specific pair
  const deepBoot = bootAtlas({
    fetchImpl: recordFetch(),
    initialHash: "#tooth/compare?a=pdl-integrated-implant&b=conventional-dental-implant",
  });
  await flushMicrotasks();

  assert.equal(deepBoot.doc.getElementById("tooth").classList.contains("hidden"), false);
  assert.equal(deepBoot.doc.getElementById("hair").classList.contains("hidden"), true);
  assert.equal(
    deepBoot.doc.getElementById("tooth-panel-compare").classList.contains("hidden"),
    false,
  );
  assert.equal(deepBoot.doc.getElementById("tooth-compare-sel-a").value, "pdl-integrated-implant");
  assert.equal(
    deepBoot.doc.getElementById("tooth-compare-sel-b").value,
    "conventional-dental-implant",
  );
  const [implantCard, convCard] = deepBoot.doc.getElementById("tooth-compare-grid").children;
  assert.ok(implantCard.textContent.includes(ligamentImplant.signal));
  assert.ok(convCard.textContent.includes(conventionalImplant.comparison.evidence));

  // Active preset matches initial pair; clicking Swap A/B flips cards while keeping preset active (order-insensitive)
  const toothPresets = Array.from(
    deepBoot.doc.getElementById("tooth-compare").querySelectorAll(".preset-btn"),
  );
  const implantPreset = toothPresets.find(
    (b) => b.dataset.a === "pdl-integrated-implant" && b.dataset.b === "conventional-dental-implant",
  );
  assert.ok(implantPreset);
  assert.equal(implantPreset.getAttribute("aria-pressed"), "true");

  deepBoot.doc.getElementById("tooth-compare-swap").dispatchEvent({ type: "click" });
  assert.equal(
    deepBoot.doc.getElementById("tooth-compare-sel-a").value,
    "conventional-dental-implant",
  );
  assert.equal(deepBoot.doc.getElementById("tooth-compare-sel-b").value, "pdl-integrated-implant");
  assert.equal(
    implantPreset.getAttribute("aria-pressed"),
    "true",
    "reversed A/B pair must preserve active preset match",
  );
  assert.equal(
    deepBoot.locationObj.hash,
    "#tooth/compare?a=conventional-dental-implant&b=pdl-integrated-implant",
  );

  // 2. Same-item guard triggers when A === B and clears once distinct
  const toothSelB = deepBoot.doc.getElementById("tooth-compare-sel-b");
  toothSelB.value = "conventional-dental-implant";
  toothSelB.dispatchEvent({ type: "change" });
  const sameSlot = deepBoot.doc.getElementById("tooth-compare-same-notice");
  assert.equal(sameSlot.children.length, 1);
  assert.equal(sameSlot.children[0].getAttribute("role"), "status");
  assert.match(sameSlot.textContent, /same record/i);

  toothSelB.value = "pdl-integrated-implant";
  toothSelB.dispatchEvent({ type: "change" });
  assert.equal(sameSlot.children.length, 0);

  // 3. New Hair Quick Pairs + hash synchronization on tab/pair change
  deepBoot.doc.getElementById("org-hair").dispatchEvent({ type: "click" });
  deepBoot.doc.getElementById("hair-tab-compare").dispatchEvent({ type: "click" });
  const hairPresets = Array.from(
    deepBoot.doc.getElementById("hair-compare").querySelectorAll(".preset-btn"),
  );
  for (const [a, b] of [
    ["vdphl01", "topical-minoxidil"],
    ["dutasteride", "oral-finasteride"],
    ["clascoterone", "kx-826"],
    ["hmi-115", "abs-201"],
    ["epi-001", "sdsc-cell-therapy"],
  ]) {
    const btn = hairPresets.find((p) => p.dataset.a === a && p.dataset.b === b);
    assert.ok(btn, `Missing Hair Quick Pair ${a} vs ${b}`);
    btn.dispatchEvent({ type: "click" });
    assert.equal(deepBoot.locationObj.hash, `#hair/compare?a=${a}&b=${b}`);
    assert.doesNotMatch(deepBoot.doc.getElementById("hair-compare-grid").textContent, /Unverified/);
  }

  // 4. Milestones list & sourceDate rendering in Pipeline cards
  const hairPipe = deepBoot.doc.getElementById("hair-pipe");
  const toothPipe = deepBoot.doc.getElementById("tooth-pipe");
  const hairMilestoneItems = collectNodes(hairPipe).filter((n) => n.tagName === "LI");
  const toothMilestoneItems = collectNodes(toothPipe).filter((n) => n.tagName === "LI");
  assert.ok(hairMilestoneItems.length >= 25, "expected trial milestones in hair pipeline");
  assert.ok(toothMilestoneItems.length >= 10, "expected trial milestones in tooth pipeline");
  assert.match(toothPipe.textContent, /2016-09-28 · REGROTH Dental Kit \(Japan\)/);
  assert.match(toothPipe.textContent, /\(2016-08-17\)/);
  assert.match(toothPipe.textContent, /\(2026-08-24\)/);

  // 5. Dynamic review-date banners and Evidence Hub rendering
  assert.match(
    deepBoot.doc.getElementById("hair-hero-kicker").textContent,
    /records reviewed through 2027-01-02/,
  );
  assert.match(
    deepBoot.doc.getElementById("tooth-hero-kicker").textContent,
    /records reviewed through 2027-01-02/,
  );
  assert.match(
    deepBoot.doc.getElementById("regen-review-copy").textContent,
    /Cards reviewed 2026-12-28–2027-01-02/,
  );

  const hubGuides = deepBoot.doc.getElementById("evidence-hub-guides");
  const hubAnalyses = deepBoot.doc.getElementById("evidence-hub-analyses");
  assert.equal(hubGuides.children.length, 3);
  assert.equal(hubAnalyses.children.length, 5);
  for (const href of [
    "./research-frontier-2027.md",
    "./hair-loss-evidence-2027.md",
    "./dental-evidence-plan-2027.md",
    "./analyses/gse212301/README.md",
    "./analyses/scalp-marker-check/README.md",
    "./analyses/gse129611/README.md",
    "./analyses/gse327337/README.md",
    "./analyses/gse327337/pdl-markers.svg",
    "./analyses/gse327337/pdl-markers.json",
    "./analyses/gse184749/README.md",
  ]) {
    assert.ok(
      collectNodes(deepBoot.doc.getElementById("evidence-hub")).some(
        (n) => n.tagName === "A" && n.getAttribute("href") === href,
      ),
      `Evidence Hub missing link ${href}`,
    );
  }
  assert.ok(html.includes('id="evidence-hub"'));
  assert.match(html, /agent-run.*not clinical proof/i);
});

test("Wave settlement-008c records (WIHN, AMP-303, ET-02, S-DSC, orthodontic retention) enforce evidence boundaries across Pipeline and Compare", async () => {
  // Structured evidence-boundary invariants
  assert.equal(wihn.registryIds.length, 0);
  assert.equal(wihn.outcomes.follicaMaleOptimization2019.histologicalNeogenesisConfirmed, false);
  assert.equal(wihn.outcomes.burnsSennaFemalePilot2020.histologicalNeogenesisConfirmed, false);
  assert.match(wihn.outcomes.clinicalStatusAndScopeBoundary.pureTech2025Form20FClassification, /Inactive/i);
  assert.match(wihn.outcomes.clinicalStatusAndScopeBoundary.scarringAlopeciaDistinction, /ccca-wound-pilot\.json/);
  assert.ok(wihn.review.sources.some((s) => s.url === "https://pubmed.ncbi.nlm.nih.gov/17507982/"));

  assert.equal(amp303.registryIds.length, 0);
  assert.equal(amp303.outcomes.firstInHumanFeasibility.enrollmentDisclosed, false);
  assert.equal(amp303.outcomes.firstInHumanFeasibility.absoluteHairCountsDisclosed, false);
  assert.match(amp303.outcomes.firstInHumanFeasibility.disclosedFormulationClass, /Polysaccharide/);
  assert.equal(amp303.outcomes.corporateAndPipelineStatus.seriesBAmountUsdMillions, 26);
  assert.ok(amp303.review.sources.some((s) => s.url === "https://pubmed.ncbi.nlm.nih.gov/37344645/"));

  assert.equal(et02.registryIds.length, 0);
  assert.equal(et02.outcomes.firstInHumanStudy.participantsTotal, 24);
  assert.equal(et02.outcomes.firstInHumanStudy.treatmentDurationWeeks, 4);
  assert.equal(et02.outcomes.firstInHumanStudy.finalAssessmentWeek, 5);
  assert.equal(et02.outcomes.firstInHumanStudy.absoluteCountsAndPValuesDisclosed, false);
  assert.match(et02.outcomes.firstInHumanStudy.analysisNote, /combined both arms as the placebo comparator/);

  assert.deepEqual(
    sdscCellTherapy.registryIds.map((r) => r.id),
    ["NCT01286649"],
  );
  assert.equal(sdscCellTherapy.outcomes.tsuboi2020DoseFinding.injectedParticipants.total, 65);
  assert.equal(sdscCellTherapy.outcomes.harada2023And2026SingleArm.participants, 36);
  assert.equal(sdscCellTherapy.outcomes.japanRegulatoryProvision2024.pmdaDrugMarketingApproval, false);
  assert.match(sdscCellTherapy.why, /Act on the Safety of Regenerative Medicine/);
  assert.ok(
    sdscCellTherapy.review.sources.some(
      (s) => s.url === "https://www.toho-u.ac.jp/press/2024_index/20240628-1381.html",
    ),
  );

  assert.match(orthodonticRetention.signal, /47 RCTs, 4,377 participants/);
  assert.match(orthodonticRetention.comparison.limits, /low to very low certainty/);
  for (const url of [
    "https://pubmed.ncbi.nlm.nih.gov/32950336/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC10202160/",
    "https://pubmed.ncbi.nlm.nih.gov/38226739/",
    "https://doi.org/10.1111/ocr.12753",
    "https://www.nhs.uk/tests-and-treatments/braces/",
  ]) {
    assert.ok(
      orthodonticRetention.review.sources.some((s) => s.url === url),
      `orthodontic-retention missing source ${url}`,
    );
  }

  // Full hydration in static Pages Compare + Quick Pairs
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();

  const hairSelA = doc.getElementById("hair-compare-sel-a");
  for (const record of [wihn, amp303, et02, sdscCellTherapy]) {
    hairSelA.value = record.id;
    hairSelA.dispatchEvent({ type: "change" });
    const card = doc.getElementById("hair-compare-grid").children[0];
    assert.ok(card.textContent.includes(record.comparison.evidence), `${record.id} missing evidence`);
    assert.ok(card.textContent.includes(record.comparison.limits), `${record.id} missing limits`);
    assert.ok(card.textContent.includes(`Reviewed on ${record.review.date}`));
    const links = collectNodes(card)
      .filter((n) => n.tagName === "A")
      .map((n) => n.getAttribute("href"));
    for (const { url } of [...record.review.sources, ...record.registryIds]) {
      assert.ok(links.includes(url), `${record.id} Compare card missing link ${url}`);
    }
  }

  const toothPresets = Array.from(
    doc.getElementById("tooth-compare").querySelectorAll(".preset-btn"),
  );
  const orthoPreset = toothPresets.find(
    (b) => b.dataset.a === "pdl-integrated-implant" && b.dataset.b === "orthodontic-retention",
  );
  assert.ok(orthoPreset, "Missing Ligament-integrated Implant vs Orthodontic Retention preset");
  orthoPreset.dispatchEvent({ type: "click" });
  const orthoCard = doc.getElementById("tooth-compare-grid").children[1];
  assert.ok(orthoCard.textContent.includes(orthodonticRetention.comparison.evidence));
  assert.ok(orthoCard.textContent.includes(orthodonticRetention.comparison.limits));
  const orthoLinks = collectNodes(orthoCard)
    .filter((n) => n.tagName === "A")
    .map((n) => n.getAttribute("href"));
  for (const { url } of orthodonticRetention.review.sources) {
    assert.ok(orthoLinks.includes(url), `Orthodontic Compare card missing link ${url}`);
  }
});

test("Hair Myths parity (7 myths incl. follicleEditMyths) and grouped Hair Biology headings match React atlas", async () => {
  const { doc } = bootAtlas({ fetchImpl: recordFetch() });
  await flushMicrotasks();

  const mythsEl = doc.getElementById("hair-myths");
  assert.equal(mythsEl.children.length, 7, "Hair Myths must include 5 core + 2 follicleEditMyths");
  const mythHeadings = collectNodes(mythsEl)
    .filter((n) => n.tagName === "H2")
    .map((n) => n.textContent);
  assert.ok(mythHeadings.includes("Edit the follicle DNA and balding stops."));
  assert.ok(mythHeadings.includes("Edit a color gene and the hair changes."));
  assert.equal(mythsEl.textContent.includes("gRNA"), false);
  assert.equal(mythsEl.textContent.includes("Cas9"), false);

  const bioEl = doc.getElementById("hair-bio");
  const groupHeads = bioEl.querySelectorAll(".bio-group-head");
  assert.equal(groupHeads.length, 5);
  assert.ok(groupHeads.every((h) => h.tagName === "H2"));
  assert.deepEqual(
    groupHeads.map((h) => h.textContent),
    [
      "Follicle anatomy",
      "The cycle is the product",
      "Mechanisms & limits",
      "Key pathways & genes",
      "Follicle DNA edits (theoretical limits)",
    ],
  );
  const bioCardHeadings = collectNodes(bioEl)
    .filter((n) => n.tagName === "H3")
    .map((n) => n.textContent);
  assert.ok(bioCardHeadings.includes("Miniaturization"));
  assert.ok(bioCardHeadings.includes("The embryonic cap"));
  assert.ok(bioCardHeadings.includes("Stop pattern balding"));
  assert.ok(bioCardHeadings.includes("Change hair color"));
});

test("Static Tooth Lab (#tooth/lab) renders presets/controls, updates live readout, and matches src/lib/tooth-advice.mjs across all 243 (3^5) tissue states", async () => {
  assert.ok(html.includes('id="tooth-panel-lab"'), "docs/index.html missing #tooth-panel-lab");
  assert.ok(html.includes('id="tooth-lab"'), "docs/index.html missing #tooth-lab");

  const boot = bootAtlas({
    fetchImpl: recordFetch(),
    initialHash: "#tooth/lab",
  });
  await flushMicrotasks();

  const { doc, testHooks } = boot;
  assert.ok(testHooks && typeof testHooks.adviseTooth === "function", "missing __anagenTestHooks");
  assert.equal(doc.getElementById("tooth").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("tooth-panel-lab").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("tooth-tab-lab").getAttribute("aria-selected"), "true");
  assert.equal(doc.getElementById("tooth-tabs").querySelectorAll('[role="tab"]').length, 8);

  const labEl = doc.getElementById("tooth-lab");
  const presetBtns = labEl.querySelectorAll(".preset-btn");
  const fieldsets = labEl.querySelectorAll("fieldset");
  const optionBtns = labEl.querySelectorAll(".tooth-opt-btn");
  assert.equal(presetBtns.length, 6);
  assert.equal(fieldsets.length, 5);
  assert.equal(optionBtns.length, 15);
  assert.equal(presetBtns[0].getAttribute("aria-pressed"), "true");

  // Every scenario preset updates the live DOM readout identically to src/lib/tooth-advice.mjs
  for (let i = 0; i < testHooks.toothLabPresets.length; i += 1) {
    const preset = testHooks.toothLabPresets[i];
    presetBtns[i].dispatchEvent({ type: "click" });
    assert.equal(presetBtns[i].getAttribute("aria-pressed"), "true");
    const expected = srcAdviseTooth(preset.state);
    assert.equal(doc.getElementById("tooth-lab-title").textContent, expected.title);
    assert.equal(doc.getElementById("tooth-lab-body").textContent, expected.body);
    assert.equal(doc.getElementById("tooth-lab-path").textContent, expected.path);
    assert.equal(doc.getElementById("tooth-lab-germ").textContent, expected.germ);
    assert.equal(doc.getElementById("tooth-lab-original").textContent, expected.original);
  }

  // Individual tissue button clicks update state and flag contradictory empty-socket inputs live
  const clickOption = (tissue, option) => {
    const btn = optionBtns.find((b) => b.dataset.tissue === tissue && b.dataset.option === option);
    assert.ok(btn, `missing tooth lab option button ${tissue}=${option}`);
    btn.dispatchEvent({ type: "click" });
    assert.equal(btn.getAttribute("aria-pressed"), "true");
  };
  clickOption("enamel", "ok");
  clickOption("pulp", "na");
  clickOption("pdl", "ok");
  clickOption("bone", "ok");
  clickOption("gingiva", "recede");
  const customExpected = srcAdviseTooth({
    enamel: "ok",
    pulp: "na",
    pdl: "ok",
    bone: "ok",
    gingiva: "recede",
  });
  assert.equal(doc.getElementById("tooth-lab-title").textContent, customExpected.title);
  assert.equal(doc.getElementById("tooth-lab-body").textContent, customExpected.body);
  assert.match(doc.getElementById("tooth-lab-body").textContent, /Contradictory inputs flagged/);
  assert.match(doc.getElementById("tooth-lab-body").textContent, /Receded gingiva/);
  assert.equal(doc.getElementById("tooth-lab-path").textContent, customExpected.path);

  // Exhaustive 243-state (3^5) parity check between docs/atlas.js and src/lib/tooth-advice.mjs
  const opts = testHooks.toothTissueOptions;
  let checked = 0;
  for (const enamel of opts.enamel) {
    for (const pulp of opts.pulp) {
      for (const pdl of opts.pdl) {
        for (const bone of opts.bone) {
          for (const gingiva of opts.gingiva) {
            const state = {
              enamel: enamel.id,
              pulp: pulp.id,
              pdl: pdl.id,
              bone: bone.id,
              gingiva: gingiva.id,
            };
            const docsResult = { ...testHooks.adviseTooth(state) };
            const srcResult = srcAdviseTooth(state);
            assert.deepEqual(
              docsResult,
              srcResult,
              `Tooth Lab parity mismatch for ${JSON.stringify(state)}`,
            );
            checked += 1;
          }
        }
      }
    }
  }
  assert.equal(checked, 243);
});

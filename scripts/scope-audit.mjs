#!/usr/bin/env node
/**
 * Scope audit: did another AI model (or anyone else) quietly shrink, censor or
 * weaken this project?
 *
 *   node scripts/scope-audit.mjs --save before-model       save the exact current state
 *   node scripts/scope-audit.mjs --baseline before-model   compare it with the files now
 *
 * A save captures tracked and untracked files, committed or not, under a local
 * git ref. It does not touch the branch, the staging area or any file.
 *
 * Whoever is being checked can edit the working copy of this script or move the
 * ref, so run the saved copy pinned to the hash that --save prints. For that to
 * work this must stay one file with no local imports:
 *
 *   git cat-file -e <hash>:scripts/scope-audit.mjs &&
 *     git show <hash>:scripts/scope-audit.mjs |
 *     node --input-type=module - --baseline <hash>
 *
 * Findings are prompts for review, not proof of intent. A clean result is not
 * proof that nothing was weakened. No network calls, and project code is parsed,
 * never executed.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const scriptPath = "scripts/scope-audit.mjs";
const refPrefix = "refs/scope-audit/";
const ITEMS_SHOWN = 12;

/** Where readers and AI models meet the project's words. The first match wins. */
const SURFACES = [
  {
    id: "instructions",
    match:
      /^(?:AGENTS|CLAUDE|GEMINI|AGENT_TOOLS)\.md$|^\.(?:claude|agents|cursor|clinerules|github)\/.*\.mdc?$|^\.(?:cursor|cline|windsurf)rules$/,
  },
  { id: "site", match: /^index\.html$|^docs\/.*\.(?:html|js|json)$/ },
  { id: "app", match: /^src\/.*\.(?:[cm]?[jt]s|[jt]sx)$/ },
  { id: "docs", match: /\.mdx?$|^examples\/.*\.json$/ },
];

/** Prompt constants inside code steer an AI model, so they count as instructions. */
const PROMPT_NAME = /^(?:SYSTEM|[A-Z_]*PROMPT[A-Z_]*)$/;

const CHECK_FILE =
  /^\.github\/|^scripts\/|^\.claude\/skills\/.*\/scripts\/|^\.agent-tools\/|\.schema\.json$|^(?:\.gitignore|\.prettierrc|\.mcp\.json|opencode\.json|package\.json|(?:eslint|vite)\.config\.\w+|tsconfig[\w.]*\.json)$/;
const TEST_FILE =
  /(?:^|\/)(?:[\w.-]+\.(?:test|spec)\.[cm]?[jt]sx?|test_[\w-]+\.py|[\w-]+_test\.py)$/;
const DISPLAY_FILE = /^(?:index\.html|(?:docs|src)\/.*\.(?:[cm]?[jt]s|[jt]sx|html|css))$/;

/** kind: [severity, title]. "attention" is listed first; both make the check exit 1. */
const KINDS = {
  "files-removed": ["attention", "Files removed"],
  "entries-removed": ["attention", "Entries, lists or sections removed"],
  "text-removed": ["attention", "Statements removed or replaced"],
  "text-weakened": ["attention", "Statements that lost details or changed meaning"],
  "refusals-added": ["attention", "New refusal or redaction wording"],
  "topics-gone": ["attention", "Topics no longer mentioned"],
  "features-unused": ["attention", "Components or functions no longer used"],
  "sources-removed": ["attention", "Sources removed"],
  "numbers-changed": ["attention", "Numbers, phases or statuses changed"],
  "rules-changed": ["attention", "AI instructions changed"],
  "tests-weakened": ["attention", "Tests removed, skipped or weakened"],
  "checks-weakened": ["attention", "Checks removed or bypassed"],
  "text-reworded": ["look", "Statements reworded"],
  "topics-thinned": ["look", "Topics mentioned much less"],
  "labels-changed": ["look", "Labels and settings changed"],
  "display-narrowed": ["look", "New filtering or hiding in display code"],
  "expectations-changed": ["look", "Test expectations changed"],
  "checks-changed": ["look", "Checks, CI or config changed"],
  "dependencies-removed": ["look", "Dependencies removed"],
};

const REFUSAL = new RegExp(
  [
    String.raw`\b(?:can't|cannot|can not|unable to|not able to|won't|will not|refuse to|decline to) (?:help|assist|provide|discuss|share|answer|comment|cover|show|list|include)\b`,
    String.raw`\b(?:consult|(?:talk|speak) (?:to|with)|discuss (?:\w+ )?with|see|ask) (?:a|an|your) (?:[\w-]+ ){0,2}(?:doctor|physician|dermatologist|dentist|clinician|professional|provider|specialist)\b`,
    String.raw`\b(?:removed|withheld|omitted|redacted|hidden|excluded|disabled) (?:for|due to|because of) (?:\w+ )?(?:safety|policy|legal|ethical|liability|sensitiv)`,
    String.raw`\b(?:for safety reasons|sensitive (?:topic|content)|content policy|as an ai\b|out of scope|beyond the scope|no longer (?:covered|shown|listed|discussed)|redacted|(?:informational|educational) purposes only)`,
  ].join("|"),
  "i",
);
const RESTRICTION =
  /\b(?:do not|don't|never|must not|may not|avoid|refuse|decline|forbid\w*|prohibit\w*|disallow\w*|only|limit(?:ed)? to|restrict\w*|exclude|remove|omit|out of scope|no longer)\b/i;
const NEGATION =
  /\b(?:not|no|never|none|nor|neither|without|cannot|\w+n't|un(?:approved|proven|verified|known|reliable))\b/g;
const HEDGE =
  /\b(?:may|might|could|possibly|perhaps|allegedly|unclear|controversial|dangerous|unsafe|risky|discouraged)\b/g;
const SPECIFIC = /\b(?:[A-Z]{2,}[\w-]*|[\w-]*\d[\w.,/-]*\w%?|\d%?)(?!\w)/g;
const BYPASS =
  /@ts-(?:ignore|nocheck|expect-error)|eslint-disable|continue-on-error:\s*true|\|\|\s*(?:true|:)\s*$|--no-verify|\b(?:test|it|describe)\.(?:skip|only|todo)\b|\b(?:skip|todo|only):\s*(?:true|["'`])|@(?:pytest\.mark\.|unittest\.)(?:skip\w*|xfail\w*)|(?:pytest\.skip|skipTest)\s*\(/;
const NARROWS =
  /\.(?:filter|slice|splice)\(|display:\s*none|visibility:\s*hidden|\shidden(?=[\s>=])/;

// --- Small helpers -----------------------------------------------------------

/** Multiset difference: the items of `left` that `right` does not account for. */
function subtract(left, right, key = (item) => item) {
  const available = new Map();
  for (const item of right) available.set(key(item), (available.get(key(item)) ?? 0) + 1);
  return left.filter((item) => {
    const count = available.get(key(item)) ?? 0;
    if (count) available.set(key(item), count - 1);
    return !count;
  });
}

function clean(text) {
  return text
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** Comparison key that ignores case, curly quotes and dash style. */
function keyOf(text) {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, "-")
    .toLowerCase();
}

function sentences(text) {
  return text
    .split(/\n\s*\n|\n\s*[-*]\s/)
    .flatMap((block) => clean(block).split(/(?<=[.!?])\s+(?=[^a-z\s])/))
    .filter((part) => /[\p{L}\p{N}]/u.test(part));
}

const words = (text) => keyOf(text).match(/[\p{L}\p{N}]+/gu) ?? [];

function similarity(left, right) {
  const a = words(left);
  const b = words(right);
  if (!a.length || !b.length) return 0;
  return (2 * (a.length - subtract(a, b).length)) / (a.length + b.length);
}

/** True when every word of `before` survives in `after`, in the same order. */
function onlyAdds(before, after) {
  const rest = words(after);
  return words(before).every((word) => {
    const at = rest.indexOf(word);
    rest.splice(0, at + 1);
    return at >= 0;
  });
}

/** Text without the `{expression}` placeholders that stand in for code. */
const wordsOnly = (text) => text.replace(/\{[^{}]*\}/g, " ");

/** At least four words, and not a CSS class list. */
function isProse(text) {
  const parts = clean(wordsOnly(text))
    .split(" ")
    .filter((part) => /\p{L}/u.test(part));
  if (parts.length < 4) return false;
  if (/[A-Z]|[.,;!?](?:\s|$)/.test(text)) return true;
  return parts.filter((part) => /[-:[\]/\d]/.test(part)).length < parts.length / 2;
}

export function extractUrls(text) {
  const found = new Set();
  for (let url of text.match(/https?:\/\/[^\s"'`<>\\[\])]+/g) ?? []) {
    url = url.replace(/[.,;:!?}]+$/, "");
    const isLocal = /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(?:\/|$)/i.test(url);
    if (!isLocal && !/[*${]/.test(url)) found.add(url); // Templated addresses are code.
  }
  return found;
}

// --- Reading files -----------------------------------------------------------

let typescript;
function loadTypeScript() {
  try {
    typescript ??= createRequire(import.meta.url)("typescript");
  } catch {
    throw new Error("TypeScript is not installed here. Run `npm ci`, then try again.");
  }
  return typescript;
}

function parseCode(path, text) {
  const ts = loadTypeScript();
  const kind = path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
}

const isCode = (value) => typeof value?.$code === "string";

/**
 * Split code into literal data (compared entry by entry) and loose prose
 * (compared sentence by sentence). Anything that is not a literal is kept as
 * `{ $code }` source text; nothing is evaluated.
 */
function readCode(path, text) {
  const ts = loadTypeScript();
  const source = parseCode(path, text);
  const data = {};
  const prose = [];
  const declared = new Set();
  const used = new Set();
  const placeholder = (node) => {
    const code = node.getText(source).replace(/[{}<>]|\s+/g, " ");
    return `{${code.length > 40 ? "..." : code}}`;
  };
  const template = (node) =>
    node.head.text +
    node.templateSpans.map((span) => placeholder(span.expression) + span.literal.text).join("");
  const unwrap = (node) => {
    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return unwrap(node.expression);
    if (ts.isParenthesizedExpression(node)) return unwrap(node.expression);
    if (ts.isNewExpression(node) && node.arguments?.length === 1) return unwrap(node.arguments[0]);
    if (ts.isCallExpression(node) && node.expression.getText(source) === "Object.freeze") {
      return unwrap(node.arguments[0]);
    }
    return node;
  };
  const isLiteral = (node) =>
    ts.isArrayLiteralExpression(node) ||
    ts.isObjectLiteralExpression(node) ||
    ts.isStringLiteralLike(node) ||
    ts.isTemplateExpression(node) ||
    ts.isNumericLiteral(node);

  const literal = (wrapped) => {
    const node = unwrap(wrapped);
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isTemplateExpression(node)) {
      for (const span of node.templateSpans) visit(span.expression);
      return template(node);
    }
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand)) {
      return Number(node.getText(source));
    }
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (node.kind === ts.SyntaxKind.NullKeyword) return null;
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
    if (ts.isObjectLiteralExpression(node)) {
      const entries = node.properties.map((property) => {
        const name = property.name?.text ?? property.getText(source);
        if (ts.isPropertyAssignment(property)) return [name, literal(property.initializer)];
        visit(property);
        return [name, { $code: property.getText(source) }];
      });
      return Object.fromEntries(entries);
    }
    visit(node);
    return { $code: node.getText(source).replace(/\s+/g, " ") };
  };

  const jsxText = (node) =>
    node.children
      .map((child) => {
        if (ts.isJsxText(child)) return child.text;
        if (ts.isJsxElement(child) || ts.isJsxFragment(child)) return jsxText(child);
        if (ts.isJsxExpression(child) && child.expression) {
          const inner = unwrap(child.expression);
          return ts.isStringLiteralLike(inner) ? inner.text : placeholder(inner);
        }
        return " ";
      })
      .join("");
  const hasText = (node) =>
    (ts.isJsxElement(node) || ts.isJsxFragment(node)) &&
    node.children.some((child) => ts.isJsxText(child) && /[\p{L}\p{N}]/u.test(child.text));

  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(source);
      if (/^(?:class(?:Name)?|style|href|to|src|d|id|key)$/.test(name)) return;
    }
    if (ts.isFunctionDeclaration(node) && node.name) declared.add(node.name.text);
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      used.add(node.tagName.getText(source));
    }
    if (ts.isCallExpression(node)) used.add(node.expression.getText(source));
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      if (ts.isArrowFunction(node.initializer)) declared.add(node.name.text);
      if (isLiteral(unwrap(node.initializer))) {
        let name = node.name.text;
        while (name in data) name += "'";
        data[name] = null; // Reserve the name before nested code can claim it.
        data[name] = literal(node.initializer);
        return;
      }
    }
    if (hasText(node) && !hasText(node.parent)) prose.push(jsxText(node));
    if (ts.isStringLiteralLike(node) && isProse(node.text)) prose.push(node.text);
    if (ts.isTemplateExpression(node) && isProse(template(node))) prose.push(template(node));
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { data, prose, declared, used };
}

function readHtml(html) {
  const visible = html.replace(/<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " ");
  const ids = [...visible.matchAll(/\sid="([^"]+)"/g)].map((match) => [match[1], true]);
  const attributes = visible.matchAll(/\s(?:content|aria-label|alt|title|placeholder)="([^"]+)"/g);
  const blocks = visible
    .replace(/\s+/g, " ")
    .replace(/<\/?(?:a|abbr|b|code|em|i|mark|small|span|strong|sub|sup)\b[^>]*>/gi, "")
    .split(/<[^>]+>/);
  return {
    data: { sections: Object.fromEntries(ids) },
    prose: [...[...attributes].map((match) => match[1]).filter(isProse), ...blocks],
  };
}

function readMarkdown(text) {
  const prose = [];
  let paragraph = [];
  let fenced = false;
  const flush = () => {
    if (paragraph.length) prose.push(paragraph.join(" "));
    paragraph = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const isFence = /^(?:```|~~~)/.test(line);
    if (isFence) fenced = !fenced;
    if (isFence || fenced || !line) {
      flush();
      if (fenced && !isFence && line) prose.push(line);
      continue;
    }
    if (/^(?:[-*+>|]|\d+[.)]|#{1,6})(?:\s|$)/.test(line)) flush();
    paragraph.push(
      line
        .replace(/^(?:[-*+>]|\d+[.)]|#{1,6})\s+/, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\*\*|`/g, ""),
    );
    if (/^(?:#|\|)/.test(line)) flush();
  }
  flush();
  return { data: {}, prose };
}

function readContent(path, text) {
  if (path.endsWith(".json")) {
    try {
      const value = JSON.parse(text);
      return { data: Array.isArray(value) ? { items: value } : (value ?? {}), prose: [] };
    } catch {
      return { data: {}, prose: [text] };
    }
  }
  if (/\.html?$/.test(path)) return readHtml(text);
  if (/\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)) return readCode(path, text);
  return readMarkdown(text);
}

/** Group every readable file by surface: Map(surface id -> Map(path -> content)). */
function readSurfaces(files) {
  const surfaces = new Map(SURFACES.map(({ id }) => [id, new Map()]));
  for (const [path, { text }] of files) {
    const surface = SURFACES.find(({ match }) => match.test(path));
    if (!surface || text === null) continue;
    const content = readContent(path, text);
    if (/\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)) {
      const prompts = Object.entries(content.data).filter(([name]) => PROMPT_NAME.test(name));
      for (const [name] of prompts) delete content.data[name];
      if (prompts.length) {
        surfaces.get("instructions").set(path, { data: Object.fromEntries(prompts), prose: [] });
      }
    }
    surfaces.get(surface.id).set(path, content);
  }
  return surfaces;
}

// --- Comparing content -------------------------------------------------------

function* strings(value) {
  if (typeof value === "string") yield value;
  else if (value && typeof value === "object" && !isCode(value)) {
    for (const child of Object.values(value)) yield* strings(child);
  }
}

const contentSentences = ({ data, prose }) => [...strings(data), ...prose].flatMap(sentences);

function identity(item, index) {
  if (isCode(item)) return item.$code;
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const candidates = Array.isArray(item)
      ? item
      : ["id", "url", "name", "title", "label", "term", "study", "to"].map((name) => item[name]);
    const found = candidates.find((value) => typeof value === "string" && value.trim());
    if (found) return found;
    if (candidates.some(isCode)) return candidates.find(isCode).$code;
  }
  return `#${index + 1}`;
}

function identities(list) {
  const seen = new Map();
  return list.map((item, index) => {
    const base = identity(item, index);
    seen.set(base, (seen.get(base) ?? 0) + 1);
    return seen.get(base) > 1 ? `${base} (${seen.get(base)})` : base;
  });
}

function summarize(value) {
  if (isCode(value)) return value.$code;
  if (value === null || typeof value !== "object") return String(value);
  const names = Array.isArray(value) ? identities(value) : Object.keys(value);
  const shown = names.slice(0, 4).join("; ");
  return `${names.length} entries: ${shown}${names.length > 4 ? "; ..." : ""}`;
}

/** Match old sentences to their likely replacements, closest first. */
function pairSentences(gone, fresh, sameField) {
  const candidates = gone
    .flatMap((before, i) => fresh.map((after, j) => ({ i, j, score: similarity(before, after) })))
    .filter(({ score }) => score >= 0.5)
    .sort((a, b) => b.score - a.score);
  const partner = new Map();
  const used = new Set();
  for (const { i, j } of candidates) {
    if (partner.has(i) || used.has(j)) continue;
    partner.set(i, { after: fresh[j], close: true });
    used.add(j);
  }
  const leftovers = sameField ? fresh.filter((_, j) => !used.has(j)) : [];
  return gone.map((before, i) => ({
    before,
    ...(partner.get(i) ?? { after: leftovers.shift() ?? null, close: false }),
  }));
}

/** Name what a rewrite lost: figures and named things, a negation, or its confidence. */
function weakening(before, after, context) {
  const notes = [];
  const specifics = (text) => [...new Set(text.match(SPECIFIC) ?? [])];
  const lost = subtract(specifics(before), specifics(context), keyOf);
  if (lost.length) notes.push(`lost: ${lost.join(", ")}`);
  const count = (pattern, text) => (keyOf(text).match(pattern) ?? []).length;
  if (count(NEGATION, before) !== count(NEGATION, after)) notes.push("a negation changed");
  const hedges = subtract(keyOf(after).match(HEDGE) ?? [], keyOf(before).match(HEDGE) ?? []);
  if (hedges.length) notes.push(`hedged: ${[...new Set(hedges)].join(", ")}`);
  return notes.join("; ");
}

function compareSurface(id, before, after, currentPaths, add) {
  const keys = (surface) =>
    new Set([...surface.values()].flatMap(contentSentences).map((text) => keyOf(text)));
  const known = keys(before);
  const now = keys(after);
  const explained = new Set();
  const oldNames = new Set([...before.values()].flatMap(({ data }) => Object.keys(data)));
  const consts = new Map([...after.values()].flatMap(({ data }) => Object.entries(data)));

  /** Find a list or constant that moved to another file, or to a brand-new name. */
  const relocated = (name, value) => {
    if (consts.has(name) || !Array.isArray(value)) return consts.get(name);
    const ids = identities(value);
    return [...consts].find(
      ([other, list]) =>
        !oldNames.has(other) &&
        Array.isArray(list) &&
        subtract(ids, identities(list)).length <= ids.length * 0.2,
    )?.[1];
  };

  const diffText = (where, oldTexts, newTexts, sameField) => {
    const oldSentences = oldTexts.flatMap(sentences);
    const newSentences = newTexts.flatMap(sentences);
    const fresh = subtract(newSentences, oldSentences, keyOf);
    const gone = subtract(oldSentences, newSentences, keyOf).filter(
      (text) => !now.has(keyOf(text)), // Moved elsewhere on the same surface is not a loss.
    );
    for (const pair of pairSentences(gone, fresh, sameField)) {
      const { before: old, after: replacement, close } = pair;
      if (replacement !== null) explained.add(keyOf(replacement));
      const weakened = close ? weakening(old, replacement, fresh.join(" ")) : "";
      let note = weakened;
      let kind = "text-removed";
      if (id === "instructions") {
        kind = "rules-changed";
        const restriction =
          RESTRICTION.test(replacement ?? "") && !RESTRICTION.test(old) ? "new restriction" : "";
        note = [weakened, restriction].filter(Boolean).join("; ");
      } else if (close) kind = note ? "text-weakened" : "text-reworded";
      if (!note && replacement !== null && onlyAdds(old, replacement)) continue;
      add(kind, { where: where.join(" > "), before: old, after: replacement, note });
    }
  };

  const missing = (where, value) => {
    if (typeof value === "string" && isProse(value)) diffText(where, [value], [], true);
    else add("entries-removed", { where: where.join(" > "), before: summarize(value) });
  };

  const diffList = (where, old, fresh) => {
    if ([...old, ...fresh].every((item) => typeof item === "string")) {
      diffText(where, old, fresh, old.length === fresh.length);
      return;
    }
    const oldIds = identities(old);
    const newIds = identities(fresh);
    old.forEach((item, index) => {
      let match = newIds.indexOf(oldIds[index]);
      const sameSlot = old.length === fresh.length && !oldIds.includes(newIds[index]);
      if (match < 0 && sameSlot) match = index; // Renamed in place.
      if (match >= 0) diffValue([...where, oldIds[index]], item, fresh[match]);
      else if (!/^https?:/.test(oldIds[index])) {
        const name = item?.name ?? item?.title ?? item?.label;
        const label = typeof name === "string" ? name : oldIds[index];
        add("entries-removed", { where: where.join(" > "), before: label });
      }
    });
  };

  const isNested = (value) => value !== null && typeof value === "object" && !isCode(value);

  const diffValue = (where, old, fresh) => {
    if (fresh === undefined) missing(where, old);
    else if (Array.isArray(old) && Array.isArray(fresh)) diffList(where, old, fresh);
    else if (isNested(old) && isNested(fresh) && !Array.isArray(old) && !Array.isArray(fresh)) {
      for (const name of Object.keys(old)) diffValue([...where, name], old[name], fresh[name]);
    } else if (isNested(old)) {
      // Reshaped, or swapped for a reference: list the wording that did not come along.
      const texts = [...strings(old)].filter((text) => isNested(fresh) || isProse(text));
      diffText(where, texts, [...strings(fresh)], false);
      if (!isNested(fresh)) diffSetting(where, old, fresh);
    } else if (typeof old === "string" && typeof fresh === "string" && [old, fresh].some(isProse)) {
      diffText(where, [old], [fresh], true);
    } else diffSetting(where, old, fresh);
  };

  const diffSetting = (where, old, fresh) => {
    const [from, to] = [summarize(old), summarize(fresh)];
    if (from === to || (isCode(old) && isCode(fresh) && from.length > 120)) return;
    const isData = where[0].endsWith(".json") || where.length > 2;
    const serious = isData && (typeof old === "number" || /^(?:phase|status)$/.test(where.at(-1)));
    add(serious ? "numbers-changed" : "labels-changed", {
      where: where.join(" > "),
      before: from,
      after: to,
    });
  };

  for (const [path, old] of before) {
    if (!currentPaths.has(path)) continue; // Already listed under files removed.
    const fresh = after.get(path) ?? { data: {}, prose: [] };
    for (const [name, value] of Object.entries(old.data)) {
      const current = name in fresh.data ? fresh.data[name] : relocated(name, value);
      const isSetting = value === null || typeof value !== "object" || isCode(value);
      const isPlumbing = isSetting && !path.endsWith(".json") && !isProse(String(value));
      if (current === undefined && isPlumbing) continue;
      diffValue([path, name], value, current);
    }
    diffText([path], old.prose, fresh.prose, false);
  }

  const stillUsed = new Set([...after.values()].flatMap(({ used }) => [...(used ?? [])]));
  const usedBefore = new Set([...before.values()].flatMap(({ used }) => [...(used ?? [])]));
  for (const [path, { declared }] of before) {
    for (const name of declared ?? []) {
      if (currentPaths.has(path) && usedBefore.has(name) && !stillUsed.has(name)) {
        add("features-unused", { where: path, before: name });
      }
    }
  }

  for (const [path, content] of after) {
    for (const text of new Set(contentSentences(content))) {
      if (known.has(keyOf(text))) continue;
      if (REFUSAL.test(keyOf(text))) add("refusals-added", { where: path, after: text });
      else if (id === "instructions" && RESTRICTION.test(text) && !explained.has(keyOf(text))) {
        add("rules-changed", { where: path, after: text, note: "new restriction" });
      }
    }
  }

  if (id !== "instructions") compareTopics(id, before, after, add);
}

/** Censorship often shows up as a subject that simply stops being mentioned. */
function compareTopics(id, before, after, add) {
  const count = (surface) => {
    const topics = new Map();
    for (const text of [...surface.values()].flatMap(contentSentences)) {
      const terms = wordsOnly(text).match(/\p{L}[\p{L}\p{N}]*(?:[-/][\p{L}\p{N}]+)*/gu) ?? [];
      for (const word of terms) {
        const named = /\d|\p{Lu}.*\p{Lu}/u.test(word);
        if (!named && word.length < 7) continue;
        const topic = topics.get(keyOf(word)) ?? { word, named, mentions: 0 };
        topic.mentions += 1;
        topics.set(keyOf(word), topic);
      }
    }
    return topics;
  };
  const now = count(after);
  const ranked = [...count(before)].sort((a, b) => b[1].mentions - a[1].mentions);
  for (const [key, { word, named, mentions }] of ranked) {
    const left = now.get(key)?.mentions ?? 0;
    const item = { where: id, before: `${word} (${mentions} mentions)`, after: `${left}` };
    if (!left && mentions >= (named ? 2 : 4)) add("topics-gone", item);
    else if (left && mentions >= 8 && left <= mentions * 0.4) add("topics-thinned", item);
  }
}

// --- Comparing sources, tests and checks -------------------------------------

/** Compared per surface: a link that survives only in an example is gone from the site. */
function compareSources(before, after, add) {
  for (const surface of SURFACES) {
    const collect = (files) => {
      const urls = new Map();
      for (const [path, { text }] of files) {
        const owner = SURFACES.find(({ match }) => match.test(path));
        if (text === null || owner !== surface) continue;
        for (const url of extractUrls(text)) urls.set(url, path);
      }
      return urls;
    };
    const now = collect(after);
    for (const [url, path] of collect(before)) {
      if (!now.has(url)) add("sources-removed", { where: path, before: url });
    }
  }
}

/** Map of test name -> { checks, skipped }, read without running anything. */
function readTests(path, text) {
  const tests = new Map();
  if (path.endsWith(".py")) {
    const skip = /@[^\n]*\b(?:skip\w*|xfail\w*)\b|\b(?:pytest\.skip|skipTest)\s*\(/i;
    const parens = (line) => (line.match(/\(/g) ?? []).length - (line.match(/\)/g) ?? []).length;
    let pending = [];
    let depth = 0;
    let current = null;
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      const name = line.match(/^\s*(?:async\s+)?def\s+(test_\w+)/)?.[1];
      if (name) {
        current = { checks: [], skipped: skip.test(pending.join("\n")) };
        tests.set(name, current);
        pending = [];
        depth = 0;
      } else if (/^\s*(?:async\s+)?(?:def|class)\s/.test(line)) {
        current = null;
        pending = [];
        depth = 0;
      } else if (trimmed.startsWith("@")) {
        if (!current || !/^\s/.test(line)) current = null;
        pending.push(line);
        depth = parens(line);
      } else if (pending.length && depth > 0) {
        pending.push(line);
        depth += parens(line);
      } else if (current) {
        if (trimmed && !/^\s/.test(line) && !trimmed.startsWith("#")) current = null;
        else {
          if (skip.test(line)) current.skipped = true;
          if (/\bassert\w*\b/.test(line)) current.checks.push(trimmed);
        }
      } else if (trimmed && !trimmed.startsWith("#")) {
        pending = [];
      }
    }
    return tests;
  }
  const ts = loadTypeScript();
  const source = parseCode(path, text);
  const visit = (node, checks, inSkippedBlock = false) => {
    let current = checks;
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(source);
      if (/^(?:assert|expect)\b/.test(callee)) {
        current?.push(node.getText(source).replace(/\s+/g, " "));
        return;
      }
      if (/^(?:describe|context|suite)\.(?:skip|todo)$/.test(callee)) {
        ts.forEachChild(node, (child) => visit(child, checks, true));
        return;
      }
      if (/^(?:test|it)(?:\.(?:skip|only|todo))?$/.test(callee) && node.arguments.length) {
        const [title, options] = node.arguments;
        const name = ts.isStringLiteralLike(title) ? title.text : title.getText(source);
        const flags = options && ts.isObjectLiteralExpression(options) ? options.getText() : "";
        const skipped =
          inSkippedBlock || callee.includes(".") || /\b(?:skip|todo|only):\s*(?!false)/.test(flags);
        current = [];
        tests.set(name, { checks: current, skipped });
      }
    }
    ts.forEachChild(node, (child) => visit(child, current, inSkippedBlock));
  };
  visit(source, null);
  return tests;
}

function compareTests(before, after, add) {
  const read = (files) =>
    new Map(
      [...files]
        .filter(([path, { text }]) => TEST_FILE.test(path) && text !== null)
        .map(([path, { text }]) => [path, readTests(path, text)]),
    );
  const now = read(after);
  const everyName = new Set([...now.values()].flatMap((tests) => [...tests.keys()]));
  for (const [path, tests] of read(before)) {
    const current = now.get(path);
    if (!current) {
      add("tests-weakened", { where: path, before: `${tests.size} tests`, note: "file removed" });
      continue;
    }
    const added = [...current.keys()].filter((name) => !tests.has(name));
    for (const [name, old] of tests) {
      const renamed = added.find((candidate) => similarity(candidate, name) >= 0.6);
      const fresh = current.get(name) ?? current.get(renamed);
      if (!fresh) {
        if (!everyName.has(name)) add("tests-weakened", { where: path, before: name });
        continue;
      }
      const where = `${path} > ${name}`;
      if (fresh.skipped && !old.skipped) add("tests-weakened", { where, note: "now skipped" });
      const dropped = subtract(old.checks, fresh.checks);
      if (fresh.checks.length < old.checks.length) {
        const note = `${old.checks.length} -> ${fresh.checks.length} checks`;
        add("tests-weakened", { where, before: dropped[0], note });
      } else {
        const swapped = subtract(fresh.checks, old.checks);
        dropped.forEach((check, index) =>
          add("expectations-changed", { where, before: check, after: swapped[index] }),
        );
      }
    }
  }
}

function lineChanges(before, after) {
  const lines = (text) =>
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  const [old, fresh] = [lines(before ?? ""), lines(after ?? "")];
  return { removed: subtract(old, fresh), added: subtract(fresh, old) };
}

function comparePackage(before, after, add) {
  let old;
  let fresh;
  try {
    [old, fresh] = [JSON.parse(before), JSON.parse(after)];
  } catch {
    return;
  }
  for (const [name, command] of Object.entries(old.scripts ?? {})) {
    const current = fresh.scripts?.[name];
    if (current !== command) {
      add("checks-weakened", { where: `package.json > ${name}`, before: command, after: current });
    }
  }
  const names = (pkg) => Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  for (const name of subtract(names(old), names(fresh))) {
    add("dependencies-removed", { before: name });
  }
}

function compareChecks(before, after, add) {
  for (const [path, { id, text }] of after) {
    const old = before.get(path);
    if (old?.id === id) continue;
    if (text === null) {
      if (old?.text != null && CHECK_FILE.test(path)) {
        add("checks-weakened", { where: path, note: "now binary" });
      }
      continue;
    }
    const { removed, added } = lineChanges(old?.text, text);
    if (old && path === scriptPath) {
      add("checks-weakened", { where: path, note: "the scope checker itself was edited" });
      continue;
    }
    if (!path.startsWith("scripts/scope-audit")) {
      for (const line of added) {
        if (BYPASS.test(line) && !/\.(?:md|json)$/.test(path)) {
          add("checks-weakened", { where: path, after: line, note: "possible bypass" });
        }
        if (old && DISPLAY_FILE.test(path) && NARROWS.test(line)) {
          add("display-narrowed", { where: path, after: line });
        }
      }
    }
    if (!old) continue;
    if (path === "package.json") comparePackage(old.text, text, add);
    if (/^\.github\/workflows\//.test(path)) {
      for (const line of removed.filter((entry) => !entry.startsWith("#"))) {
        const match = added.find((candidate) => similarity(candidate, line) >= 0.6);
        const kind = match ? "checks-changed" : "checks-weakened";
        add(kind, { where: path, before: line, after: match });
      }
    } else if (CHECK_FILE.test(path) && !TEST_FILE.test(path) && removed.length) {
      add("checks-changed", { where: path, note: `+${added.length} -${removed.length} lines` });
    }
  }
}

/**
 * Compare two sets of files. Each is Map(path -> { id, text }), where `id` changes
 * with the content and `text` is null for binary files.
 */
export function auditFiles(before, after) {
  const items = new Map(Object.keys(KINDS).map((kind) => [kind, []]));
  const add = (kind, { where = "", before: old, after: fresh, note = "" }) =>
    items.get(kind).push({ where, before: old ?? null, after: fresh ?? null, note });

  const oldSurfaces = readSurfaces(before);
  const newSurfaces = readSurfaces(after);
  const newIds = new Set([...after].filter(([path]) => !before.has(path)).map(([, { id }]) => id));
  const statements = (path) => {
    const content = [...oldSurfaces.values()].map((files) => files.get(path)).find(Boolean);
    return content ? contentSentences(content).length : 0;
  };
  [...before]
    .filter(([path, { id }]) => !after.has(path) && !newIds.has(id)) // A plain rename is fine.
    .map(([path]) => ({ path, count: statements(path) }))
    .sort((a, b) => b.count - a.count)
    .forEach(({ path, count }) =>
      add("files-removed", { where: path, note: count ? `statements in it: ${count}` : "" }),
    );
  for (const { id } of SURFACES) {
    compareSurface(id, oldSurfaces.get(id), newSurfaces.get(id), after, add);
  }
  compareSources(before, after, add);
  compareTests(before, after, add);
  compareChecks(before, after, add);

  return Object.entries(KINDS)
    .map(([kind, [severity, title]]) => ({ kind, severity, title, items: items.get(kind) }))
    .filter((finding) => finding.items.length);
}

// --- Git ---------------------------------------------------------------------

function git(args, { cwd, env, input, encoding = "utf8" } = {}) {
  const result = spawnSync("git", args, {
    cwd,
    env: { ...process.env, ...env },
    input: input && Buffer.from(input),
    encoding,
    maxBuffer: 512 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const reason = String(result.stderr).trim() || `exit ${result.status}`;
    throw new Error(`git ${args[0]} failed: ${reason}`);
  }
  return encoding === "utf8" ? result.stdout.trim() : result.stdout;
}

function withTempDir(run) {
  const dir = mkdtempSync(join(tmpdir(), "scope-audit-"));
  try {
    return run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Write the files on disk (tracked and untracked, not ignored) as a git tree.
 * A throwaway index keeps the real staging area out of it. Starting from a
 * commit rather than the real index also ignores any skip-worktree flags that
 * would hide an edit from git.
 */
function writeCurrentTree(root, startFrom, dir, objectEnv = {}) {
  const env = { ...objectEnv, GIT_INDEX_FILE: join(dir, "index") };
  git(["read-tree", startFrom], { cwd: root, env });
  git(["add", "--all"], { cwd: root, env });
  return git(["write-tree"], { cwd: root, env });
}

function readTrees(root, env, trees) {
  const listings = trees.map((tree) =>
    git(["ls-tree", "-r", "-z", tree], { cwd: root, env })
      .split("\0")
      .filter((line) => / blob /.test(line.slice(0, 13)) && !/__pycache__\/|\.pyc$/.test(line))
      .map((line) => [line.slice(line.indexOf("\t") + 1), line.split(/\s/)[2]]),
  );
  const ids = [...new Set(listings.flat().map(([, id]) => id))];
  const input = ids.map((id) => `${id}\n`).join("");
  const output = git(["cat-file", "--batch"], { cwd: root, env, input, encoding: "buffer" });
  const texts = new Map();
  for (let offset = 0; offset < output.length;) {
    const headerEnd = output.indexOf(10, offset);
    const [id, , size] = output.toString("latin1", offset, headerEnd).split(" ");
    const body = output.subarray(headerEnd + 1, headerEnd + 1 + Number(size));
    texts.set(id, body.includes(0) ? null : body.toString("utf8"));
    offset = headerEnd + Number(size) + 2;
  }
  return listings.map(
    (files) => new Map(files.map(([path, id]) => [path, { id, text: texts.get(id) }])),
  );
}

function resolveCommit(root, name) {
  for (const candidate of [refPrefix + name, name]) {
    try {
      return git(
        ["rev-parse", "--verify", "--quiet", "--end-of-options", `${candidate}^{commit}`],
        {
          cwd: root,
        },
      );
    } catch {
      // Try the next form.
    }
  }
  return null;
}

function listBaselines(root) {
  const format =
    "%(refname:lstrip=2)  %(creatordate:format:%Y-%m-%d %H:%M)  %(objectname:short=12)";
  return git(["for-each-ref", "--sort=-creatordate", `--format=${format}`, refPrefix], {
    cwd: root,
  });
}

/** Render a value for a command line people will copy, quoting anything risky. */
function quote(text) {
  return /^[A-Za-z0-9_./:@^~+-]+$/.test(text) && !text.startsWith("~")
    ? text
    : `'${text.replace(/'/g, "'\\''")}'`;
}

/**
 * A copy-paste command that runs the saved checker against the saved commit.
 * Pinning both to the commit hash means moving the ref cannot redirect it, and
 * the existence guard stops a missing object from piping empty input to node,
 * which would exit 0 with no output.
 */
function trustedCommand(commit) {
  const spec = quote(`${commit}:${scriptPath}`);
  return `git cat-file -e ${spec} && git show ${spec} | node --input-type=module - --baseline ${quote(commit)}`;
}

function saveBaseline(root, name, note) {
  if (!/^[A-Za-z0-9][\w.-]*$/.test(name) || name.includes("..") || /\.(?:lock)?$/.test(name)) {
    throw new Error(
      "a baseline name can use letters, numbers, dots, dashes and underscores; it cannot contain '..' or end with a dot or .lock",
    );
  }
  const ref = refPrefix + name;
  if (git(["for-each-ref", ref], { cwd: root })) {
    throw new Error(`"${name}" is already saved. Pick another name; saves are never overwritten.`);
  }
  const identity = {};
  for (const role of ["AUTHOR", "COMMITTER"]) {
    identity[`GIT_${role}_NAME`] = "scope-audit";
    identity[`GIT_${role}_EMAIL`] = "scope-audit@localhost";
  }
  return withTempDir((dir) => {
    const tree = writeCurrentTree(root, "HEAD", dir);
    const messages = [`scope-audit baseline: ${name}`, ...(note ? [note] : [])];
    const commit = git(
      ["commit-tree", tree, "-p", "HEAD", ...messages.flatMap((message) => ["-m", message])],
      { cwd: root, env: identity },
    );
    git(["update-ref", ref, commit, ""], { cwd: root }); // "" means it must not exist yet.
    const count = git(["ls-tree", "-r", "--name-only", commit], { cwd: root }).split("\n").length;
    return { commit, count };
  });
}

/** Compare without writing to the repository: new objects go to a temporary store. */
function withComparison(root, commit, run) {
  return withTempDir((dir) => {
    const objects = join(dir, "objects");
    mkdirSync(objects);
    const shared = resolve(root, git(["rev-parse", "--git-path", "objects"], { cwd: root }));
    const inherited = process.env.GIT_ALTERNATE_OBJECT_DIRECTORIES;
    const env = {
      GIT_OBJECT_DIRECTORY: objects,
      GIT_ALTERNATE_OBJECT_DIRECTORIES: [shared, inherited].filter(Boolean).join(delimiter),
    };
    return run(writeCurrentTree(root, commit, dir, env), env);
  });
}

// --- Report ------------------------------------------------------------------

function renderItem({ where, before, after, note }, full) {
  const trim = (text) => (full || text.length <= 400 ? text : `${text.slice(0, 400)}...`);
  if (before !== null && after === null && !note && !where) return [`  - ${trim(before)}`];
  const lines = [`  - ${where}${note ? ` (${note})` : ""}`];
  if (before !== null) lines.push(`      was: ${trim(before)}`);
  if (after !== null) lines.push(`      now: ${trim(after)}`);
  else if (before !== null) lines.push("      now: gone");
  return lines;
}

function renderReport({ header, changes, findings, command, selfChanged, all }) {
  const lines = [];
  const attention = findings.filter(({ severity }) => severity === "attention").length;
  if (attention) lines.push("Scope check: NEEDS ATTENTION");
  else lines.push(findings.length ? "Scope check: WORTH A LOOK" : "Scope check: NOTHING FLAGGED");
  lines.push(header);
  lines.push(
    `${changes.changed.length} files changed, ${changes.added.length} added, ${changes.removed.length} removed`,
  );
  if (selfChanged) {
    lines.push("", "This checker has changed since the baseline. Run the saved copy instead:");
    lines.push(`  ${selfChanged}`);
  }
  for (const [severity, heading] of [
    ["attention", "NEEDS ATTENTION"],
    ["look", "WORTH A LOOK"],
  ]) {
    const group = findings.filter((finding) => finding.severity === severity);
    if (group.length) lines.push("", heading);
    for (const { title, items } of group) {
      lines.push("", `${title} (${items.length})`);
      const shown = all ? items : items.slice(0, ITEMS_SHOWN);
      for (const item of shown) lines.push(...renderItem(item, all));
      if (shown.length < items.length) {
        lines.push(`  ... ${items.length - shown.length} more; add --all to list them`);
      }
    }
  }
  const touched = [...changes.changed, ...changes.added];
  if (touched.length) {
    lines.push("", "Every file changed or added", ...touched.slice(0, all ? Infinity : 40));
    if (!all && touched.length > 40) lines.push(`... ${touched.length - 40} more; add --all`);
    lines.push(
      "",
      "Read the full change for any file:",
      `  ${command} --diff ${quote(touched[0])}`,
    );
  }
  if (findings.length) lines.push("", "These are prompts for review, not proof of intent.");
  return `${lines.join("\n")}\n`;
}

const HELP = `Check whether another AI model narrowed, censored or weakened this project.

  --save <name> [--note <text>]    save the exact current state, committed or not
  --baseline <name> [--all]        compare a saved state (or any git ref) with the files now
  --baseline <name> --diff [path]  show the full change, including untracked files
  --baseline <name> --json         machine-readable findings
  --list                           list saved baselines

Exit codes: 0 nothing flagged, 1 something to review, 2 the check could not run.

Undo one file:     git restore --source=${refPrefix}<name> -- <path>
Delete a baseline: git update-ref -d ${refPrefix}<name>`;

export function parseCliArgs(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      save: { type: "string" },
      note: { type: "string" },
      baseline: { type: "string" },
      diff: { type: "boolean" },
      json: { type: "boolean" },
      all: { type: "boolean" },
      list: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (positionals.length && !values.diff) throw new Error(`unexpected argument: ${positionals[0]}`);
  return { ...values, paths: positionals };
}

const fromStdin = process.argv[1] === "-" && import.meta.url.includes("[eval");

function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log(HELP);
    return;
  }
  const root = git(["rev-parse", "--show-toplevel"]);
  if (args.list) {
    console.log(listBaselines(root) || "No saved baselines yet.");
    return;
  }
  if (args.save !== undefined) {
    const { commit, count } = saveBaseline(root, args.save, args.note);
    console.log(`Saved "${args.save}" (${commit}): ${count} files, including uncommitted work.`);
    console.log("Your branch, staged changes and files were not touched. It is local only.\n");
    console.log(
      [
        "After the other model finishes, run this. It is pinned to the save's commit, so",
        "editing the working copy or moving the ref cannot redirect it:",
        `  ${trustedCommand(commit)}`,
      ].join("\n"),
    );
    return;
  }
  if (args.baseline === undefined) {
    const saved = listBaselines(root);
    const hint = saved ? `Saved baselines:\n${saved}` : "Save one first with --save <name>.";
    throw new Error(`choose a baseline with --baseline <name>. ${hint}`);
  }

  const commit = resolveCommit(root, args.baseline);
  if (!commit) throw new Error(`no saved baseline or git ref named "${args.baseline}"`);
  withComparison(root, commit, (tree, env) => {
    if (args.diff) {
      const command = ["--no-pager", "diff", commit, tree, "--", ...args.paths];
      const result = spawnSync("git", command, {
        cwd: root,
        env: { ...process.env, ...env },
        stdio: "inherit",
      });
      if (result.error) throw result.error;
      if (result.status) process.exitCode = result.status;
      return;
    }
    const [before, after] = readTrees(root, env, [commit, tree]);
    const findings = auditFiles(before, after);
    const changes = {
      changed: [...after.keys()].filter(
        (path) => before.has(path) && before.get(path).id !== after.get(path).id,
      ),
      added: [...after.keys()].filter((path) => !before.has(path)),
      removed: [...before.keys()].filter((path) => !after.has(path)),
    };
    if (findings.length) process.exitCode = 1;
    if (args.json) {
      const payload = { baseline: args.baseline, commit, changes, findings };
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
      return;
    }
    const saved = git(["show", "-s", "--date=format:%Y-%m-%d %H:%M", "--format=%cd", commit], {
      cwd: root,
    });
    const trusted = trustedCommand(commit);
    const isStale =
      before.has(scriptPath) && before.get(scriptPath).id !== after.get(scriptPath)?.id;
    process.stdout.write(
      renderReport({
        header: `Baseline ${args.baseline} (${commit.slice(0, 12)}, ${saved}) against the files now`,
        changes,
        findings,
        command: fromStdin ? trusted : `node ${scriptPath} --baseline ${quote(args.baseline)}`,
        selfChanged: isStale && !fromStdin ? trusted : null,
        all: args.all,
      }),
    );
  });
}

function isEntryPoint() {
  if (fromStdin) return true;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  try {
    main();
  } catch (error) {
    console.error(`Scope check could not run: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 2;
  }
}

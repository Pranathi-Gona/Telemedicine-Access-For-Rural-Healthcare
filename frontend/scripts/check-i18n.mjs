import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve("src");
const LOCALES = ["en", "hi", "pa"];

function flatten(obj, prefix = "", out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

const dict = {};
for (const l of LOCALES) {
  const file = path.join(SRC, "locales", l, "translation.json");
  try {
    dict[l] = flatten(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch (err) {
    console.error(`Cannot read/parse ${file}: ${err.message}`);
    process.exit(2);
  }
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!["locales", "__tests__", "node_modules"].includes(entry.name))
        walk(full, out);
    } else if (/\.(jsx?|tsx?)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const callRe = /\bt\(\s*(['"`])((?:(?!\1).)+)\1/g;
const staticKeys = new Map(); // key -> files
const dynamicKeys = new Map();
for (const file of walk(SRC)) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(callRe)) {
    const key = m[2];
    const bucket = key.includes("${") ? dynamicKeys : staticKeys;
    if (!bucket.has(key)) bucket.set(key, new Set());
    bucket.get(key).add(path.relative(SRC, file));
  }
}

let problems = 0;

for (const l of LOCALES) {
  const missing = [...staticKeys.keys()].filter(
    (k) => dict[l][k] === undefined,
  );
  if (missing.length) {
    problems += missing.length;
    console.log(`\n[${l}] MISSING ${missing.length} key(s) used in code:`);
    missing.forEach((k) =>
      console.log(`  - ${k}   (${[...staticKeys.get(k)].join(", ")})`),
    );
  }
}

for (const [pattern, files] of dynamicKeys) {
  const re = new RegExp(
    "^" +
      pattern
        .replace(/[.*+?^()|[\]\\]/g, "\\$&")
        .replace(/\$\{[^}]+\}/g, "[^.]+") +
      "$",
  );
  for (const l of LOCALES) {
    if (!Object.keys(dict[l]).some((k) => re.test(k))) {
      problems += 1;
      console.log(
        `\n[${l}] dynamic key pattern matches nothing: ${pattern}   (${[...files].join(", ")})`,
      );
    }
  }
}

const en = Object.keys(dict.en);
for (const l of LOCALES.filter((x) => x !== "en")) {
  const lacking = en.filter((k) => dict[l][k] === undefined);
  if (lacking.length) {
    problems += lacking.length;
    console.log(
      `\n[${l}] lacks ${lacking.length} key(s) that exist in English:`,
    );
    lacking.forEach((k) => console.log(`  - ${k}`));
  }
}

console.log(
  problems
    ? `\n${problems} translation problem(s) found.`
    : "\nAll translation keys used in code exist in en, hi and pa.",
);
process.exit(problems ? 1 : 0);

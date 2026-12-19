/**
 * Locale parity guard: en.json and zh-CN.json must have the same key set
 * and no empty translations. Runs in CI via `npm run test:scripts`.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localesDir = path.join(__dirname, "..", "client", "src", "i18n", "locales");

function flatten(obj, prefix = "") {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[p] = value;
    else if (value && typeof value === "object") Object.assign(out, flatten(value, p));
  }
  return out;
}

function load(name) {
  return JSON.parse(fs.readFileSync(path.join(localesDir, name), "utf8"));
}

test("locale key parity: en vs zh-CN", () => {
  const en = flatten(load("en.json"));
  const zh = flatten(load("zh-CN.json"));
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
});

test("no empty translations in zh-CN", () => {
  const zh = flatten(load("zh-CN.json"));
  for (const [key, value] of Object.entries(zh)) {
    assert.ok(value.trim(), `empty translation: ${key}`);
  }
});

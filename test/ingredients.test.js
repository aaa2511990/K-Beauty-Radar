import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReport, matchEntries, ING_DB, WARN_CATEGORIES, LANG_CODES } from "../lib/ingredients.js";

test("every warning category and active note is filled in all 7 languages", () => {
  for (const [cat, w] of Object.entries(WARN_CATEGORIES)) {
    for (const l of LANG_CODES) {
      assert.ok(w.label[l], `${cat}.label.${l}`);
      assert.ok(w.reason[l], `${cat}.reason.${l}`);
    }
  }
  for (const e of ING_DB) {
    assert.ok(e.name.en && e.name.ko, e.id);
    if (e.kind === "active") for (const l of LANG_CODES) assert.ok(e.note[l], `${e.id}.note.${l}`);
    if (e.kind === "warn") for (const c of e.cats) assert.ok(WARN_CATEGORIES[c], `${e.id} cat ${c}`);
    for (const k of e.keys) assert.equal(k, k.toLowerCase(), `${e.id} key must be lowercase: ${k}`);
  }
});

test("steroid ointment label raises a steroid warning", () => {
  const r = buildReport({ text: "히드로코르티손아세테이트 10mg, 백색바셀린", lang: "en" });
  assert.equal(r.warnings.length, 1);
  assert.equal(r.warnings[0].category, "steroid");
  assert.equal(r.warnings[0].level, "warn");
  assert.deepEqual(r.warnings[0].names, ["Hydrocortisone"]);
});

test("non-steroid wording does not trigger a steroid warning", () => {
  for (const text of ["비스테로이드성 소염제", "Non-steroidal", "steroid-free cream", "스테로이드 무첨가"]) {
    assert.deepEqual(buildReport({ text, lang: "en" }).warnings, [], text);
  }
});

test("generic steroid entry is dropped when a specific steroid matched", () => {
  const ids = matchEntries("스테로이드 베타메타손").map(e => e.id);
  assert.deepEqual(ids, ["betamethasone"]);
});

test("hydroquinone yields hydroquinone + pregnancy warnings, localized", () => {
  const r = buildReport({ text: "Hydroquinone 2%", lang: "ja" });
  assert.deepEqual(r.warnings.map(w => w.category), ["hydroquinone", "pregnancy"]);
  assert.equal(r.warnings[0].reason, WARN_CATEGORIES.hydroquinone.reason.ja);
});

test("actives are reported with localized notes", () => {
  const r = buildReport({ text: "PDRN, 판테놀", lang: "vi" });
  assert.equal(r.warnings.length, 0);
  assert.equal(r.actives.length, 2);
  assert.ok(r.actives.every(a => a.note && a.name));
});

test("model-provided risks are merged and unknown categories ignored", () => {
  const r = buildReport({ text: "", extraRisks: [{ name: "Foo-cort", risks: ["steroid", "evil"] }], lang: "en" });
  assert.deepEqual(r.warnings.map(w => w.category), ["steroid"]);
  assert.deepEqual(r.warnings[0].names, ["Foo-cort"]);
});

test("unknown language falls back to English", () => {
  const r = buildReport({ text: "hydroquinone", lang: "xx" });
  assert.equal(r.warnings[0].label, WARN_CATEGORIES.hydroquinone.label.en);
});

test("names contained in a more specific name are deduped", () => {
  const r = buildReport({ text: "hydrocortisone acetate", extraRisks: [{ name: "Hydrocortisone acetate", risks: ["steroid"] }], lang: "en" });
  assert.deepEqual(r.warnings[0].names, ["Hydrocortisone acetate"]);
});

// index.html의 ITEMS 데이터 검증: TOP 10 · 7개 국어 · 의약품 제휴 링크 금지 · DB 제약과 id 일치
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { html, script, pureBlock } from "./_app.js";


function extract(name) {
  const start = script.indexOf(`const ${name} = `);
  assert.ok(start >= 0, `${name} not found`);
  const open = script.indexOf(script[start + name.length + 9] === "[" ? "[" : "{", start);
  const close = open + matchBracket(script.slice(open));
  return vm.runInNewContext(`(${script.slice(open, close + 1)})`);
}
function matchBracket(src) {
  let depth = 0, str = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (str) { if (c === "\\") i++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; continue; }
    if (c === "/" && src[i + 1] === "/") { i = src.indexOf("\n", i); continue; }
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") { depth--; if (depth === 0) return i; }
  }
  throw new Error("unbalanced");
}

const ITEMS = extract("ITEMS");
const UI = extract("UI");
const EXTRA = ["UI_SCAN", "UI_MAP", "UI_V2", "UI_BEAUTY", "UI_MAP_TYPES", "UI_MAP_NATIONAL"].map(extract);

const TOP10 = ["rejuvenex", "noscarna", "acnon", "melatoning", "easyderm", "cold", "eyedrop", "coolpatch", "madecassol", "oypatch"];
const DRUG = ["rejuvenex", "noscarna", "coolpatch", "acnon", "melatoning", "cold", "eyedrop", "madecassol"]; // 이슈 #1에서 "의약품 → 링크 금지"로 확정된 것

test("ITEMS is the confirmed TOP 10 in order", () => {
  assert.deepEqual([...ITEMS.map(i => i.id)], TOP10);
});

test("pharmacy acne patch card (#10 oypatch) uses neutral wording without store names", () => {
  const item = ITEMS.find(i => i.id === "oypatch");
  const text = [item.krName, item.krSpeech, ...Object.values(item.title), ...Object.values(item.desc), ...Object.values(item.note)].join(" ");
  assert.doesNotMatch(text, /올리브영|Olive Young|オリーブヤング/i);
  assert.equal(item.title.en, "Acne Patch (Hydrocolloid · Micro-dot)");
  assert.equal(item.krName, "여드름 패치 (하이드로콜로이드 · 돌기형)");
});

test("every item is filled in all 7 languages and has required fields", () => {
  for (const item of ITEMS) {
    for (const f of ["title", "desc", "note"]) {
      for (const l of LANG_CODES) assert.ok(item[f][l] && item[f][l].trim(), `${item.id}.${f}.${l}`);
    }
    if (item.legalType === "drug") assert.equal(item.price, null);
    else assert.ok(item.price);
    for (const f of ["krName", "krSpeech"]) assert.ok(item[f], `${item.id}.${f}`);
    assert.ok(["skin", "acne", "care"].includes(item.cat), `${item.id}.cat`);
    assert.ok(Array.isArray(item.ing) && item.ing.length >= 2 && item.ing.length <= 3, `${item.id}.ing`);
    assert.ok(["drug", "quasi-drug", "cosmetic", "device"].includes(item.legalType), `${item.id}.legalType`);
  }
});

test("drug items never carry an affiliate URL", () => {
  for (const id of DRUG) assert.equal(ITEMS.find(i => i.id === id).legalType, "drug", id);
  for (const item of ITEMS.filter(i => i.legalType === "drug")) assert.equal(item.affiliateUrl, null, item.id);
});

test("mixed medicine+cosmetic card (madecassol) has its own 7-language notice instead of the drug-only line", () => {
  const mixed = ITEMS.filter(i => i.mixedLegal);
  assert.deepEqual([...mixed.map(i => i.id)], ["madecassol"], "의약품+화장품 혼재 카드는 마데카솔뿐");
  assert.equal(mixed[0].legalType, "drug");
  const V2 = extract("UI_V2");
  assert.match(V2.ko.drugOnlyMixed, /^의약품 항목은 약국 현장에서만 구매할 수 있어요\. 세라마이드 크림\(화장품\) 등 일반 스킨케어와 구분해 약사에게 확인하세요\.$/);
  for (const l of LANG_CODES) assert.ok(V2[l].drugOnlyMixed && V2[l].drugOnlyMixed.trim(), `UI_V2.${l}.drugOnlyMixed`);
  assert.match(script, /item\.mixedLegal \? d\.drugOnlyMixed : d\.drugOnly/, "모달 안내 문구가 혼재 카드에서 분기한다");
});

test("affiliateOf() ignores links on drug items even if data is wrong", () => {
  const ctx = { navigator: { languages: ["ja-JP"] } };
  vm.runInNewContext(pureBlock, ctx);
  assert.equal(ctx.affiliateOf({ legalType: "drug", affiliateUrl: "https://example.com/x" }), null);
  assert.equal(ctx.affiliateOf({ affiliateUrl: "https://example.com/x" }), null, "unknown legalType → no link");
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic", affiliateUrl: "javascript:alert(1)" }), null);
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic", affiliateUrl: { default: "https://a.example/", JP: "https://jp.example/" } }), "https://jp.example/");
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic", affiliateUrl: { default: "https://a.example/" } }), "https://a.example/");
});

test("supabase product_id constraint matches ITEMS ids", () => {
  const sql = fs.readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
  const m = /add constraint reports_product_id_check check \(product_id in \(([^)]*)\)\)/.exec(sql);
  assert.ok(m, "constraint not found");
  const ids = [...m[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]);
  assert.deepEqual(ids.sort(), [...ITEMS.map(i => i.id)].sort());
});

test("all UI strings exist in all 7 languages", () => {
  const keys = new Set();
  for (const obj of [UI, ...EXTRA]) for (const l of LANG_CODES) Object.keys(obj.en).forEach(k => keys.add(k));
  for (const l of LANG_CODES) {
    const merged = Object.assign({}, UI[l], ...EXTRA.map(o => o[l]));
    for (const k of keys) assert.ok(merged[k] !== undefined && merged[k] !== "", `${l}.${k}`);
    assert.equal(Object.keys(merged.cats).sort().join(), "acne,all,care,skin", `${l}.cats`);
  }
});

test("national map search: 7-language labels, hot-place chips and 3 km radius", () => {
  const N = extract("UI_MAP_NATIONAL");
  for (const l of LANG_CODES) {
    const d = N[l];
    for (const k of ["searchAreaPh", "searchBtn", "searching", "searchNotFound", "searchFail", "searchHint", "myLocation", "directions"]) {
      assert.ok(typeof d[k] === "string" && d[k].trim(), `${l}.${k}`);
    }
    assert.match(d.centerFmt, /\{place\}/, `${l}.centerFmt`);
    assert.match(d.centerFmt, /\{radius\}/, `${l}.centerFmt`);
    assert.match(d.centerFmt, /\{type\}/, `${l}.centerFmt`);
    assert.match(d.centerFmt, /\{n\}/, `${l}.centerFmt`);
    assert.equal(d.hotPlaces.length, 6, `${l}.hotPlaces`);
    assert.ok(d.hotPlaces.every(x => typeof x === "string" && x.trim()), `${l}.hotPlaces entries`);
    assert.ok(!/최저가 보장|실시간/.test(JSON.stringify(d)), `${l} banned wording`);
  }
  // 핫플 칩 좌표는 지도 코드와 1:1
  assert.match(script, /id: "busan-seomyeon", lat: 35\.1579, lng: 129\.0594/);
  assert.match(html, /id="map-search-input"/);
  assert.match(html, /id="map-search-form"/);
  assert.match(html, /id="map-hot"/);
  assert.match(html, /id="map-center-line"/);
});

test("national map UI: 3 km radius chip, area line, brand badges and a directions link", () => {
  assert.match(script, /\[500, 1000, 2000, 3000\]/, "radius chips include 3 km");
  assert.match(script, /\/api\/pharmacies\?q=\$\{encodeURIComponent\(q\)\}&radius=\$\{mapState\.radius\}&type=/);
  assert.match(script, /function searchPlace\(/);
  assert.match(script, /function renderMapCenter\(/);
  assert.match(script, /type-badge \$\{esc\(p\.type\)\}/);
  assert.match(script, /map\.kakao\.com\/link\/to\//);
  assert.match(script, /showSeg\("map"\)|showSeg\('map'\)|seg === "map"/);
});

test("department map: 3 km default radius, per-type radius kept after a manual choice", () => {
  assert.match(script, /DEFAULT_RADIUS = \{ pharmacy: 1000, oliveyoung: 1000, daiso: 1000, department: 3000 \}/);
  assert.match(script, /mapState\.radius = mapState\.radiusPref\[type\] \|\| DEFAULT_RADIUS\[type\]/);
  assert.match(script, /mapState\.radiusPref\[mapState\.type\] = mapState\.radius/);
});

test("v16 map UI: 5 km chip only for department, English store name on non-Korean screens", () => {
  assert.match(script, /type === "department" \? \[500, 1000, 2000, 3000, 5000\] : \[500, 1000, 2000, 3000\]/);
  assert.match(script, /function placeTitle\(p\)/);
  assert.match(script, /state\.lang !== "ko" && p && typeof p\.nameEn === "string"/);
  assert.match(script, /class="pharm-name-ko" lang="ko"/, "Korean name stays under the English one");
  assert.match(html, /\.lang-pill \{[^}]*white-space: nowrap/, "language button does not wrap at 360px");
});

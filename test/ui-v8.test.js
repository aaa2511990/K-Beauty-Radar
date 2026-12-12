// 2026-12-12 UI 개편 검증: 찜목록/내 주변 탭 분리 · 첫 화면 최저가 비교 입구 · 배송비 포함 총액 표기(7개 국어)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
const DOM = require_globals();

function require_globals() {
  return { html, script };
}

function extract(name) {
  const start = script.indexOf(`const ${name} = `);
  assert.ok(start >= 0, `${name} not found`);
  const open = script.indexOf("{", start);
  let depth = 0, str = null;
  for (let i = open; i < script.length; i++) {
    const c = script[i];
    if (str) { if (c === "\\") i++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; continue; }
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") { depth--; if (depth === 0) return vm.runInNewContext(`(${script.slice(open, i + 1)})`); }
  }
  throw new Error("unbalanced " + name);
}

test("하단 탭 5개가 각각 다른 화면을 연다 (홈·성분·최저가·지도·찜)", () => {
  const nav = [...html.matchAll(/class="nav-btn[^"]*" data-tab="([a-z]+)"/g)].map(m => m[1]);
  assert.deepEqual(nav, ["home", "scan", "price", "nearby", "saved"], "bottom nav order");
  for (const id of ["nav-home", "nav-scan", "nav-price", "nav-nearby", "nav-saved"]) assert.match(html, new RegExp(`id="${id}"`));
  const saved = html.slice(html.indexOf('id="tab-saved"'), html.indexOf('id="tab-price"') > 0 ? html.indexOf('<!-- Tab 3-1') : html.indexOf('id="tab-nearby"'));
  assert.ok(!/id="map-panel"|id="map-search-form"|id="btn-locate"/.test(saved), "saved tab must not carry the map");
  assert.ok(!/class="seg-btn[^"]*" data-seg=/.test(saved), "saved tab has no list/map segment");
  const price = html.slice(html.indexOf('id="tab-price"'), html.indexOf('id="tab-nearby"'));
  assert.match(price, /id="price-list"/, "price tab has its own list");
  assert.ok(!/id="map-search-form"|id="saved-list"/.test(price), "price tab does not mix map or wishlist");
  const nearby = html.slice(html.indexOf('id="tab-nearby"'), html.indexOf("</main>", html.indexOf('id="tab-nearby"')));
  for (const id of ["map-panel", "map-search-form", "map-search-input", "map-hot", "map-center-line", "btn-locate", "map"]) {
    assert.ok(nearby.includes(`id="${id}"`), `nearby tab keeps #${id}`);
  }
});

test("첫 화면에 최저가 비교 입구(배너 + 필터 칩 + 카드 힌트)가 있다", () => {
  assert.match(html, /id="price-intel"/);
  assert.match(html, /id="beauty-compare"/);
  assert.match(script, /data-bcmp="\$\{esc\(item\.id\)\}"/, "row price hint opens that item's comparison");
  assert.match(script, /openCardModal\(b\.dataset\.bcmp, \{ compare: true \}\)/);
  assert.match(script, /priceOnly/, "compare-only filter");
  assert.match(script, /function renderPriceTab\(/);
  assert.match(script, /function priceSortedBeauty\(/);
  assert.match(script, /goTab\("price"\)/, "첫 화면 배너가 최저가 탭으로 이동");
});

test("가격 줄은 ‘배송비 포함’ 라벨 + 총액 + 상품가/배송비 분리 표기를 쓴다", () => {
  assert.match(script, /<span class="b-label">\$\{esc\(d\.inclShip\)\}<\/span>/);
  assert.match(script, /<div class="offer-inc"><span class="oi-label">\$\{esc\(d\.inclShip\)\}<\/span>/);
  assert.match(script, /<span class="ph-label">\$\{esc\(d\.lowestInc\)\}/);
  // 상품가와 배송비를 따로 적는 줄은 그대로 남는다
  assert.match(script, /d\.itemOnly\.replace\("\{p\}", won\(r\.productPrice\)\)/);
});

test("UI_PRICE: 7개 국어에 같은 키가 있고 {n}·{s} 자리표시자를 지킨다", () => {
  const P = extract("UI_PRICE");
  const keys = Object.keys(P.en);
  for (const l of LANG_CODES) {
    assert.ok(P[l], `${l} missing`);
    assert.deepEqual(Object.keys(P[l]).sort(), keys.slice().sort(), `${l} keys`);
    for (const k of keys) assert.ok(typeof P[l][k] === "string" && P[l][k].trim(), `${l}.${k}`);
    assert.match(P[l].piSub, /\{n\}/, `${l}.piSub`);
    assert.match(P[l].cmpChip, /\{s\}/, `${l}.cmpChip`);
    assert.match(P[l].cmpChip, /\{n\}/, `${l}.cmpChip`);
    assert.ok(P[l].inclShip.length <= 24, `${l}.inclShip too long for the price row`);
  }
  assert.match(script, /Object\.assign\(UI\[code\], UI_PRICE\[code\] \|\| UI_PRICE\.en\)/);
});

test("filterBeauty의 priceOnly는 2곳 이상 판매처가 있는 상품만 남긴다", () => {
  const code = script.slice(script.indexOf("function compareOffers"), script.indexOf("function sanitizeEvents"));
  const ctx = { navigator: { languages: ["en-US"] }, skinMatches: () => true };
  vm.runInNewContext(code, ctx);
  const item = (id, offers) => ({ id, title: { en: id }, desc: { en: "" }, krName: id, brand: "b", offers });
  const list = [
    item("two", [
      { store: "naver", productPrice: 10700, shipping: 3000, checkedAt: "2026-12-12", url: "https://a.example/" },
      { store: "oliveyoung", productPrice: 16500, shipping: 2500, checkedAt: "2026-12-12", url: "https://b.example/" }
    ]),
    item("one", [{ store: "oliveyoung", productPrice: 17900, shipping: 2500, checkedAt: "2026-12-12", url: "https://c.example/" }]),
    item("none", [])
  ];
  assert.deepEqual(ctx.filterBeauty(list, { priceOnly: true }).map(x => x.id), ["two"]);
  assert.equal(ctx.filterBeauty(list, {}).length, 3, "default keeps everything");
  assert.equal(ctx.compareOffers(list[0].offers).min, 13700, "lowest incl. shipping");
});

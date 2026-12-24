// v12 — 관광객 편의 5가지: 화장품 찜 · 외국어 매장가 · 첫 상품까지 거리 · 인기 검색어 영어 · 약국 TOP 10 중복 제거
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { html, script, pureBlock } from "./_app.js";

const weeklyRaw = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const beauty = weeklyRaw.beauty;

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock +
  "\n;Object.assign(globalThis, { storePriceOf, showsStorePrice, savedEntries, suggestTerms, SEARCH_SUGGESTS, filterBeauty, priceOf, uniqueLabels, savingOf, compareOffers, readStoredArray });", ctx);

const fnBody = name => {
  const s = script.indexOf(`function ${name}(`);
  assert.ok(s >= 0, `${name} not found`);
  const next = script.indexOf("\nfunction ", s + 10);
  return script.slice(s, next < 0 ? undefined : next);
};

// ---------- 1. 화장품 찜 ----------
test("savedEntries: 약국 품목과 화장품을 저장 순서대로 찾고, 없는 id는 건너뛴다", () => {
  const items = [{ id: "a" }, { id: "b" }];
  const list = [{ id: "cos_x" }, { id: "cos_y" }];
  const out = ctx.savedEntries(["cos_y", "gone", "a"], items, list);
  assert.equal(JSON.stringify(out.map(x => x.id)), JSON.stringify(["cos_y", "a"]));
  assert.equal(ctx.savedEntries(null, items, list).length, 0);
  assert.equal(ctx.savedEntries(["cos_x"], items, null).length, 0, "주간 데이터가 아직 없으면 화장품은 못 찾는다");
});

test("화장품 행·모달에 ☆ 버튼이 있고, 찜 목록은 화장품까지 보여 준다", () => {
  // v20: 목록 카드는 핵심 3줄만 — ☆는 카드를 눌러 여는 상세 팝업에 있다
  assert.doesNotMatch(fnBody("beautyRowHtml"), /saveBtnHtml\(/);
  assert.match(fnBody("renderBeautyActions"), /saveBtnHtml\(item\.id, "btn btn-ghost save-wide"\)/);
  assert.match(fnBody("renderBeautyActions"), /\[data-save\]/);
  assert.match(fnBody("bindRowActions"), /toggleSave\(b\.dataset\.save\)/, "최저가 탭 행도 찜이 된다");
  assert.match(fnBody("renderSaved"), /savedList\(\)/);
  assert.doesNotMatch(fnBody("renderSaved"), /ITEMS\.filter/, "약국 품목만 거르던 예전 방식 금지");
  // 같은 상품의 ☆는 화면 어디에 있든 그 자리에서 바뀐다
  assert.match(fnBody("toggleSave"), /querySelectorAll\(`\[data-save="\$\{CSS\.escape\(id\)\}"\]`\)/);
  // 주간 데이터가 오면 찜 개수와 목록을 다시 그린다
  assert.match(fnBody("loadWeekly"), /updateSavedCount\(\);[\s\S]*renderSaved\(\);/);
});

// ---------- 2. 외국어 화면 매장가 ----------
test("storePriceOf: 올리브영 판매가(배송비 없이). 다이소처럼 올영 판매처가 없으면 null", () => {
  const withOy = beauty.find(b => b.offers.some(o => o.store === "oliveyoung"));
  assert.equal(ctx.storePriceOf(withOy), withOy.offers.find(o => o.store === "oliveyoung").productPrice);
  const daiso = beauty.find(b => b.channel === "daiso");
  assert.equal(ctx.storePriceOf(daiso), null);
  assert.equal(ctx.storePriceOf(null), null);
  assert.equal(ctx.showsStorePrice("en", withOy), true);
  assert.equal(ctx.showsStorePrice("ko", withOy), false, "한국어는 배송비 포함 최저가 그대로");
  assert.equal(ctx.showsStorePrice("en", daiso), false);
});

test("외국어 화면 가격 정렬은 카드에 보이는 매장가 기준", () => {
  const list = ctx.filterBeauty(beauty, { sort: "price", channel: "oliveyoung", lang: "en" });
  const shown = list.map(b => ctx.storePriceOf(b) || ctx.priceOf(b)).filter(v => v !== null);
  for (let i = 1; i < shown.length; i++) assert.ok(shown[i - 1] <= shown[i], `순서 어긋남: ${shown[i - 1]} > ${shown[i]}`);
  // 한국어는 여전히 배송비 포함 최저 총액 순
  const ko = ctx.filterBeauty(beauty, { sort: "price", channel: "oliveyoung", lang: "ko" }).map(b => ctx.priceOf(b)).filter(v => v !== null);
  for (let i = 1; i < ko.length; i++) assert.ok(ko[i - 1] <= ko[i]);
});

test("카드·모달은 외국어일 때 매장가를 먼저 크게, 온라인 최저가는 작게", () => {
  const card = fnBody("priceSummaryHtml");
  assert.match(card, /showsStorePrice\(state\.lang \|\| "en", item\)/);
  assert.match(card, /d\.storePriceLabel/);
  assert.match(card, /d\.onlineLow/);
  const modal = fnBody("renderBeautyActions");
  assert.match(modal, /!ko && storePriceOf\(item\) !== null/);
  assert.ok(modal.indexOf("price-hero store") < modal.indexOf("price.push(head)"), "매장가가 온라인 최저가보다 먼저");
});

// ---------- 3. 첫 상품까지 거리 ----------
test("‘MVP’ 배지는 숨기고, 외국어 배너는 낮게, 택스프리 안내는 한 줄 요약 + 펼치기", () => {
  assert.match(html, /<div class="hero-badge hidden" id="ui-hero-badge"><\/div>/);
  assert.match(html, /\.hero:not\(\.slim\) \{ padding: 14px 16px;/);
  assert.match(html, /<details class="tax-line hidden" id="tax-line"><summary>/);
  assert.match(html, /id="tax-more"/);
  const tax = fnBody("renderTaxLine");
  assert.match(tax, /"tax-text"\)\.textContent = d\.taxModal/);
  assert.match(tax, /"tax-more"\)\.textContent = d\.taxNote/);
});

// ---------- 4. 인기 검색어 ----------
test("인기 검색어: 한국어는 한글, 다른 언어는 영어 표기이고 누르면 결과가 나온다", () => {
  assert.equal(JSON.stringify(ctx.suggestTerms("ko")), JSON.stringify(ctx.SEARCH_SUGGESTS.map(s => s.ko)));
  for (const lang of LANG_CODES.filter(l => l !== "ko")) {
    const terms = ctx.suggestTerms(lang);
    assert.ok(terms.every(k => !/[가-힣]/.test(k)), `${lang}: 한글 칩이 남아 있음`);
  }
  for (const s of ctx.SEARCH_SUGGESTS) {
    assert.ok(ctx.filterBeauty(beauty, { q: s.en, lang: "en" }).length > 0, `영어 칩 결과 없음: ${s.en}`);
    assert.ok(ctx.filterBeauty(beauty, { q: s.ko, lang: "ko" }).length > 0 || s.ko === "다이소", `한글 칩 결과 없음: ${s.ko}`);
  }
  assert.match(fnBody("renderSearchSuggests"), /suggestTerms\(state\.lang \|\| "en"\)/);
});

// ---------- 5. 약국 TOP 10 중복 ----------
test("약국 탭은 같은 10개를 목록·카드로 두 번 보여 주지 않는다(카드에 #순위)", () => {
  assert.doesNotMatch(html, /id="top10-list"/);
  assert.doesNotMatch(script, /function renderTop10\(/);
  assert.doesNotMatch(script, /renderTop10\(\)/);
  assert.match(fnBody("renderItems"), /#\$\{rankOf\(item\.id\)\}/, "카드에 순위 표시");
  assert.match(html, /id="ui-top10-title"/, "제목·설명은 남긴다");
});

// ---------- 문구 ----------
test("v12 문구는 7개 국어 모두 있다", () => {
  const s = script.indexOf("const UI_V12 = ");
  assert.ok(s >= 0);
  const e = script.indexOf("\n};", s);
  const obj = vm.runInNewContext(`(${script.slice(script.indexOf("{", s), e + 2)})`);
  const keys = ["savedTitle", "savedDesc", "saveBtn", "storePriceLabel", "storePriceNote", "onlineLow", "saveUpTo"];
  for (const lang of LANG_CODES) {
    assert.ok(obj[lang], `${lang} 없음`);
    assert.equal(Object.hasOwn(obj[lang], "priceTabDesc"), false, "UI_PRICE의 비교 중단 안내를 유지");
    for (const k of keys) assert.ok(typeof obj[lang][k] === "string" && obj[lang][k].trim(), `${lang}.${k}`);
    assert.match(obj[lang].onlineLow, /\{won\}/, `${lang}.onlineLow에 {won}`);
    assert.match(obj[lang].saveUpTo, /\{won\}/, `${lang}.saveUpTo에 {won}`);
  }
});

// ---------- 지도 지역 칩 ----------
test("지도 지역 칩을 바꾸면 초록색(active) 표시도 따라 옮긴다", () => {
  assert.match(fnBody("moveTo"), /renderMapHot\(\);/, "칩·내 위치·첫 진입 모두 moveTo를 거친다");
  assert.match(fnBody("locate"), /mapState\.hotId = null;\s*renderMapHot\(\);/);
  assert.match(fnBody("renderMapHot"), /mapState\.hotId === p\.id \? "active" : ""/);
});

// ---------- 추가 수정 ----------
test("태그 줄: 대소문자·공백만 다른 같은 낱말은 한 번만", () => {
  assert.equal(JSON.stringify(ctx.uniqueLabels(["soothing", "Soothing", "진정", "진 정", "", "Matte"])), JSON.stringify(["soothing", "진정", "Matte"]));
  const row = fnBody("beautyTagsHtml");   // v20: 태그 줄은 목록 카드에서 상세 팝업으로 옮겼다
  assert.match(row, /uniqueLabels\(/);
  assert.match(row, /!effKeys\.has\(/, "효과에 이미 있는 낱말은 태그에서 뺀다");
  assert.match(row, /l\.split\(\/\[·・,\\\/&\]\/\)/, "‘수분·보습’ 효과가 있으면 #수분 태그도 뺀다");
});

test("최저가 탭은 판매처를 잘 고르면 아끼는 돈이 큰 순서", () => {
  const item = { offers: [
    { store: "oliveyoung", productPrice: 16500, shipping: 2500 },
    { store: "naver", productPrice: 10700, shipping: 3000 },
    { store: "coupang", productPrice: 12000, shipping: null }
  ] };
  assert.equal(ctx.savingOf(item), 19000 - 13700, "배송비 모르는 곳은 빼고 계산");
  assert.equal(ctx.savingOf({ offers: [{ store: "naver", productPrice: 1000, shipping: 0 }] }), 0);
  assert.equal(ctx.savingOf(null), 0);
  const list = beauty.filter(b => ctx.compareOffers(b.offers).rows.length >= 2)
    .sort((a, b) => ctx.savingOf(b) - ctx.savingOf(a));
  assert.ok(list.length > 0 && ctx.savingOf(list[0]) >= ctx.savingOf(list[list.length - 1]));
  assert.match(fnBody("priceSortedBeauty"), /savingOf\(b\) - savingOf\(a\)/);
  assert.match(fnBody("renderPriceTab"), /beautyRowHtml\(b, i \+ 1, \{ saving: true \}\)/);
});

test("찜·신고 목록이 기기에 깨진 값으로 남아 있어도 앱이 멈추지 않는다", () => {
  const store = v => ({ getItem: () => v });
  assert.equal(ctx.readStoredArray("k", store('["a","b"]')).length, 2);
  assert.equal(ctx.readStoredArray("k", store("{oops")).length, 0, "깨진 JSON");
  assert.equal(ctx.readStoredArray("k", store('{"a":1}')).length, 0, "배열이 아님");
  assert.equal(ctx.readStoredArray("k", store('["a",3,null]')).length, 1, "문자열만");
  assert.equal(ctx.readStoredArray("k", store(null)).length, 0);
  assert.equal(ctx.readStoredArray("k", { getItem() { throw new Error("denied"); } }).length, 0);
  assert.match(script, /saved: readStoredArray\("kbr_saved"\)/);
  assert.match(script, /flagged: new Set\(readStoredArray\("kbr_flagged"\)\)/);
});

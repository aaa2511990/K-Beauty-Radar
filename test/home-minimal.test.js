// v20 — 미니멀 홈: [검색 + 필터 버튼] + [채널 탭 1줄], 필터 바텀시트, 목록 카드 핵심 3줄
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, script, pureBlock } from "./_app.js";

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { activeFilterCount, defaultGuideTab, beautyChannelOf });", ctx);

function fnBody(name) {
  const s = script.indexOf(`function ${name}(`);
  assert.ok(s >= 0, name);
  const open = script.indexOf("{", s);
  let depth = 0;
  for (let i = open; i < script.length; i++) {
    if (script[i] === "{") depth++;
    else if (script[i] === "}" && --depth === 0) return script.slice(s, i + 1);
  }
  throw new Error(name);
}

test("홈 상단은 검색창 + 필터 버튼(뱃지) 한 줄과 채널 탭 한 줄뿐", () => {
  const top = html.slice(html.indexOf('id="home-top"'), html.indexOf('id="filter-sheet"'));
  assert.match(top, /id="search-box"/);
  assert.match(top, /class="filter-btn" id="btn-filter"[^>]*aria-controls="filter-sheet"/);
  assert.match(top, /class="filter-count hidden" id="filter-count"/);
  for (const k of ["pharm", "oliveyoung", "daiso", "department", "shade", "picks"]) assert.match(top, new RegExp(`data-gtab="${k}"`), k);
  // 인기 검색어·바코드는 검색창을 눌렀을 때만 펼친다(바코드는 검색창 안 아이콘으로도 바로)
  assert.match(html, /\.home-top \.suggest-row \{ display: none;/);
  assert.match(html, /\.home-top\.searching \.suggest-row \{ display: flex; \}/);
  assert.match(top, /id="btn-bc-inline"/);
  assert.match(script, /getElementById\("btn-bc-inline"\)\.onclick = openBarcode/);
  // 큰 배너·기준일·최저가 입구는 첫 화면에서 숨긴다(마크업과 기능은 유지)
  assert.match(html, /#tab-home > #hero, #tab-home > #weekly-badge, #tab-home > #price-intel \{ display: none !important; \}/);
});

test("필터 개수 뱃지: 탭마다 기본값이 아닌 필터만 센다", () => {
  const base = { cat: "all", bcat: "all", skin: "all", age: "all", effect: "all", pband: "all", priceOnly: false, sort: "popular" };
  assert.equal(ctx.activeFilterCount(base, "oliveyoung"), 0);
  assert.equal(ctx.activeFilterCount({ ...base, skin: "dry", age: "20s", sort: "rating" }, "oliveyoung"), 3);
  assert.equal(ctx.activeFilterCount({ ...base, priceOnly: true, pband: "b10s", bcat: "lip", effect: "pore" }, "daiso"), 4);
  assert.equal(ctx.activeFilterCount({ ...base, cat: "acne", skin: "dry" }, "pharm"), 1, "약국 탭은 증상 카테고리만");
  assert.equal(ctx.activeFilterCount({ ...base, skin: "dry" }, "shade"), 0);
  assert.equal(ctx.activeFilterCount({ ...base, skin: "dry" }, "picks"), 0);
  assert.equal(ctx.activeFilterCount(null, "oliveyoung"), 0);
});

test("남자·선물 픽은 채널 탭: 저장값 복원, 올영 상품을 쓴다, 탭에 들어가면 남자 픽부터", () => {
  assert.equal(ctx.defaultGuideTab("en", "picks"), "picks");
  assert.equal(ctx.beautyChannelOf("picks"), "oliveyoung");
  assert.match(fnBody("setGuideTab"), /state\.guideTab === "picks" && state\.pick === "all"\) state\.pick = "men"/);
  assert.match(fnBody("renderPicks"), /const active = state\.guideTab === "picks"/);
  assert.match(html, /id="pick-tabs"/);
});

test("바텀시트: 열기·닫기(✕·바깥·Esc·결과 보기)·초기화, 결과 수 버튼", () => {
  for (const id of ["btn-filter-close", "btn-filter-apply", "btn-filter-reset"]) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(script, /getElementById\("btn-filter"\)\.onclick = openFilterSheet/);
  assert.match(script, /getElementById\("btn-filter-apply"\)\.onclick = closeFilterSheet/);
  assert.match(script, /e\.key === "Escape"\) closeFilterSheet\(\)/);
  assert.match(script, /e\.target\.id === "filter-sheet"\) closeFilterSheet\(\)/);
  assert.match(fnBody("renderFilterSheet"), /d\.filterApply\.replace\("\{n\}"/);
  assert.match(fnBody("renderFilterButton"), /activeFilterCount\(state, tab\)/);
  const reset = fnBody("resetFilters");
  assert.doesNotMatch(reset, /state\.query|kbr_myskin|state\.saved/, "초기화는 필터만(검색어·내 피부·찜은 그대로)");
  assert.match(html, /\.sheet-backdrop\.open \.sheet \{ transform: none; \}/);
});

test("목록 카드는 썸네일 + 브랜드 + 상품명(2줄) + ★ + 가격 한 줄만", () => {
  const row = fnBody("beautyRowHtml");
  assert.match(row, /productThumbHtml\(item, 72\)/);
  assert.match(row, /class="b-brand"/);
  assert.match(row, /class="b-title"/);
  assert.match(row, /cardPriceHtml\(item\)/);
  assert.match(row, /class="b-card" type="button" data-bshow=/, "카드 전체가 상세 팝업 버튼");
  for (const gone of [/saveBtnHtml/, /data-share=/, /data-cmp=/, /class="rank/, /b-tags/, /offerLineHtml/, /buyButtonHtml/]) {
    assert.doesNotMatch(row, gone, `카드에서 뺐다: ${gone}`);
  }
  assert.match(html, /-webkit-line-clamp: 2;/);
  // 카드 배경 순백 + 아주 옅은 선(라이트)
  assert.match(html, /--card-bg: #FFFFFF; --card-line: #E5E7EB;/);
  assert.match(html, /\.b-card \{[\s\S]{0,140}background: var\(--card-bg\); border: 1px solid var\(--card-line\)/);
  // 가격 한 줄: 배송비 포함 최저가, 외국어는 v12대로 올리브영 매장가, 정가, 확인 중
  const price = fnBody("cardPriceHtml");
  assert.match(price, /d\.cardFromShip/);
  assert.match(price, /showsStorePrice\(state\.lang \|\| "en", item\)/);
  assert.match(price, /d\.cardFixed/);
  assert.match(price, /d\.offerChecking/);
});

test("카드에서 뺀 태그·⚖️ 비교·☆·공유·구매 버튼은 상세 팝업에 있다", () => {
  const modal = fnBody("renderBeautyActions");
  assert.match(modal, /beautyTagsHtml\(item\)/);
  assert.match(modal, /data-cmp="\$\{esc\(item\.id\)\}"/);
  assert.match(modal, /toggleCompare\(b\.dataset\.cmp\)/);
  assert.match(modal, /saveBtnHtml\(item\.id, "btn btn-ghost save-wide"\)/);
  assert.match(modal, /data-share=/);
  assert.match(modal, /buyButtonHtml\(item/);
  assert.match(modal, /offerLineHtml\(cmp\)/);
});

test("v20 문구는 7개 국어 모두 같은 키", () => {
  const s = script.indexOf("const UI_V20 = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V20", s);
  const V = vm.runInNewContext(`(${script.slice(script.indexOf("{", s), script.lastIndexOf("};", e) + 1)})`);
  const keys = Object.keys(V.en).sort();
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    assert.deepEqual(Object.keys(V[l]).sort(), keys, l);
    for (const k of keys) assert.ok(String(V[l][k]).trim(), `${l}.${k}`);
    assert.match(V[l].filterApply, /\{n\}/, l);
  }
});

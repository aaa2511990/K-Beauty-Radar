// v9 — 한국어 모드(소통 카드 제거 · 올영 기본 탭 · 필터 압축) · 연령대 필터 · 카드 판매처 한 줄 테스트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
const weeklyRaw = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const beauty = weeklyRaw.beauty;

// 순수 함수 블록: userCountry() ~ renderModalActions 직전 (다른 테스트와 같은 구간)
const start = script.indexOf("function userCountry()");
const end = script.indexOf("function renderModalActions");
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(script.slice(start, end) +
  "\n;Object.assign(globalThis, { isKo, showsStaffCard, modalChrome, defaultGuideTab, guideTabOrder, ageBands, AGE_BANDS, filterBeauty, sanitizeWeekly, compareOffers });", ctx);

function extract(name) {
  const s = script.indexOf(`const ${name} = `);
  assert.ok(s >= 0, `${name} not found`);
  const open = script.indexOf("{", s);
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

// ---------- 1. 소통 카드는 한국어에서만 사라진다 ----------
test("모달 소통 카드는 한국어(ko)에서만 숨고 나머지 6개 언어에서는 그대로 보인다", () => {
  assert.deepEqual([...LANG_CODES].sort(), ["en", "ja", "ko", "th", "vi", "zh-CN", "zh-TW"]);
  for (const lang of LANG_CODES) {
    const c = ctx.modalChrome(lang);
    if (lang === "ko") {
      assert.equal(c.staffCard, false, "ko: 소통 카드 숨김");
      assert.equal(c.toggleChips, false, "ko: 조건 칩 숨김");
      assert.equal(c.usageNote, false, "ko: 설명 박스 숨김(요약으로 대체)");
      assert.equal(c.koHead, true, "ko: 한국어 요약을 맨 위에");
    } else {
      assert.deepEqual({ ...c }, { staffCard: true, toggleChips: true, usageNote: true, koHead: false }, lang);
      assert.equal(ctx.showsStaffCard(lang), true, lang);
    }
  }
  assert.equal(ctx.showsStaffCard("ko"), false);
  assert.equal(ctx.isKo("ko"), true);
  assert.equal(ctx.isKo("KO"), false, "언어 코드는 소문자만 인정");
});

test("openCardModal은 그 결정을 그대로 DOM에 적용한다(하드코딩 아님)", () => {
  const fn = script.slice(script.indexOf("function openCardModal"), script.indexOf("function renderBeautyActions"));
  assert.match(fn, /const chrome = modalChrome\(lang\)/);
  assert.match(fn, /getElementById\("modal-card-box"\)\.classList\.toggle\("hidden", !chrome\.staffCard\)/);
  assert.match(fn, /getElementById\("ui-opt-label"\)\.classList\.toggle\("hidden", !chrome\.toggleChips\)/);
  assert.match(fn, /getElementById\("modal-toggles"\)\.classList\.toggle\("hidden", !chrome\.toggleChips\)/);
  assert.match(fn, /getElementById\("modal-usage-note"\)\.classList\.toggle\("hidden", !chrome\.usageNote\)/);
  assert.match(fn, /renderKoHead\(item, beauty, chrome\.koHead\)/);
});

test("모달 마크업: 요약(#modal-ko-head)이 소통 카드 박스보다 위에 있고 둘 다 id로 잡혀 있다", () => {
  assert.match(html, /id="modal-ko-head"/);
  assert.match(html, /id="modal-card-box"/);
  assert.ok(html.indexOf('id="modal-ko-head"') < html.indexOf('id="modal-card-box"'));
  assert.match(html, /id="modal-card-box"[\s\S]{0,200}id="modal-kr-label"/, "카드 박스는 라벨을 품는다");
});

test("한국어 요약은 제품명 아래 ★평점/리뷰 · 핵심 설명 · (약국템)가격·성분·팁을 바로 보여 준다", () => {
  const fn = script.slice(script.indexOf("function renderKoHead"), script.indexOf("function renderBeautyActions"));
  assert.match(fn, /ratingLineHtml\(item\)/, "평점 줄은 공용 헬퍼 사용");
  assert.match(fn, /item\.desc\.ko/);
  assert.match(fn, /ko-tip/);
  assert.match(fn, /ko-price/, "약국템 가격");
  assert.match(fn, /ing-row/, "성분 칩");
  assert.match(script, /function ratingLineHtml\(item\)/);
});

// ---------- 2. 한국어는 올영 탭이 먼저 ----------
test("첫 방문 기본 탭: 한국어는 올영, 외국어는 약국 (사용자가 고른 탭은 유지)", () => {
  assert.equal(ctx.defaultGuideTab("ko", null), "oliveyoung");
  for (const lang of ["en", "ja", "zh-CN", "zh-TW", "vi", "th"]) assert.equal(ctx.defaultGuideTab(lang, null), "pharm", lang);
  // 저장값이 있으면 언어와 무관하게 그대로
  for (const lang of LANG_CODES) assert.equal(ctx.defaultGuideTab(lang, "daiso"), "daiso");
  assert.equal(ctx.defaultGuideTab("ko", "pharm"), "pharm", "직접 고른 약국 탭 존중");
  assert.equal(ctx.defaultGuideTab("en", "beauty"), "oliveyoung", "v8 이전 저장값 호환");
  assert.equal(ctx.defaultGuideTab("ko", "nope"), "oliveyoung", "깨진 저장값은 기본값");
  assert.equal(ctx.defaultGuideTab("en", "nope"), "pharm");
});

test("홈 탭 순서: 한국어는 [올영 | 다이소 | 약국 | 셰이드], 외국어는 약국이 맨 앞", () => {
  assert.deepEqual([...ctx.guideTabOrder("ko")], ["oliveyoung", "daiso", "pharm", "shade"]);
  assert.deepEqual([...ctx.guideTabOrder("en")], ["pharm", "oliveyoung", "daiso", "shade"]);
  for (const lang of LANG_CODES) {
    const o = ctx.guideTabOrder(lang);
    assert.deepEqual([...o].sort(), ["daiso", "oliveyoung", "pharm", "shade"], lang);
  }
  assert.match(script, /guideTabOrder\(state\.lang \|\| "en"\)\.forEach/, "렌더 시 실제로 순서를 바꿔 끼운다");
  assert.match(script, /if \(!state\.guideTabUser\) state\.guideTab = defaultGuideTab\(state\.lang \|\| "", null\)/);
  assert.match(script, /guideTabUser: !!localStorage\.getItem\("kbr_guide_tab"\)/);
  assert.match(script, /state\.guideTabUser = true/, "직접 고른 탭은 표시해 둔다");
});

test("한국어 홈: 부제·1줄 안내로 바뀌고 큰 초록 배너는 접힌다", () => {
  const UI_KO = script.slice(script.indexOf("      ko: {\n        subtitle:"), script.indexOf("const ITEMS = "));
  assert.match(UI_KO, /subtitle: "약국 · 올영 · 다이소 최저가 & 솔직 리뷰"/);
  const m = /heroDesc: "([^"]+)"/.exec(UI_KO);
  assert.ok(m, "ko heroDesc");
  assert.ok(m[1].length <= 45, `한 줄 안내여야 한다: ${m[1]}`);
  assert.ok(!/약사님께 이 화면을/.test(UI_KO), "한국어에서 '약사님께 보여주세요' 문구 제거");
  assert.match(html, /id="hero"/);
  assert.match(html, /\.hero\.slim \.hero-badge, \.hero\.slim h1 \{ display: none; \}/);
  assert.match(script, /classList\.toggle\("slim", isKo\(state\.lang \|\| "en"\)\)/);
});

test("택스프리 안내는 외국어 모드에서만 나온다", () => {
  assert.match(script, /const show = lang !== "ko" && state\.guideTab !== "daiso"/);
  assert.match(script, /if \(item\.channel === "oliveyoung" && lang !== "ko"\) parts\.push\(`<div class="tax-line">/);
});

// ---------- 3. 필터 줄 다이어트 ----------
test("화장품 탭 필터는 연령대 1줄 + 카테고리 1줄 + 컴팩트 바 3줄뿐이고 제품 목록이 바로 뒤따른다", () => {
  const panel = html.slice(html.indexOf('id="guide-beauty"'), html.indexOf('id="guide-shade"'));
  const rows = panel.match(/class="chips[^"]*"/g) || [];
  const plainRows = rows.filter(c => !/scroll-x|fchips/.test(c));
  assert.ok(plainRows.length <= 2, `첫 화면에 깔리는 칩 줄: ${plainRows.join(" | ")}`);
  assert.match(panel, /id="beauty-ages"[^>]*class="chips tight scroll-x"|class="chips tight scroll-x"[^>]*id="beauty-ages"/);
  assert.match(html, /\.chips\.scroll-x \{ flex-wrap: nowrap;/);
  assert.match(panel, /class="fbar" id="beauty-filters"/);
  // 가로 스크롤을 걸면 드롭다운 패널이 잘린다 → 바는 줄바꿈, 패널은 바 왼쪽에 붙인다
  const fbarCss = html.slice(html.indexOf(".fbar {"), html.indexOf(".fbar .chips"));
  assert.match(fbarCss, /flex-wrap: wrap;/);
  assert.ok(!/overflow-x:\s*auto/.test(fbarCss), ".fbar에 가로 스크롤 금지(패널 잘림)");
  assert.match(fbarCss, /position: relative;/);
  assert.match(html, /\.fdrop\[open\] > \.fchips \{[\s\S]{0,120}position: absolute;/);
  for (const id of ["fdrop-pick", "fdrop-sort", "fdrop-skin", "fdrop-effect", "fdrop-price"]) {
    assert.match(panel, new RegExp(`class="fdrop" id="${id}"`), id);
  }
  for (const id of ["beauty-picks", "beauty-sort", "beauty-skins", "beauty-effects", "beauty-prices", "beauty-compare", "beauty-cats"]) {
    assert.ok(panel.includes(`id="${id}"`), `기존 컨테이너 유지: ${id}`);
  }
  // 순서: 검색창 → 필터 → 제품
  assert.ok(html.indexOf('id="search-box"') < html.indexOf('id="beauty-filters"'));
  assert.ok(html.indexOf('id="beauty-filters"') < html.indexOf('id="beauty-list"'));
  assert.ok(html.indexOf('id="beauty-ages"') < html.indexOf('id="beauty-list"'));
});

test("필터 버튼은 지금 고른 값을 요약해 보여 주고, 값이 있으면 on 표시", () => {
  assert.match(script, /function renderFilterSummaries\(\)/);
  for (const id of ["fsum-pick", "fsum-sort", "fsum-skin", "fsum-effect", "fsum-price"]) {
    assert.ok(html.includes(`id="${id}"`), id);
    assert.ok(script.includes(`set("${id}"`), `${id} 요약 갱신`);
  }
  assert.match(html, /\.fdrop\.on > summary \{ background: var\(--brand\)/);
  assert.match(script, /function closeDrops\(\)/);
});

// ---------- 4. 카드·모달 안 판매처별 총액 한 줄 ----------
test("2곳 이상 팔리면 카드와 모달에서 바로 '가게 총액(최저)' 한 줄을 보여 준다", () => {
  const helper = script.slice(script.indexOf("function offerLineHtml"), script.indexOf("function priceSummaryHtml"));
  assert.match(helper, /rows.length < 2/);
  assert.match(helper, /b-offers/);
  assert.match(helper, /r\.best \? "best" : ""/);
  assert.match(helper, /d\.bestShort/, "'최저' 표시");
  assert.match(helper, /r\.total === null \? d\.shipUnknown : won\(r\.total\)/);
  const card = script.slice(script.indexOf("function priceSummaryHtml"), script.indexOf("function beautyRowHtml"));
  assert.match(card, /n >= 2/);
  assert.match(card, /offerLineHtml\(cmp\)/, "카드는 공용 헬퍼 사용");
  const modal = script.slice(script.indexOf("function renderBeautyActions"), script.indexOf("function track("));
  assert.match(modal, /offerLineHtml\(cmp\)/, "모달도 접힌 상태에서 한 줄 비교");
  assert.match(modal, /class="price-line"/);
  assert.match(html, /\.b-offers \{/);
  assert.match(html, /\.b-offers \.bo\.best \{ color: var\(--brand-strong\); font-weight: 800; \}/);
});

// ---------- 5. 연령대 필터 ----------
test("연령대 라벨은 7개 국어에 다 있고 같은 키를 쓴다", () => {
  const V9 = extract("UI_V9");
  const keys = Object.keys(V9.en).sort();
  for (const lang of LANG_CODES) {
    assert.ok(V9[lang], `${lang} missing`);
    assert.deepEqual(Object.keys(V9[lang]).sort(), keys, `${lang} keys`);
    assert.deepEqual(Object.keys(V9[lang].ages).sort(), ["10s", "20s", "30s", "40s"], `${lang}.ages`);
    assert.ok(V9[lang].ageAll.trim() && V9[lang].ageLabel.trim() && V9[lang].fSort.trim(), `${lang} labels`);
  }
  assert.equal(V9.ko.ages["40s"], "40대+");
  assert.match(script, /Object\.assign\(UI\[code\], UI_V9\[code\] \|\| UI_V9\.en\)/);
  assert.deepEqual([...ctx.ageBands()], ["all", "10s", "20s", "30s", "40s"]);
  assert.deepEqual([...ctx.AGE_BANDS], ["10s", "20s", "30s", "40s"]);
});

test("80개 품목 모두 1~3개의 연령대를 갖고, 네 구간이 모두 채워져 있다", () => {
  const valid = ctx.AGE_BANDS;
  const seen = new Set();
  for (const b of beauty) {
    assert.ok(Array.isArray(b.ages) && b.ages.length >= 1 && b.ages.length <= 3, `${b.id}.ages`);
    assert.equal(new Set(b.ages).size, b.ages.length, `${b.id}: 중복`);
    for (const a of b.ages) { assert.ok(valid.includes(a), `${b.id}: ${a}`); seen.add(a); }
  }
  assert.deepEqual([...seen].sort(), [...valid].sort(), "10대~40대+ 모두 노출");
  // 사용자가 든 예시가 데이터와 맞는가
  const byId = Object.fromEntries(beauty.map(b => [b.id, b]));
  assert.ok(byId["cos_innisfree-nosebum-powder"].ages.includes("10s"), "노세범 파우더 = 10대");
  assert.ok(byId["cos_torriden-divein-serum"].ages.includes("20s"), "토리든 = 20대");
  assert.ok(byId["cos_daiso-madeca21-soothing-cream"].ages.includes("30s"), "마데카21 = 30대");
  assert.ok(byId["cos_iope-super-bounce-serum"].ages.includes("40s"), "아이오페 = 40대+");
});

test("sanitizeWeekly가 ages를 보존하고, 알 수 없는 값은 버린다", () => {
  const data = ctx.sanitizeWeekly(weeklyRaw, []);
  assert.ok(data, "real file passes");
  const withAges = data.beauty.filter(b => b.ages.length > 0).length;
  assert.equal(withAges, data.beauty.length, "모든 품목이 ages 유지");
  const dirty = JSON.parse(JSON.stringify(weeklyRaw));
  dirty.beauty = [Object.assign({}, dirty.beauty[0], { ages: ["10s", "nope", "20s", "30s", "40s"] })];
  const one = ctx.sanitizeWeekly(dirty, []).beauty[0];
  assert.deepEqual([...one.ages], ["10s", "20s", "30s"], "모르는 구간은 버리고 최대 3개");
});

test("filterBeauty({age})는 그 연령대 품목만 남기고, 'all'은 전부 남긴다", () => {
  const list = ctx.sanitizeWeekly(weeklyRaw, []).beauty;
  assert.equal(ctx.filterBeauty(list, { age: "all" }).length, list.length);
  assert.equal(ctx.filterBeauty(list, {}).length, list.length);
  for (const band of ctx.AGE_BANDS) {
    const got = ctx.filterBeauty(list, { age: band }).map(x => x.id);
    const want = list.filter(b => b.ages.includes(band)).map(x => x.id);
    assert.deepEqual(got, want, band);
    assert.ok(got.length >= 10, `${band}: ${got.length}개`);
  }
  // 채널·카테고리와 함께 걸러도 동작
  const daiso10 = ctx.filterBeauty(list, { age: "10s", channel: "daiso" });
  assert.ok(daiso10.length > 0 && daiso10.every(b => b.channel === "daiso" && b.ages.includes("10s")));
});

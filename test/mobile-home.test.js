// v34 모바일 홈 ①: 큰 검색창 · 상단 3탭 [홈 · 뷰티 · 약국] · 시즌 가이드 배너
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { html, script, pureBlock } from "./_app.js";

const ctx = {};
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { homeModeOf, guideTabForMode, segTabsFor, calendarSeason, SEASON_FILTER, HOME_MODES });", ctx);

test("3탭 저장값: 저장된 값 우선, 없으면 예전 채널 탭에서 추론, 첫 방문은 홈", () => {
  assert.equal(ctx.homeModeOf("beauty", "pharm"), "beauty");
  assert.equal(ctx.homeModeOf(null, "pharm"), "pharm");
  assert.equal(ctx.homeModeOf(null, "daiso"), "beauty");
  assert.equal(ctx.homeModeOf(null, "beauty"), "beauty", "v8 이전 저장값");
  assert.equal(ctx.homeModeOf(null, null), "home");
  assert.equal(ctx.homeModeOf("junk", "junk"), "home");
});

test("3탭 → 채널 탭: 홈=올영, 약국=약국, 뷰티=직전 뷰티 채널(약국·잘못된 값은 올영)", () => {
  assert.equal(ctx.guideTabForMode("home", "daiso"), "oliveyoung");
  assert.equal(ctx.guideTabForMode("pharm", "daiso"), "pharm");
  assert.equal(ctx.guideTabForMode("beauty", "daiso"), "daiso");
  assert.equal(ctx.guideTabForMode("beauty", "shade"), "shade");
  assert.equal(ctx.guideTabForMode("beauty", "pharm"), "oliveyoung");
  assert.equal(ctx.guideTabForMode("beauty", null), "oliveyoung");
  assert.deepEqual([...ctx.segTabsFor("beauty")], ["oliveyoung", "daiso", "department", "shade", "picks"]);
  assert.equal(ctx.segTabsFor("home").length, 0);
  assert.equal(ctx.segTabsFor("pharm").length, 0, "약국 탭에서는 채널 줄을 숨긴다");
});

test("월 → 계절, 배너 필터는 기존 화장품 필터 값만 쓴다", () => {
  const exp = { 1: "winter", 2: "winter", 3: "spring", 5: "spring", 6: "summer", 8: "summer", 9: "autumn", 11: "autumn", 12: "winter" };
  for (const [m, s] of Object.entries(exp)) assert.equal(ctx.calendarSeason(Number(m)), s, m);
  for (const f of Object.values(ctx.SEASON_FILTER)) {
    if (f.effect) assert.ok(["moisture", "soothing", "brightening", "pore", "firming"].includes(f.effect));
    if (f.bcat) assert.ok(["skincare", "suncare", "cushion", "powder", "lip", "cleansing", "mask", "eye", "haircare"].includes(f.bcat));
  }
});

test("마크업: 검색창 → 3탭 → 채널 탭 순서, 배너는 상단 고정 영역 밖", () => {
  const top = html.slice(html.indexOf('id="home-top"'), html.indexOf('id="filter-sheet"'));
  assert.ok(top.indexOf('id="search-box"') < top.indexOf('id="home-mode"'));
  assert.ok(top.indexOf('id="home-mode"') < top.indexOf('id="guide-seg"'));
  for (const m of ["home", "beauty", "pharm"]) assert.match(top, new RegExp(`data-hmode="${m}"[^>]*role="tab"`), m);
  assert.match(html, /<section class="season-banner hidden" id="season-banner"/);
  assert.match(html, /id="season-go" type="button"/);
  assert.match(script, /getElementById\("season-go"\)\.onclick = openSeasonPicks/);
  assert.match(script, /#home-mode \.hm-btn"\)\.forEach\(b => b\.onclick = \(\) => setHomeMode/);
});

test("UI_V34: 7개 국어 모두 같은 키, 빈 문자열 없음, 처방형 문장 없음", () => {
  const c = {};
  const start = script.indexOf("const UI_V34 = ");
  const end = script.indexOf("};", start) + 2;
  vm.runInNewContext(script.slice(start, end).replace("const UI_V34", "globalThis.UI_V34"), c);
  const langs = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"];
  assert.deepEqual(Object.keys(c.UI_V34).sort(), [...langs].sort());
  const keys = Object.keys(c.UI_V34.en).sort();
  for (const l of langs) {
    assert.deepEqual(Object.keys(c.UI_V34[l]).sort(), keys, l);
    for (const k of keys) assert.ok(String(c.UI_V34[l][k]).trim(), `${l}.${k}`);
  }
  for (const s of ["winter", "spring", "summer", "autumn"]) for (const p of ["t", "d", "go"]) assert.ok(keys.includes(`season_${s}_${p}`));
  assert.doesNotMatch(JSON.stringify(c.UI_V34.ko), /바르세요|복용하세요|드세요/);
  assert.doesNotMatch(JSON.stringify(c.UI_V34), /%|할인|세일|sale|1위|TOP/i, "할인·순위 문구 없음");
});

test("CSS: 검색창 52px 둥근 모양 · 3탭·배너 버튼 44px 이상 터치", () => {
  assert.match(html, /\.home-top \.search-input \{ min-height: 52px; border-radius: 26px;[^}]*font-size: 16px/);
  assert.match(html, /\.hm-btn \{\s*min-height: 44px;/);
  assert.match(html, /\.season-go \{\s*min-height: 44px;/);
  assert.match(html, /\.season-banner \{[^}]*word-break: keep-all/);
});

test("② 퀵메뉴: 5칸 마크업·7개 국어 라벨·클릭 연결·홈 탭에서만", () => {
  assert.match(html, /id="quick-menu"/);
  for (const k of ["scan", "price", "pharm", "nearby", "saved"]) {
    assert.match(html, new RegExp(`data-qgo="${k}"`));
    assert.match(html, new RegExp(`data-qlb="${k}"`));
  }
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    const m = script.match(new RegExp(`const UI_V34Q = \\{[\\s\\S]*?"${l}": \\{([^}]*)\\}`));
    assert.ok(m, l);
    for (const k of ["qm_scan", "qm_price", "qm_pharm", "qm_nearby", "qm_saved", "qmLabel"]) assert.match(m[1], new RegExp(`"${k}": "[^"]+"`), l + k);
  }
  assert.match(script, /state\.homeMode !== "home"/);
  assert.match(script, /#quick-menu \.qm-btn/);
  assert.match(html, /\.qm-btn \{[^}]*min-height: 72px/);
});

test("③ 2열 카드 별점: 출처 확인된 값만(모르는 출처·리뷰 0건은 버림), 카드에 출처 이름, 기기 리뷰는 카드에 안 올림", () => {
  const c = {};
  vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { sanitizeWeekly, RATING_SRCS, ratingSrcShort });", c);
  assert.deepEqual([...c.RATING_SRCS], ["oliveyoung", "daiso", "glowpick"]);
  const data = JSON.parse(readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
  const ids = [...script.matchAll(/^\s*id: "([a-z0-9-]+)",/gm)].map(m => m[1]);
  const mk = (rating) => c.sanitizeWeekly({ ...data, beauty: [{ ...data.beauty[0], rating }] }, ids).beauty[0];
  assert.equal(mk({ score: 4.5, reviews: 10 }).rating, null, "출처 없음");
  assert.equal(mk({ score: 4.5, reviews: 10, src: "naver" }).rating, null, "인정 안 된 출처");
  assert.equal(mk({ score: 4.5, reviews: 0, src: "oliveyoung" }).rating, null, "리뷰 0건");
  assert.equal(mk({ score: 4.5, reviews: 10, src: "daiso" }).rating.src, "daiso");
  assert.equal(c.ratingSrcShort({ channel: { oliveyoung: "Olive Young" } }, "oliveyoung"), "Olive Young");
  assert.equal(c.ratingSrcShort({}, "glowpick"), "Glowpick");
  const fn = script.slice(script.indexOf("function beautyRowHtml("), script.indexOf("function renderSearchSuggests("));
  assert.match(fn, /RATING_SRCS\.includes\(item\.rating\.src\)/);
  assert.match(fn, /b-rsrc/);
  assert.doesNotMatch(fn, /myReviewStats/, "기기 리뷰 평균은 카드에 없음");
  assert.doesNotMatch(html, /#tab-home \.b-rating \{ display: none/);
  assert.match(html, /#beauty-list:not\(\.hidden\), #beauty-more:not\(\.hidden\) \{\s*display: grid; grid-template-columns: repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(html, /#tab-home \.b-card \.b-title \{\s*display: -webkit-box; -webkit-line-clamp: 2/);
});

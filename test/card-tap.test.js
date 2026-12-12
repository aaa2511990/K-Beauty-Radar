// v23 — 카드 전체 누르기: 남자·선물 픽처럼 제목 글자만 눌리던 카드를 카드 어디를 눌러도 열리게
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { html, script, pureBlock } from "./_app.js";

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { TAP_CARDS, TAP_PRIMARY });", ctx);

test("TAP_CARDS: 픽·약국·찜·셰이드·행사 카드가 모두 들어 있고, 그 컨테이너가 화면에 있다", () => {
  for (const sel of ["#pick-view .pick-row", "#item-grid .card", "#saved-list .card", "#shade-body .line-card", "#sale-list .sale-item"]) {
    assert.ok(ctx.TAP_CARDS.includes(sel), sel);
  }
  for (const sel of ctx.TAP_CARDS) {
    const id = sel.split(" ")[0].slice(1);
    assert.ok(html.includes(`id="${id}"`), `#${id} 컨테이너`);
  }
  assert.match(ctx.TAP_PRIMARY, /data-pb/);
  assert.match(ctx.TAP_PRIMARY, /data-show/);
  assert.match(ctx.TAP_PRIMARY, /a\[href\]/);
});

test("화면: 위임 클릭이 카드 안의 다른 버튼·링크는 건드리지 않고 대표 동작만 누른다", () => {
  const i = script.indexOf("TAP_CARDS.join");
  assert.ok(i > 0, "위임 클릭 핸들러");
  const block = script.slice(i - 300, i + 600);
  assert.match(block, /closest\("button, a, input, select, textarea, label, summary"\)/);
  assert.match(block, /querySelector\(TAP_PRIMARY\)/);
  assert.match(block, /primary\.click\(\)/);
});

test("픽 카드: 카탈로그 상품은 상세 팝업(data-pb), 외부 상품은 판매처 링크를 대표 동작으로 갖는다", () => {
  const i = script.indexOf("function renderPicks");
  const body = script.slice(i, script.indexOf("\nfunction ", i + 10));
  assert.match(body, /data-pb="\$\{esc\(beauty\.id\)\}"/);
  assert.match(body, /href="\$\{esc\(p\.url\)\}"/);
  assert.match(body, /openCardModal\(b\.dataset\.pb\)/);
});

test("CSS: 누를 수 있는 카드에 cursor: pointer", () => {
  assert.match(html, /#pick-view \.pick-row,[^{]*\{ cursor: pointer;/);
});

// 사용자 결정(2026-12-12): 남자·선물 픽은 올리브영 리뷰 많은 순
import fs from "node:fs";
vm.runInNewContext(";Object.assign(globalThis, { sortPicksByReviews });", ctx);

test("sortPicksByReviews: 올리브영 리뷰 수 내림차순, 리뷰 없는 외부·글로우픽 상품은 뒤(파일 순서 유지)", () => {
  const cat = {
    a: { rating: { score: 4.8, reviews: 100, src: "oliveyoung" } },
    b: { rating: { score: 4.9, reviews: 9000, src: "oliveyoung" } },
    g: { rating: { score: 4.3, reviews: 99999, src: "glowpick" } },
  };
  const out = ctx.sortPicksByReviews([{ id: "ext_1" }, { id: "a" }, { id: "g" }, { id: "b" }, { id: "ext_2" }], id => cat[id]);
  assert.equal(out.map(p => p.id).join(","), "b,a,ext_1,g,ext_2");
  assert.equal(ctx.sortPicksByReviews(null, () => null).length, 0);
});

test("실데이터: 선물 g20 첫 번째는 리뷰가 가장 많은 메디힐 패드, 화면은 정렬 기준을 7개 국어로 적는다", () => {
  const w = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url)));
  const picks = JSON.parse(fs.readFileSync(new URL("../data/gift-picks.json", import.meta.url)));
  const find = id => w.beauty.find(b => b.id === id);
  const g20 = ctx.sortPicksByReviews(picks.gifts.filter(g => g.band === "g20"), find);
  assert.equal(g20[0].id, "cos_mediheal-madecassoside-pad");
  assert.ok(g20[g20.length - 1].id.startsWith("ext_"));
  assert.match(script, /sortPicksByReviews\(isMen \? PICKS\.data\.men/);
  for (const code of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    assert.ok(new RegExp(`"${code}": \\{ "pickSortNote": "[^"]+", "pickRevCount": "[^"]*\\{n\\}`).test(script), code);
  }
});

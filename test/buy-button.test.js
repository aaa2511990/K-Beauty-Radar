// v17: '가격 비교 보기'를 펼치지 않아도 판매처 구매 버튼이 모달에 바로 보인다
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { script, pureBlock } from "./_app.js";

const weeklyRaw = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const beauty = weeklyRaw.beauty;

// 순수 함수(05-pure.js)만 vm에서 실행한다. 화면 코드의 esc는 70-scan.js에 있으므로 같은 규칙으로 흉내 낸다.
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock +
  "\n;Object.assign(globalThis, { buyOfferOf, buyButtonHtml, compareOffers });", ctx);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
ctx.esc = esc;

const UI_V17 = (() => {
  const s = script.indexOf("const UI_V17 = ");
  assert.ok(s >= 0, "UI_V17 없음");
  const e = script.indexOf("\n};", s);
  return vm.runInNewContext(`(${script.slice(script.indexOf("{", s), e + 2)})`);
})();

// t() 사전과 같은 모양(buyAt · store · channel). 판매처 이름은 앱의 실제 표기를 따른다.
const STORE_NAMES = {
  en: { oliveyoung: "Olive Young", coupang: "Coupang", naver: "Naver Shopping", daiso: "Daiso" },
  ja: { oliveyoung: "オリーブヤング", coupang: "クーパン", naver: "NAVERショッピング", daiso: "ダイソー" },
  "zh-CN": { oliveyoung: "Olive Young", coupang: "Coupang", naver: "Naver购物", daiso: "大创" },
  "zh-TW": { oliveyoung: "Olive Young", coupang: "Coupang", naver: "Naver購物", daiso: "大創" },
  vi: { oliveyoung: "Olive Young", coupang: "Coupang", naver: "Naver Shopping", daiso: "Daiso" },
  th: { oliveyoung: "Olive Young", coupang: "Coupang", naver: "Naver Shopping", daiso: "Daiso" },
  ko: { oliveyoung: "올리브영", coupang: "쿠팡", naver: "네이버", daiso: "다이소" }
};
const DICT = Object.fromEntries(LANG_CODES.map(l => [l, {
  buyAt: UI_V17[l].buyAt,
  store: { oliveyoung: STORE_NAMES[l].oliveyoung, coupang: STORE_NAMES[l].coupang, naver: STORE_NAMES[l].naver },
  channel: { oliveyoung: STORE_NAMES[l].oliveyoung, daiso: STORE_NAMES[l].daiso, department: STORE_NAMES[l].daiso }
}]));

const byId = Object.fromEntries(beauty.map(b => [b.id, b]));
const withOffers = beauty.filter(b => Array.isArray(b.offers) && b.offers.length);
const withAff = beauty.filter(b => b.affiliateUrl);

// ---------- 1. 어느 판매처로 가는가 ----------
test("buyOfferOf: url이 있는 판매처 중 배송비 포함 최저 총액을 고른다", () => {
  for (const item of withOffers) {
    const pick = ctx.buyOfferOf(item);
    const known = item.offers.filter(o => /^https:\/\//.test(o.url) && o.shipping !== null)
      .map(o => ({ o, total: o.productPrice + o.shipping }))
      .sort((a, b) => a.total - b.total);
    assert.ok(pick, `${item.id}: 구매 버튼이 사라졌다`);
    assert.match(pick.url, /^https:\/\//, item.id);
    assert.ok(item.offers.includes(pick), `${item.id}: 데이터에 없는 판매처`);
    if (known.length) assert.equal(pick.productPrice + pick.shipping, known[0].total, `${item.id}: 최저 총액이 아님`);
    else assert.equal(pick, item.offers.find(o => /^https:\/\//.test(o.url)), `${item.id}: 첫 유효 판매처가 아님`);
  }
});

test("buyOfferOf: 배송비 미확인 판매처는 최저가 계산에서 빼고, 확인된 곳이 없으면 첫 유효 판매처", () => {
  const item = { offers: [
    { store: "coupang", productPrice: 1000, shipping: null, url: "https://example.com/a" },
    { store: "naver", productPrice: 3000, shipping: 500, url: "https://example.com/b" }
  ] };
  assert.equal(ctx.buyOfferOf(item).store, "naver");
  const allUnknown = { offers: [
    { store: "coupang", productPrice: 1000, shipping: null, url: "https://example.com/a" },
    { store: "naver", productPrice: 3000, shipping: null, url: "https://example.com/b" }
  ] };
  assert.equal(ctx.buyOfferOf(allUnknown).store, "coupang");
  assert.equal(ctx.buyOfferOf({ offers: [{ store: "naver", productPrice: 1, shipping: 0, url: "http://x" }] }), null, "http 링크는 쓰지 않는다");
  assert.equal(ctx.buyOfferOf({ offers: [] }), null);
  assert.equal(ctx.buyOfferOf(null), null);
});

test("buyOfferOf(skipStores): 쿠팡 파트너스 버튼이 있는 상품은 다른 판매처를 고른다", () => {
  assert.ok(withAff.length >= 5, `제휴 상품 ${withAff.length}개`);
  for (const item of withAff) {
    const pick = ctx.buyOfferOf(item, ["coupang"]);
    assert.ok(pick, `${item.id}: 보조 구매 버튼이 없다`);
    assert.notEqual(pick.store, "coupang", `${item.id}: 녹색 쿠팡 버튼과 같은 링크`);
    assert.notEqual(pick.url, item.affiliateUrl, `${item.id}: 제휴 링크가 두 번`);
  }
});

// ---------- 2. 버튼 모양 ----------
test("buyButtonHtml: 최저가 판매처로 새 탭 이동하는 btn-primary 버튼", () => {
  const item = byId["cos_torriden-divein-serum"];
  const pick = ctx.buyOfferOf(item);
  const html = ctx.buyButtonHtml(item, DICT.ko);
  assert.match(html, /^<a class="btn btn-primary" /);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.ok(html.includes(`href="${esc(pick.url)}"`), "최저가 판매처 링크가 아니다");
  // 판매처는 데이터(최저가)에 따라 바뀐다 — 고른 판매처 이름·store가 그대로 들어가는지 본다
  assert.ok(html.includes(`🛒 ${DICT.ko.store[pick.store]}에서 구매하기 ↗`), html);
  assert.ok(html.includes(`data-store="${pick.store}"`));
});

test("buyButtonHtml(ghost): 보조 버튼은 btn-ghost, 판매처 이름이 없으면 채널 이름", () => {
  const item = byId["cos_torriden-divein-serum"];
  const ghost = ctx.buyButtonHtml(item, DICT.ko, { ghost: true, skipStores: ["coupang"] });
  assert.match(ghost, /^<a class="btn btn-ghost" /);
  const daiso = { id: "cos_x", offers: [{ store: "daiso", productPrice: 3000, shipping: 0, url: "https://example.com/d" }] };
  assert.match(ctx.buyButtonHtml(daiso, DICT.ko), /다이소에서 구매하기/, "store 사전에 없으면 channel 이름");
  assert.equal(ctx.buyButtonHtml({ id: "cos_y", offers: [] }, DICT.ko), "", "판매처가 없으면 버튼 없음");
});

test("buyButtonHtml: 7개 국어 모두 판매처 이름이 번역 문구에 들어간다", () => {
  const item = byId["cos_torriden-divein-serum"];
  const pick = ctx.buyOfferOf(item);
  for (const l of LANG_CODES) {
    const html = ctx.buyButtonHtml(item, DICT[l]);
    const text = UI_V17[l].buyAt.replace("{store}", DICT[l].store[pick.store]);
    assert.ok(html.includes(`>${text}</a>`), `${l}: ${text}`);
    assert.match(html, /data-buy="cos_torriden-divein-serum"/);
  }
});

test("UI_V17.buyAt은 7개 국어에 {store} 자리와 함께 있다", () => {
  for (const l of LANG_CODES) {
    assert.ok(UI_V17[l], `${l} 없음`);
    assert.ok(typeof UI_V17[l].buyAt === "string" && UI_V17[l].buyAt.trim(), `${l}.buyAt`);
    assert.match(UI_V17[l].buyAt, /\{store\}/, `${l}.buyAt에 {store}`);
  }
  assert.match(UI_V17.ko.buyAt, /^🛒 \{store\}에서 구매하기 ↗$/);
  assert.match(UI_V17.en.buyAt, /^🛒 Buy at \{store\} ↗$/);
});

// ---------- 3. 화면 코드: 접힘과 무관하게 노출 ----------
const fnBody = name => {
  const s = script.indexOf(`function ${name}(`);
  assert.ok(s >= 0, `${name} not found`);
  const next = script.indexOf("\nfunction ", s + 10);
  return script.slice(s, next < 0 ? undefined : next);
};

test("renderBeautyActions: 구매 버튼은 'if (open)' 펼치기 블록보다 먼저 push된다", () => {
  const body = fnBody("renderBeautyActions");
  const buy = body.indexOf("buyButtonHtml(");
  const expand = body.indexOf("if (open) {");
  assert.ok(buy > 0, "구매 버튼을 만들지 않는다");
  assert.ok(expand > 0, "펼치기 블록을 찾지 못했다");
  assert.ok(buy < expand, "구매 버튼이 펼친 뒤에만 나온다");
  assert.doesNotMatch(body.slice(expand, body.indexOf("box.innerHTML")), /buyButtonHtml\(|affBoxHtml\(/,
    "펼친 뒤에만 구매 버튼을 넣으면 접힌 상태에서 안 보인다");
});

test("renderBeautyActions: 쿠팡 제휴 상품은 녹색 버튼 + 보조 구매 버튼 + 공정위 문구를 함께", () => {
  const box = fnBody("affBoxHtml");
  assert.match(box, /d\.coupangBtn/, "기존 녹색 버튼 유지");
  assert.match(box, /d\.coupangDisc/, "공정위 대가성 문구 유지");
  assert.match(box, /ghost: true, skipStores: \["coupang"\]/);
  assert.match(box, /rel="sponsored noopener noreferrer"/);
  const body = fnBody("renderBeautyActions");
  assert.match(body, /if \(aff\) price\.push\(affBoxHtml\(item, aff, d\)\);/);
  assert.match(body, /const aff = affiliateOf\(item\);/, "제휴 링크는 한 번만 계산");
});

test("구매 버튼 클릭은 기기 로컬 지표(buy)에 판매처별로 남는다", () => {
  const body = fnBody("renderBeautyActions");
  assert.match(body, /querySelectorAll\("\[data-buy\]"\)/);
  assert.match(body, /track\("buy", a\.dataset\.store\)/);
});

test("가격 비교 접기/펼치기 버튼은 그대로 남는다", () => {
  const body = fnBody("renderBeautyActions");
  assert.match(body, /id="btn-compare"/);
  assert.match(body, /state\.compareOpen = !cur;/);
  assert.match(body, /cmp\.rows\.map\(r => offerRowHtml\(item, r\)\)/);
});

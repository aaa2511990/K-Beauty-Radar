// data/weekly-hot.json 검증 + index.html의 주간 데이터 순수 함수(sanitizeWeekly·compareOffers·filterBeauty·affiliateOf) 실행 테스트 (이슈 #2)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";

const raw = fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));

// index.html의 ITEMS id (약국 핫템 순서 비교용)
const ITEM_IDS = [...script.slice(script.indexOf("const ITEMS = "), script.indexOf("const ING_DB") > 0 ? script.indexOf("const ING_DB") : undefined)
  .matchAll(/^\s{8}id: "([a-z0-9]+)"/gm)].map(m => m[1]);

// 순수 함수 블록: userCountry() ~ renderModalActions 직전
const start = script.indexOf("function userCountry()");
const end = script.indexOf("function renderModalActions");
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(script.slice(start, end) +
  "\n;Object.assign(globalThis, { affiliateOf, sanitizeWeekly, compareOffers, filterBeauty, priceOf, parsePrice, won, BEAUTY_CATS, BEAUTY_CHANNELS, OFFER_STORES, EFFECTS, BEAUTY_SORTS, ratingScore, reviewCount });", ctx);

const data = JSON.parse(raw);
const ISSUE_TOP10 = [
  "cos_torriden-divein-serum", "cos_anua-heartleaf-77-toner", "cos_mediheal-madecassoside-pad",
  "cos_dalba-first-spray-serum", "cos_beautyofjoseon-rice-sunscreen", "cos_roundlab-birch-sunscreen",
  "cos_skin1004-centella-ampoule", "cos_drg-redblemish-cream", "cos_beplain-mungbean-cleanser",
  "cos_numbuzin-no5-glutathione"
];
const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

test("weekly-hot.json parses and updatedAt is YYYY-MM-DD", () => {
  assert.ok(isDate(data.updatedAt), data.updatedAt);
});

test("pharm.order is exactly the ITEMS ids (no missing, no duplicates)", () => {
  assert.equal(ITEM_IDS.length, 10, "ITEMS ids extracted");
  const order = data.pharm.order;
  assert.equal(new Set(order).size, order.length, "duplicates");
  assert.deepEqual([...order].sort(), [...ITEM_IDS].sort());
});

test("beauty ids are unique, cos_-prefixed, and the first 10 match the issue table", () => {
  const ids = data.beauty.map(b => b.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate beauty id");
  for (const id of ids) assert.match(id, /^cos_[a-z0-9-]+$/);
  assert.deepEqual(ids.slice(0, 10), ISSUE_TOP10);
  assert.ok(ids.length > 10, "more than TOP 10 (대표템 더보기)");
  for (const id of ids) assert.ok(!ITEM_IDS.includes(id), `${id} collides with pharmacy ITEMS`);
});

test("beauty never contains drug; legalType/channel/category are known", () => {
  for (const b of data.beauty) {
    assert.ok(["cosmetic", "quasi-drug"].includes(b.legalType), `${b.id}.legalType=${b.legalType}`);
    assert.ok(ctx.BEAUTY_CHANNELS.includes(b.channel), `${b.id}.channel`);
    assert.ok(ctx.BEAUTY_CATS.includes(b.category), `${b.id}.category`);
  }
});

test("every beauty item and tag is filled in all 7 languages", () => {
  for (const b of data.beauty) {
    for (const f of ["title", "desc", "note", ...(b.tip ? ["tip"] : [])]) {
      for (const l of LANG_CODES) assert.ok(b[f][l] && b[f][l].trim(), `${b.id}.${f}.${l}`);
    }
    for (const f of ["krName", "krSpeech"]) assert.ok(b[f] && b[f].trim(), `${b.id}.${f}`);
    assert.ok(Array.isArray(b.ing) && b.ing.length >= 1 && b.ing.length <= 3, `${b.id}.ing`);
    assert.ok(Array.isArray(b.tags) && b.tags.length >= 2 && b.tags.length <= 3, `${b.id}.tags`);
    for (const k of b.tags) assert.ok(data.tagDict[k], `${b.id} tag ${k} not in tagDict`);
  }
  for (const [k, m] of Object.entries(data.tagDict)) for (const l of LANG_CODES) assert.ok(m[l] && m[l].trim(), `tagDict.${k}.${l}`);
});

test("no efficacy claims or banned wording in beauty copy", () => {
  const banned = /치료|완치|미백 보장|최저가 보장|실시간/;
  for (const b of data.beauty) {
    const text = [b.krSpeech, b.desc.ko, b.note.ko, b.tip && b.tip.ko].join(" ");
    assert.ok(!banned.test(text), `${b.id}: ${text.match(banned)}`);
  }
});

test("offers follow the integer/url rules; shipping null is allowed; checkedAt = updatedAt", () => {
  for (const b of data.beauty) {
    assert.ok(Array.isArray(b.offers), `${b.id}.offers`);
    if (b.fixedPrice !== undefined) assert.ok(b.fixedPrice === null || (Number.isInteger(b.fixedPrice) && b.fixedPrice > 0), `${b.id}.fixedPrice`);
    for (const o of b.offers) {
      assert.ok(ctx.OFFER_STORES.includes(o.store), `${b.id}.store`);
      assert.ok(Number.isInteger(o.productPrice) && o.productPrice >= 1, `${b.id}.productPrice`);
      assert.ok(o.shipping === null || (Number.isInteger(o.shipping) && o.shipping >= 0), `${b.id}.shipping`);
      assert.ok(o.freeOver === null || Number.isInteger(o.freeOver), `${b.id}.freeOver`);
      assert.match(o.url, /^https:\/\//, `${b.id}.url`);
      assert.ok(o.affiliateUrl === null || /^https:\/\//.test(o.affiliateUrl), `${b.id}.affiliateUrl`);
      assert.equal(o.checkedAt, data.updatedAt, `${b.id}.checkedAt`);
    }
  }
});

test("sanitizeWeekly keeps every item of the real file and falls back on a broken pharm.order", () => {
  const w = ctx.sanitizeWeekly(data, ITEM_IDS);
  assert.ok(w);
  assert.equal(w.beauty.length, data.beauty.length, "an item was dropped by sanitizeBeauty");
  assert.deepEqual([...w.order], data.pharm.order);
  const broken = ctx.sanitizeWeekly({ ...data, pharm: { order: ITEM_IDS.slice(1) } }, ITEM_IDS);
  assert.equal(broken.order, null);
  assert.equal(ctx.sanitizeWeekly({ ...data, updatedAt: "12/11" }, ITEM_IDS), null);
  const withDrug = ctx.sanitizeWeekly({ ...data, beauty: [{ ...data.beauty[0], legalType: "drug" }] }, ITEM_IDS);
  assert.equal(withDrug.beauty.length, 0, "drug must be dropped from beauty");
});

const offer = (store, productPrice, shipping) =>
  ({ store, productPrice, shipping, freeOver: null, url: "https://example.com/p", affiliateUrl: null, checkedAt: "2026-12-11" });

test("compareOffers: total = price + shipping, ascending, null shipping last and never best", () => {
  const r = ctx.compareOffers([offer("naver", 20000, null), offer("coupang", 21000, 0), offer("oliveyoung", 18000, 2500)]);
  assert.equal(r.min, 20500);
  assert.deepEqual(r.rows.map(x => x.store), ["oliveyoung", "coupang", "naver"]);
  assert.deepEqual(r.rows.map(x => x.best), [true, false, false]);
  assert.equal(r.rows[2].total, null);
  assert.equal(r.tie, false);
});

test("compareOffers: ties mark every tied row; no known total → no best", () => {
  const tie = ctx.compareOffers([offer("coupang", 20000, 0), offer("oliveyoung", 17500, 2500)]);
  assert.equal(tie.tie, true);
  assert.ok(tie.rows.every(x => x.best));
  const none = ctx.compareOffers([offer("naver", 9000, null)]);
  assert.equal(none.min, null);
  assert.ok(!none.rows.some(x => x.best));
  assert.equal(ctx.compareOffers([]).min, null);
});

test("a best total can be determined for every item that has an offer with known shipping", () => {
  for (const b of ctx.sanitizeWeekly(data, ITEM_IDS).beauty) {
    if (b.offers.some(o => o.shipping !== null)) assert.ok(ctx.compareOffers(b.offers).min > 0, b.id);
  }
});

test("filterBeauty: category, daiso channel, price band and search keep ranking order", () => {
  const list = ctx.sanitizeWeekly(data, ITEM_IDS).beauty;
  const sun = ctx.filterBeauty(list, { cat: "suncare" });
  assert.ok(sun.length >= 2 && sun.every(b => b.category === "suncare"));
  assert.deepEqual(sun.map(b => b.id), list.filter(b => b.category === "suncare").map(b => b.id));
  const daiso = ctx.filterBeauty(list, { cat: "daiso" });
  assert.ok(daiso.length >= 3 && daiso.every(b => b.channel === "daiso"));
  const priced = [{ ...list[0], offers: [offer("coupang", 4500, 0)] }, { ...list[1], offers: [offer("coupang", 12000, 3000)] }, { ...list[2], offers: [offer("coupang", 40000, 0)] }];
  assert.deepEqual(ctx.filterBeauty(priced, { band: "b5k" }).map(b => b.id), [list[0].id]);
  assert.deepEqual(ctx.filterBeauty(priced, { band: "b10s" }).map(b => b.id), [list[1].id]);
  assert.equal(ctx.filterBeauty(list, { q: "zzzz-none" }).length, 0);
  assert.ok(ctx.filterBeauty(list, { q: list[0].krName.slice(0, 3) }).some(b => b.id === list[0].id));
});

test("affiliateOf(item, offer): drug never links; null affiliateUrl never looks like an affiliate link", () => {
  const o = { ...offer("coupang", 10000, 0), affiliateUrl: "https://link.example/aff" };
  assert.equal(ctx.affiliateOf({ legalType: "drug" }, o), null);
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic" }, o), "https://link.example/aff");
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic" }, offer("coupang", 10000, 0)), null);
  assert.equal(ctx.affiliateOf({ legalType: "cosmetic" }, { ...o, affiliateUrl: "http://insecure.example" }), null);
  for (const b of data.beauty) for (const x of b.offers) assert.equal(x.affiliateUrl, null, `${b.id}: affiliate not confirmed yet`);
});

test("parsePrice: empty → omitted, integer 1–1,000,000 only", () => {
  assert.deepEqual({ ...ctx.parsePrice("") }, { ok: true, value: null });
  assert.deepEqual({ ...ctx.parsePrice("25,000") }, { ok: true, value: 25000 });
  assert.deepEqual({ ...ctx.parsePrice("1000000") }, { ok: true, value: 1000000 });
  for (const bad of ["0", "-1", "1000001", "12.5", "abc", "1e4"]) assert.equal(ctx.parsePrice(bad).ok, false, bad);
  assert.equal(ctx.won(25000), "₩25,000");
});

test("UI_BEAUTY nested label maps cover every store/channel/category/price band in 7 languages", () => {
  const s = script.indexOf("const UI_BEAUTY = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_BEAUTY", s);
  const UI_BEAUTY = vm.runInNewContext(script.slice(s, e) + ";UI_BEAUTY");
  const bands = Object.keys(vm.runInNewContext(script.slice(script.indexOf("const PRICE_BANDS"), script.indexOf("const WEEKLY_LANGS")) + ";PRICE_BANDS"));
  for (const l of LANG_CODES) {
    const d = UI_BEAUTY[l];
    for (const k of ctx.OFFER_STORES) assert.ok(d.store[k], `${l}.store.${k}`);
    for (const k of ctx.BEAUTY_CHANNELS) assert.ok(d.channel[k], `${l}.channel.${k}`);
    for (const k of ["all", ...ctx.BEAUTY_CATS, "daiso"]) assert.ok(d.bcats[k], `${l}.bcats.${k}`);
    for (const k of bands) assert.ok(d.pbands[k], `${l}.pbands.${k}`);
    assert.ok(!/최저가 보장|실시간/.test(JSON.stringify(d)), `${l} banned wording`);
  }
});

test("UI_MAP_TYPES: pharmacy/oliveyoung/daiso labels and {type} placeholders in 7 languages", () => {
  const s = script.indexOf("const UI_MAP_TYPES = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_MAP_TYPES", s);
  const T = vm.runInNewContext(script.slice(s, e) + ";UI_MAP_TYPES");
  for (const l of LANG_CODES) {
    const d = T[l];
    for (const k of ["pharmacy", "oliveyoung", "daiso"]) assert.ok(d.types[k] && d.types[k].trim(), `${l}.types.${k}`);
    assert.notEqual(d.types.pharmacy, d.types.daiso, `${l} types are distinct`);
    assert.match(d.mapTitleFmt, /\{type\}/, `${l}.mapTitleFmt`);
    assert.match(d.locateFmt, /\{type\}/, `${l}.locateFmt`);
    assert.match(d.noPlaceFmt, /\{type\}/, `${l}.noPlaceFmt`);
    assert.ok(d.loadingPlace && d.loadingPlace.trim(), `${l}.loadingPlace`);
    assert.ok(d.storeNote && d.storeNote.trim(), `${l}.storeNote`);
  }
});

test("map tab ships [pharmacy|oliveyoung|daiso] chips and asks the API for the selected type", () => {
  assert.match(html, /id="map-types"/);
  assert.match(html, /id="map-store-note"/);
  assert.match(script, /const PLACE_TYPES = \["pharmacy", "oliveyoung", "daiso"\]/);
  assert.match(script, /\/api\/pharmacies\?lat=\$\{lat\}&lng=\$\{lng\}&radius=\$\{mapState\.radius\}&type=/);
  assert.match(script, /data-ptype/);
});

// ---- 75~85종 품목 확장 · 올영/다이소 탭 분리 · 평점 ----
test("beauty holds 105–115 items with the category counts v10 asks for", () => {
  const list = data.beauty;
  assert.ok(list.length >= 105 && list.length <= 115, `beauty length ${list.length}`);
  const byCat = k => list.filter(b => b.category === k).length;
  const byChan = k => list.filter(b => b.channel === k).length;
  assert.ok(byChan("oliveyoung") >= 70 && byChan("oliveyoung") <= 78, `oliveyoung items ${byChan("oliveyoung")}`);
  assert.ok(byChan("daiso") >= 25 && byChan("daiso") <= 30, `daiso items ${byChan("daiso")}`);
  assert.ok(byChan("pharmacy") >= 6 && byChan("pharmacy") <= 8, `pharmacy items ${byChan("pharmacy")}`);
  assert.ok(byCat("powder") >= 4, `powder ${byCat("powder")}`);
  assert.ok(byCat("cushion") >= 8, `cushion ${byCat("cushion")}`);
  assert.ok(byCat("lip") >= 8, `lip ${byCat("lip")}`);
  assert.ok(byCat("suncare") >= 6, `suncare ${byCat("suncare")}`);
  // v10: 클렌징을 4종에서 12종으로 확충(사용자 요청)
  assert.ok(byCat("cleansing") >= 12, `cleansing ${byCat("cleansing")}`);
  assert.ok(byCat("mask") >= 8, `mask ${byCat("mask")}`);
  assert.ok(byCat("eye") >= 4, `eye ${byCat("eye")}`);
  assert.ok(byCat("haircare") >= 5, `haircare ${byCat("haircare")}`);
});

test("every item carries 1–3 target age bands and an effects array (v9 rule holds after v10)", () => {
  for (const b of data.beauty) {
    assert.ok(Array.isArray(b.ages) && b.ages.length >= 1 && b.ages.length <= 3, `${b.id}.ages`);
    for (const a of b.ages) assert.ok(["10s", "20s", "30s", "40s"].includes(a), `${b.id}.ages ${a}`);
    assert.ok(Array.isArray(b.effects), `${b.id}.effects`);
  }
});

test("guide tab ships four segments [pharm|oliveyoung|daiso|shade] and no duplicated Daiso category chip", () => {
  for (const key of ["pharm", "oliveyoung", "daiso", "shade"]) assert.match(html, new RegExp(`data-gtab="${key}"`));
  assert.match(script, /const GUIDE_TABS = \["pharm", "oliveyoung", "daiso", "shade"\]/);
  assert.match(script, /const cats = \["all", \.\.\.BEAUTY_CATS\];/);
  assert.doesNotMatch(script, /const cats = \["all", \.\.\.BEAUTY_CATS, "daiso"\]/);
  const uiV8 = vm.runInNewContext(script.slice(script.indexOf("const UI_V8 = "), script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V8")) + ";UI_V8");
  for (const l of LANG_CODES) {
    assert.ok(uiV8[l] && uiV8[l].tabOliveyoung && uiV8[l].tabDaiso, `UI_V8.${l} tab labels`);
  }
});

test("ratings and effect tags are optional but validated when present", () => {
  const list = data.beauty;
  const rated = list.filter(b => b.rating);
  assert.ok(rated.length >= 90, `rated items ${rated.length}`);
  for (const b of rated) {
    assert.ok(b.rating.score > 0 && b.rating.score <= 5, `${b.id}.rating.score`);
    assert.ok(Number.isInteger(b.rating.reviews) && b.rating.reviews >= 0, `${b.id}.rating.reviews`);
    assert.ok(["oliveyoung", "daiso", "glowpick"].includes(b.rating.src), `${b.id}.rating.src`);
  }
  for (const b of list) {
    assert.ok(Array.isArray(b.effects), `${b.id}.effects`);
    for (const k of b.effects) assert.ok(ctx.EFFECTS.includes(k), `${b.id}: unknown effect ${k}`);
  }
  const withEffects = list.filter(b => b.effects.length);
  for (const k of ctx.EFFECTS) assert.ok(withEffects.filter(b => b.effects.includes(k)).length >= 5, `effect ${k} too rare`);
  // 평점·효과가 빠진 항목은 sanitize가 null/[]로 두고 화면에서 숨긴다
  const s = ctx.sanitizeWeekly({ ...data, beauty: [{ ...data.beauty[0], rating: { score: 9, reviews: 1 }, effects: ["nope"] }] }, ITEM_IDS);
  assert.equal(s.beauty[0].rating, null);
  assert.deepEqual([...s.beauty[0].effects], []);
});

test("filterBeauty: channel tab, effect and sort (popular/rating/price)", () => {
  const list = ctx.sanitizeWeekly(data, ITEM_IDS).beauty;
  const oy = ctx.filterBeauty(list, { channel: "oliveyoung" });
  assert.ok(oy.length >= 45 && oy.every(b => b.channel !== "daiso"), "oliveyoung tab keeps pharmacy cosmetics only");
  const daiso = ctx.filterBeauty(list, { channel: "daiso" });
  assert.ok(daiso.length >= 25 && daiso.every(b => b.channel === "daiso"));
  const pore = ctx.filterBeauty(list, { effect: "pore" });
  assert.ok(pore.length >= 5 && pore.every(b => b.effects.includes("pore")));
  const byRating = ctx.filterBeauty(list, { sort: "rating" });
  assert.equal(byRating.length, list.length, "sort keeps every item");
  for (let i = 1; i < byRating.length; i++) assert.ok(ctx.ratingScore(byRating[i - 1]) >= ctx.ratingScore(byRating[i]), "rating desc");
  const byPrice = ctx.filterBeauty(list, { sort: "price", channel: "daiso" });
  assert.ok(byPrice.every(b => b.fixedPrice), "daiso tab is fully priced");
  for (let i = 1; i < byPrice.length; i++) assert.ok(byPrice[i - 1].fixedPrice <= byPrice[i].fixedPrice, "price asc");
  assert.deepEqual(ctx.filterBeauty(list, { channel: "daiso", sort: "popular" }).map(b => b.id), daiso.map(b => b.id));
});

test("one-line reviews are stored per item and capped, and stars must be 1-5", () => {
  const store = {};
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
  };
  const fn = script.slice(script.indexOf("const REVIEW_TEXT_MAX"), script.indexOf("function reviewSectionHtml"));
  const c2 = { localStorage, Date, Number, String, Array, Object, JSON };
  vm.runInNewContext(fn + ";Object.assign(globalThis,{addReview,itemReviews,myReviewStats});", c2);
  assert.equal(c2.addReview("cos_x", 0, "ok"), false);
  assert.equal(c2.addReview("cos_x", 6, "ok"), false);
  assert.equal(c2.addReview("cos_x", 4, " "), false);
  assert.equal(c2.addReview("cos_x", 4, "촉촉해요"), true);
  assert.equal(c2.itemReviews("cos_x").length, 1);
  assert.equal(c2.myReviewStats("cos_x").avg, 4);
  for (let i = 0; i < 60; i++) c2.addReview("cos_x", 5, "좋아요 " + i);
  assert.equal(c2.itemReviews("cos_x").length, 40, "capped at 40 per item");
  const snap = JSON.parse(store.kbr_reviews);
  assert.ok(snap.cos_x[0].at && snap.cos_x[0].t.startsWith("좋아요 59"), "newest first");
});


test("every Daiso item is priced as a fixed national price and no Daiso item carries an online offer", () => {
  for (const b of data.beauty.filter(x => x.channel === "daiso")) {
    assert.ok(Number.isInteger(b.fixedPrice) && b.fixedPrice >= 1000 && b.fixedPrice <= 5000, `${b.id}.fixedPrice`);
    assert.deepEqual(b.offers, [], `${b.id} offers must be empty (Daiso price is fixed)`);
  }
});

test("every priced offer keeps the Olive Young shipping rule and a checked date", () => {
  for (const b of data.beauty) {
    const all = []; if (b.offers) all.push(...b.offers);
    const priced = all.length > 0 || Number.isInteger(b.fixedPrice);
    assert.ok(priced, `${b.id} has no price at all`);
    for (const o of all) {
      // 올리브영만 2,500원·2만원 이상 무료 규칙을 적용한다(다이소는 정가, 네이버·쿠팡은 판매처 정책).
      if (o.store !== "oliveyoung") {
        assert.ok(o.shipping === null || (Number.isInteger(o.shipping) && o.shipping >= 0 && o.shipping <= 6000), `${b.id}.${o.store} 배송비 범위`);
        continue;
      }
      if (o.productPrice >= 20000) assert.equal(o.shipping, 0, `${b.id}: 2만원 이상은 무료배송`);
      else { assert.equal(o.shipping, 2500, `${b.id}: 일반배송 2,500원`); assert.equal(o.freeOver, 20000, `${b.id}: 2만원 이상 무료`); }
    }
  }
});

test("no duplicated Korean product name across beauty items (krName cleanup)", () => {
  const names = data.beauty.map(b => b.krName);
  assert.equal(new Set(names).size, names.length, "duplicate krName");
  for (const n of names) assert.ok(!/\d+\s*\/\s*\d+/.test(n), `krName still lists two products: ${n}`);
});

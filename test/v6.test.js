// v6(화해 벤치마킹) — 할인행사 날짜 필터 · 피부타입 필터 · 47종 메타데이터 · 비교함 로직 테스트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { html, script, pureBlock } from "./_app.js";

const rawWeekly = fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8");
const rawEvents = fs.readFileSync(new URL("../data/events.json", import.meta.url), "utf8");

const ITEM_IDS = [...script.slice(script.indexOf("const ITEMS = "), script.indexOf("const ING_DB") > 0 ? script.indexOf("const ING_DB") : undefined)
  .matchAll(/^\s{4}id: "([a-z0-9]+)"/gm)].map(m => m[1]);

// 순수 함수 블록: js/05-pure.js (test/_app.js의 pureBlock)
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock +
  "\n;Object.assign(globalThis, { affiliateOf, sanitizeWeekly, compareOffers, filterBeauty, priceOf, parsePrice, won," +
  " BEAUTY_CATS, BEAUTY_CHANNELS, OFFER_STORES, sanitizeEvents, eventStatus, dDayOf, splitEvents, skinMatches," +
  " cmpToggle, cmpItems, todayISO, SKIN_TYPES, CMP_MAX });", ctx);

const data = JSON.parse(rawWeekly);
const eventsRaw = JSON.parse(rawEvents);
const beauty = ctx.sanitizeWeekly(data, ITEM_IDS).beauty;
const plain = v => JSON.parse(JSON.stringify(v)); // vm 컨텍스트 배열은 프로토타입이 달라 deepEqual 전에 평범하게 만든다

// ---------- 1. 할인행사 (data/events.json) ----------
test("events.json parses and passes sanitizeEvents with every field", () => {
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(eventsRaw.updatedAt));
  const ev = ctx.sanitizeEvents(eventsRaw);
  assert.ok(ev, "sanitizeEvents rejected the real file");
  assert.equal(ev.events.length, eventsRaw.events.length, "an event was dropped");
  assert.equal(new Set(ev.events.map(e => e.id)).size, ev.events.length, "duplicate id");
  for (const e of ev.events) {
    for (const l of LANG_CODES) assert.ok(e.title[l] && e.title[l].trim(), `${e.id}.title.${l}`);
    if (e.note) for (const l of LANG_CODES) assert.ok(e.note[l] && e.note[l].trim(), `${e.id}.note.${l}`);
    assert.match(e.url, /^https:\/\//, `${e.id}.url`);
    assert.ok(["oliveyoung", "pharmacy", "daiso"].includes(e.channel), `${e.id}.channel`);
    if (!e.always) {
      assert.ok(e.start <= e.end, `${e.id}: start after end`);
    } else {
      assert.equal(e.start, null);
      assert.equal(e.end, null);
    }
  }
});

test("events.json holds the official events we track after the Dec 2026 cleanup", () => {
  const byId = Object.fromEntries(eventsRaw.events.map(e => [e.id, e]));
  // 2026-12-31 갱신: 12/30에 끝난 2건(12월 베러픽·어워즈 기획전)을 빼고, 12/31 시작한 1월 올리브영 행사 3건과 진행 중 다이소 행사를 더했다
  const expect = {
    "oy-coupon-freeship-dec": ["oliveyoung", "2026-12-01", "2026-12-31"],
    "oy-olivebetterpick-jan": ["oliveyoung", "2026-12-31", "2027-01-31"],
    "oy-olivepick-jan": ["oliveyoung", "2026-12-31", "2027-01-31"],
    "oy-harrypotter-edition": ["oliveyoung", "2026-12-31", "2027-01-31"],
    "daiso-10m-members-2026": ["daiso", "2026-12-28", "2027-01-06"]
  };
  assert.equal(eventsRaw.events.length, 6);
  for (const [id, [channel, s, e]] of Object.entries(expect)) {
    assert.ok(byId[id], `missing ${id}`);
    assert.equal(byId[id].channel, channel);
    assert.equal(byId[id].start, s);
    assert.equal(byId[id].end, e);
    assert.equal(byId[id].always, false);
  }
  const daiso = byId["daiso-beauty-flat-price"];
  assert.ok(daiso && daiso.channel === "daiso" && daiso.always === true, "Daiso ongoing event");
  assert.match(daiso.url, /daisomall/, "Daiso official link");
  assert.match(byId["oy-coupon-freeship-dec"].url, /oliveyoung\.co\.kr/, "Olive Young official event page");
  assert.match(byId["oy-olivebetterpick-jan"].url, /oliveyoung\.co\.kr\/store\/planshop\/getPlanShopDetail\.do\?dispCatNo=500000100019CIB/, "January Better Pick plan shop page");
  assert.match(byId["oy-olivepick-jan"].url, /getPlanShopDetail\.do\?dispCatNo=500000100019CAS/, "January Olive Young Pick plan shop page");
  assert.match(byId["oy-harrypotter-edition"].url, /getPlanShopDetail\.do\?dispCatNo=500000100019C62/, "Harry Potter edition plan shop page");
  assert.match(byId["daiso-10m-members-2026"].url, /daisomall\.co\.kr\/ev\/evc\/SCR_EVC_0003\?evtCd=EVT00414/, "Daiso 10M members event page");
  for (const gone of ["oy-olivebetterpick-dec", "oy-awards-picks-2026", "oy-awards-week-2026", "oy-newarrivals-week-dec", "oy-oliveday-dec", "oy-yearend-random-coupon",
    "oy-coupon-16000", "oy-menz-dec", "daiso-yearend-settlement"]) {
    assert.ok(!byId[gone], `${gone} was removed from the file`);
  }
});

test("today (2026-12-31): every tracked event is active and the events starting today lead the bar", () => {
  const ev = ctx.sanitizeEvents(eventsRaw);
  const { active, upcoming } = ctx.splitEvents(ev.events, "2026-12-31");
  assert.deepEqual(plain(active.map(e => e.id)), [
    "oy-olivebetterpick-jan", "oy-olivepick-jan", "oy-harrypotter-edition",
    "oy-coupon-freeship-dec", "daiso-10m-members-2026", "daiso-beauty-flat-price"
  ]);
  assert.equal(upcoming.length, 0, "nothing left upcoming");
  assert.equal(ctx.dDayOf(active[0], "2026-12-31"), 31, "January Better Pick ends on 1/31 (D-31)");
  assert.equal(ctx.dDayOf(active[3], "2026-12-31"), 0, "December coupon event ends today (D-0)");
  assert.equal(ctx.dDayOf(active[4], "2026-12-31"), 6, "Daiso celebration ends on 1/6 (D-6)");
});

test("events drop off automatically as dates pass and upcoming becomes active", () => {
  const ev = ctx.sanitizeEvents(eventsRaw);
  const early = ctx.splitEvents(ev.events, "2026-11-20");
  assert.deepEqual(plain(early.active.map(e => e.id)), ["daiso-beauty-flat-price"], "only the ongoing Daiso event before December");
  assert.deepEqual(plain(early.upcoming.map(e => e.id)), [
    "oy-coupon-freeship-dec", "daiso-10m-members-2026", "oy-olivebetterpick-jan", "oy-olivepick-jan", "oy-harrypotter-edition"
  ], "upcoming by start date");
  const dec1 = ctx.splitEvents(ev.events, "2026-12-01");
  assert.ok(dec1.active.some(e => e.id === "oy-coupon-freeship-dec"), "coupon event active on its start day");
  assert.ok(!dec1.active.some(e => e.id === "oy-olivebetterpick-jan"), "January Better Pick not active yet");
  assert.deepEqual(plain(dec1.upcoming.map(e => e.id)), [
    "daiso-10m-members-2026", "oy-olivebetterpick-jan", "oy-olivepick-jan", "oy-harrypotter-edition"
  ]);
  const dec28 = ctx.splitEvents(ev.events, "2026-12-28");
  assert.ok(dec28.active.some(e => e.id === "daiso-10m-members-2026"), "Daiso celebration starts on 12/28");
  const startDay = ctx.splitEvents(ev.events, "2026-12-31");
  assert.equal(startDay.active[0].id, "oy-olivebetterpick-jan", "start day: the new events lead the sale bar");
  assert.equal(startDay.active[2].id, "oy-harrypotter-edition");
  assert.equal(startDay.upcoming.length, 0);
  const lastDay = ctx.splitEvents(ev.events, "2026-12-31");
  assert.ok(lastDay.active.some(e => e.id === "oy-coupon-freeship-dec"), "coupon event counts as active on its last day");
  const nextDay = ctx.splitEvents(ev.events, "2027-01-01");
  assert.ok(!nextDay.active.some(e => e.id === "oy-coupon-freeship-dec"), "December coupon event drops off the day after its end");
  assert.deepEqual(plain(nextDay.active.map(e => e.id)), [
    "daiso-10m-members-2026", "oy-olivebetterpick-jan", "oy-olivepick-jan", "oy-harrypotter-edition", "daiso-beauty-flat-price"
  ], "Daiso celebration ends soonest (1/6) and leads the remaining active events");
  const jan7 = ctx.splitEvents(ev.events, "2027-01-07");
  assert.ok(!jan7.active.some(e => e.id === "daiso-10m-members-2026"), "Daiso celebration ends on 1/6");
  assert.deepEqual(plain(jan7.active.map(e => e.id)), ["oy-olivebetterpick-jan", "oy-olivepick-jan", "oy-harrypotter-edition", "daiso-beauty-flat-price"]);
  const feb = ctx.splitEvents(ev.events, "2027-02-01");
  assert.deepEqual(plain(feb.active.map(e => e.id)), ["daiso-beauty-flat-price"], "only the ongoing Daiso event survives");
  assert.equal(feb.upcoming.length, 0);
  const hp = ev.events.find(e => e.id === "oy-harrypotter-edition");
  assert.equal(ctx.eventStatus(hp, "2026-12-30"), "upcoming", "day before start");
  assert.equal(ctx.eventStatus(hp, "2026-12-31"), "active", "start day counts as active");
  assert.equal(ctx.eventStatus(hp, "2027-01-31"), "active", "last day counts as active");
  assert.equal(ctx.eventStatus(hp, "2027-02-01"), "ended", "day after end is ended");
  const betterpick = ev.events.find(e => e.id === "oy-olivebetterpick-jan");
  assert.equal(ctx.eventStatus(betterpick, "2026-12-30"), "upcoming", "day before start");
  assert.equal(ctx.eventStatus(betterpick, "2026-12-31"), "active", "start day counts as active");
  assert.equal(ctx.eventStatus(betterpick, "2027-01-31"), "active", "last day counts as active");
  assert.equal(ctx.eventStatus(betterpick, "2027-02-01"), "ended", "day after end is ended");
  const coupon = ev.events.find(e => e.id === "oy-coupon-freeship-dec");
  assert.equal(ctx.eventStatus(coupon, "2026-11-30"), "upcoming", "day before start");
  assert.equal(ctx.eventStatus(coupon, "2026-12-01"), "active", "start day counts as active");
  assert.equal(ctx.eventStatus(coupon, "2026-12-31"), "active", "last day counts as active");
  assert.equal(ctx.eventStatus(coupon, "2027-01-01"), "ended", "day after end is ended");
  const daiso10m = ev.events.find(e => e.id === "daiso-10m-members-2026");
  assert.equal(ctx.eventStatus(daiso10m, "2026-12-27"), "upcoming", "day before start");
  assert.equal(ctx.eventStatus(daiso10m, "2026-12-28"), "active", "start day counts as active");
  assert.equal(ctx.eventStatus(daiso10m, "2027-01-06"), "active", "last day counts as active");
  assert.equal(ctx.eventStatus(daiso10m, "2027-01-07"), "ended", "day after end is ended");
});

test("sanitizeEvents rejects a broken date range, a missing link, and a bad channel", () => {
  const mk = over => ({ async: false, ...eventsRaw, events: [{ ...eventsRaw.events[0], ...over }] });
  assert.equal(ctx.sanitizeEvents(mk({ start: "2026-12-20", end: "2026-12-13" })).events.length, 0);
  assert.equal(ctx.sanitizeEvents(mk({ url: "http://insecure.example" })).events.length, 0);
  assert.equal(ctx.sanitizeEvents(mk({ channel: "coupang" })).events.length, 0);
  assert.equal(ctx.sanitizeEvents({ events: eventsRaw.events }), null, "updatedAt required");
  assert.equal(ctx.sanitizeEvents({ ...eventsRaw, events: [{ ...eventsRaw.events[0], id: "Bad ID!" }] }).events.length, 0);
});

// ---------- 2. 피부타입 · 80종 메타데이터 ----------
test("every beauty item carries skinTypes, keyIngredients, pros and cons", () => {
  // v14: 백화점 20종 추가 → 133종
  assert.ok(beauty.length >= 130 && beauty.length <= 140, `beauty length ${beauty.length}`);
  for (const b of beauty) {
    assert.ok(Array.isArray(b.skinTypes) && b.skinTypes.length >= 1 && b.skinTypes.length <= 3, `${b.id}.skinTypes`);
    for (const s of b.skinTypes) assert.ok(ctx.SKIN_TYPES.includes(s), `${b.id}: unknown skin type ${s}`);
    assert.ok(Array.isArray(b.keyIngredients) && b.keyIngredients.length >= 1 && b.keyIngredients.length <= 3, `${b.id}.keyIngredients`);
    for (const k of b.keyIngredients) assert.ok(k.trim() && /[가-힣A-Za-z0-9]/.test(k), `${b.id}.keyIngredients entry`);
    for (const f of ["pros", "cons"]) {
      for (const l of LANG_CODES) assert.ok(b[f] && b[f][l] && b[f][l].trim(), `${b.id}.${f}.${l}`);
    }
  }
});

test("every skin type in the chips has products, and the filter keeps ranking order", () => {
  const counts = Object.fromEntries(ctx.SKIN_TYPES.map(k => [k, beauty.filter(b => b.skinTypes.includes(k)).length]));
  for (const k of ctx.SKIN_TYPES) assert.ok(counts[k] >= 3, `${k} only ${counts[k]} items`);
  for (const k of ctx.SKIN_TYPES) {
    const list = ctx.filterBeauty(beauty, { skin: k });
    assert.ok(list.length === counts[k] && list.every(b => b.skinTypes.includes(k)), k);
    assert.deepEqual(plain(list.map(b => b.id)), beauty.filter(b => b.skinTypes.includes(k)).map(b => b.id), `${k} order`);
  }
  assert.equal(ctx.filterBeauty(beauty, { skin: "all" }).length, beauty.length, "all = no filter");
  const combo = ctx.filterBeauty(beauty, { skin: "sensitive", cat: "skincare" });
  assert.ok(combo.every(b => b.skinTypes.includes("sensitive") && b.category === "skincare"));
  assert.equal(ctx.skinMatches({ skinTypes: ["dry"] }, "dry"), true);
  assert.equal(ctx.skinMatches({ skinTypes: ["dry"] }, "oily"), false);
  assert.equal(ctx.skinMatches({}, "dry"), false);
});

test("pros/cons stay one short line and avoid banned claims", () => {
  const banned = /치료|완치|미백 보장|최저가 보장|실시간/;
  for (const b of beauty) {
    for (const f of ["pros", "cons"]) {
      const ko = b[f].ko;
      assert.ok(ko.length <= 90, `${b.id}.${f}.ko too long (${ko.length})`);
      assert.ok(!banned.test(ko), `${b.id}.${f}.ko banned wording`);
      assert.ok(!/\n/.test(ko), `${b.id}.${f}.ko has a newline`);
    }
  }
});

// ---------- 3. 비교함 ----------
test("cmpToggle adds, removes, and refuses a 4th item", () => {
  let l = [];
  let r = ctx.cmpToggle(l, "cos_a");
  assert.deepEqual({ list: plain(r.list), added: r.added, full: r.full }, { list: ["cos_a"], added: true, full: false });
  l = r.list;
  l = ctx.cmpToggle(l, "cos_b").list;
  l = ctx.cmpToggle(l, "cos_c").list;
  const full = ctx.cmpToggle(l, "cos_d");
  assert.deepEqual(plain(full.list), ["cos_a", "cos_b", "cos_c"]);
  assert.equal(full.full, true);
  assert.equal(full.added, false);
  const removed = ctx.cmpToggle(l, "cos_b");
  assert.deepEqual(plain(removed.list), ["cos_a", "cos_c"], "order preserved after removal");
  assert.equal(removed.reason, "removed");
  assert.deepEqual(plain(ctx.cmpToggle(["cos_a"], "").list), ["cos_a"], "invalid id ignored");
  assert.deepEqual(plain(ctx.cmpToggle(null, "cos_a").list), ["cos_a"], "bad state recovers");
});

test("cmpItems keeps order, drops unknown ids, and never exceeds 3", () => {
  const rows = ctx.cmpItems(["cos_romand-juicy-lasting-tint", "cos_daiso-tag-dual-shading", "nope", "cos_clio-killcover-cushion", "extra"], beauty);
  assert.deepEqual(plain(rows.map(b => b.id)), ["cos_romand-juicy-lasting-tint", "cos_daiso-tag-dual-shading", "cos_clio-killcover-cushion"]);
  assert.equal(rows.length, 3, "unknown id dropped before the cap of 3");
  assert.equal(ctx.cmpItems([], beauty).length, 0);
  assert.equal(ctx.cmpItems(["nope"], beauty).length, 0);
});

test("compare table total is shipping-inclusive and covers pharmacy / Olive Young / Daiso", () => {
  const byId = Object.fromEntries(beauty.map(b => [b.id, b]));
  const daiso = byId["cos_daiso-tag-dual-shading"];
  const olive = byId["cos_romand-juicy-lasting-tint"];
  const pharm = byId["cos_aestura-atobarrier365-cream"];
  assert.equal(ctx.priceOf(daiso), 5000, "Daiso fixed price");
  assert.equal(ctx.priceOf(olive), 9900 + 2500, "item price + shipping (12/28: ₩9,900)");
  const pharmTotals = pharm.offers.filter(o => o.shipping !== null).map(o => o.productPrice + o.shipping);
  assert.equal(ctx.priceOf(pharm), Math.min(...pharmTotals), "확인된 판매처 중 최저 총액");
  assert.ok(ctx.priceOf(pharm) <= pharm.offers.find(o => o.store === "oliveyoung").productPrice, "올리브영보다 비싸지 않다");
  const rows = ctx.cmpItems([pharm.id, olive.id, daiso.id], beauty);
  assert.equal(rows.length, 3);
  assert.deepEqual(plain(rows.map(b => b.channel)), ["pharmacy", "oliveyoung", "daiso"]);
});

// ---------- 4. 새 UI 문자열 · 마크업 ----------
test("UI_V6 provides sale, skin, pros/cons and compare labels in 7 languages", () => {
  const s = script.indexOf("const UI_V6 = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V6", s);
  const U = vm.runInNewContext(script.slice(s, e) + ";UI_V6");
  const keys = ["saleFlag", "saleTitle", "saleSub", "saleActive", "saleUpcoming", "saleAlways", "saleEndsToday",
    "saleEndsTomorrow", "saleDaysLeft", "saleLink", "saleNote", "saleNone", "saleMoreFmt", "skinAll",
    "prosLabel", "consLabel", "keyIngLabel", "ingDetail", "cmpBtn", "cmpAdded", "cmpRemoved", "cmpFull",
    "cmpBarFmt", "cmpOpen", "cmpTitle", "cmpChannel", "cmpTotal", "cmpSkin", "cmpIng", "cmpPros", "cmpCons",
    "cmpEmpty", "cmpHint", "cmpRemove", "cmpClear"];
  for (const l of LANG_CODES) {
    assert.ok(U[l], `UI_V6.${l} missing`);
    for (const k of keys) assert.ok(U[l][k] && U[l][k].trim(), `UI_V6.${l}.${k}`);
    for (const k of ["dry", "oily", "sensitive", "trouble"]) assert.ok(U[l].skin[k] && U[l].skin[k].trim(), `UI_V6.${l}.skin.${k}`);
    assert.ok(!/최저가 보장|실시간/.test(JSON.stringify(U[l])), `${l}: banned wording`);
    assert.match(U[l].saleDaysLeft, /\{n\}/, `${l}.saleDaysLeft needs {n}`);
    assert.match(U[l].cmpBarFmt, /\{n\}/, `${l}.cmpBarFmt needs {n}`);
  }
  assert.notEqual(U.ko.skin.dry, U.ko.skin.oily);
});

test("markup ships the sale bar, skin chips, compare bar/modal and per-item buttons", () => {
  assert.match(html, /id="sale-bar"/);
  assert.match(html, /id="sale-modal"/);
  assert.match(html, /id="beauty-skins"/);
  assert.match(html, /id="cmp-bar"/);
  assert.match(html, /id="cmp-modal"/);
  assert.match(script, /data-cmp="\$\{esc\(item\.id\)\}"/, "compare toggle per beauty row");
  assert.match(script, /data-ing-detail="\$\{esc\(item\.id\)\}"/, "ingredient detail button");
  assert.match(script, /fetch\("\.\/data\/events\.json"/);
  assert.match(script, /renderSaleBar\(\)/);
  assert.match(script, /localStorage\.setItem\("kbr_cmp"/);
});

test("todayISO rolls over at midnight KST across years", () => {
  assert.equal(ctx.todayISO(new Date("2026-12-31T14:59:59.999Z")), "2026-12-31");
  assert.equal(ctx.todayISO(new Date("2026-12-31T15:00:00Z")), "2027-01-01");
});
test("todayISO handles leap day in KST", () => {
  assert.equal(ctx.todayISO(new Date("2028-02-28T15:00:00Z")), "2028-02-29");
});

test("sale bar: an event starting today goes first, otherwise soonest-ending first", () => {
  const evs = [
    { id: "a", start: "2026-12-14", end: "2026-12-18" },
    { id: "b", start: "2026-12-18", end: "2026-12-24" },
    { id: "c", always: true, start: null, end: null },
  ];
  assert.deepEqual(plain(ctx.splitEvents(evs, "2026-12-18").active.map(e => e.id)), ["b", "a", "c"]);
  assert.deepEqual(plain(ctx.splitEvents(evs, "2026-12-19").active.map(e => e.id)), ["b", "c"]);
});

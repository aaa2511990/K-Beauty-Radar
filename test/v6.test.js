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

test("events.json holds exactly the official December 2026 events we track", () => {
  const byId = Object.fromEntries(eventsRaw.events.map(e => [e.id, e]));
  const expect = {
    "oy-olivebetterpick-dec": ["oliveyoung", "2026-11-29", "2026-12-30"],
    "oy-yearend-random-coupon": ["oliveyoung", "2026-12-07", "2026-12-27"],
    "oy-coupon-freeship-dec": ["oliveyoung", "2026-12-01", "2026-12-31"],
    "oy-awards-week-2026": ["oliveyoung", "2026-12-18", "2026-12-24"],
    "oy-awards-picks-2026": ["oliveyoung", "2026-12-06", "2026-12-30"],
    "oy-newarrivals-week-dec": ["oliveyoung", "2026-12-21", "2026-12-25"],
    "oy-oliveday-dec": ["oliveyoung", "2026-12-25", "2026-12-27"]
  };
  assert.equal(eventsRaw.events.length, 8);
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
  assert.match(byId["oy-newarrivals-week-dec"].url, /oliveyoung\.co\.kr\/store\/planshop/, "Olive Young official plan shop page");
  assert.match(byId["oy-awards-picks-2026"].url, /oliveyoung\.co\.kr\/store\/planshop\/getPlanShopDetail\.do\?dispCatNo=500000100019BUM/, "2026 Awards plan shop page");
  assert.match(byId["oy-oliveday-dec"].url, /oliveyoung\.co\.kr/, "Olive Day official event page");
  assert.ok(!byId["oy-coupon-16000"], "the 12/13-expired coupon event was removed from the file");
  assert.ok(!byId["oy-menz-dec"], "the 12/18-expired men's deals were removed from the file");
  assert.ok(!byId["daiso-yearend-settlement"], "the 12/18-expired Daiso year-end sale was removed from the file");
});

test("2026-12-21: new arrivals week starts today, awards picks runs alongside it, Olive Day is upcoming", () => {
  const ev = ctx.sanitizeEvents(eventsRaw);
  const { active, upcoming } = ctx.splitEvents(ev.events, "2026-12-21");
  assert.deepEqual(plain(active.map(e => e.id).sort()), [
    "daiso-beauty-flat-price", "oy-awards-picks-2026", "oy-awards-week-2026", "oy-coupon-freeship-dec",
    "oy-newarrivals-week-dec", "oy-olivebetterpick-dec", "oy-yearend-random-coupon"
  ]);
  assert.deepEqual(plain(upcoming.map(e => e.id)), ["oy-oliveday-dec"]);
  assert.equal(active[0].id, "oy-newarrivals-week-dec", "an event starting today leads the sale bar");
  assert.equal(ctx.dDayOf(active[0], "2026-12-21"), 4, "new arrivals week ends on 12/25 (D-4)");
});

test("today (2026-12-24): awards week ends today, awards picks stays to 12/30, Olive Day starts tomorrow", () => {
  const ev = ctx.sanitizeEvents(eventsRaw);
  const { active, upcoming } = ctx.splitEvents(ev.events, "2026-12-24");
  assert.deepEqual(plain(active.map(e => e.id)), [
    "oy-awards-week-2026", "oy-newarrivals-week-dec", "oy-yearend-random-coupon",
    "oy-olivebetterpick-dec", "oy-awards-picks-2026", "oy-coupon-freeship-dec", "daiso-beauty-flat-price"
  ]);
  assert.deepEqual(plain(upcoming.map(e => e.id)), ["oy-oliveday-dec"]);
  assert.equal(active[0].id, "oy-awards-week-2026", "ends today leads the bar");
  assert.equal(ctx.dDayOf(active[0], "2026-12-24"), 0, "awards week ends on 12/24");
  const nextDay = ctx.splitEvents(ev.events, "2026-12-25");
  assert.ok(!nextDay.active.some(e => e.id === "oy-awards-week-2026"), "awards week drops off the day after its end");
  assert.equal(nextDay.active[0].id, "oy-oliveday-dec", "Olive Day starting today leads the bar");
  assert.ok(nextDay.active.some(e => e.id === "oy-awards-picks-2026"), "awards picks keeps running to 12/30");
  assert.equal(nextDay.upcoming.length, 0, "nothing left upcoming");
});

test("events drop off automatically as dates pass and upcoming becomes active", () => {
  const ev = ctx.sanitizeEvents(eventsRaw);
  const before = ctx.splitEvents(ev.events, "2026-12-20");
  assert.ok(!before.active.some(e => e.id === "oy-newarrivals-week-dec"), "upcoming event not active yet");
  assert.deepEqual(plain(before.upcoming.map(e => e.id)), ["oy-newarrivals-week-dec", "oy-oliveday-dec"]);
  const awardsDay = ctx.splitEvents(ev.events, "2026-12-18");
  assert.ok(awardsDay.active.some(e => e.id === "oy-awards-week-2026"), "awards week not active on start day");
  assert.equal(awardsDay.active[0].id, "oy-awards-week-2026", "start day: the new event leads the sale bar, ahead of 'ends today'");
  assert.equal(awardsDay.upcoming.length, 2);
  const yearEnd = ctx.splitEvents(ev.events, "2027-01-01");
  assert.deepEqual(plain(yearEnd.active.map(e => e.id)), ["daiso-beauty-flat-price"], "only the ongoing Daiso event survives");
  assert.equal(yearEnd.upcoming.length, 0);
  const awards = ev.events.find(e => e.id === "oy-awards-week-2026");
  assert.equal(ctx.eventStatus(awards, "2026-12-17"), "upcoming", "day before start");
  assert.equal(ctx.eventStatus(awards, "2026-12-24"), "active", "last day counts as active");
  const arrivals = ev.events.find(e => e.id === "oy-newarrivals-week-dec");
  assert.equal(ctx.eventStatus(arrivals, "2026-12-21"), "active", "start day counts as active");
  assert.equal(ctx.eventStatus(arrivals, "2026-12-25"), "active", "last day counts as active");
  assert.equal(ctx.eventStatus(arrivals, "2026-12-26"), "ended", "day after end is ended");
  const picks = ev.events.find(e => e.id === "oy-awards-picks-2026");
  assert.equal(ctx.eventStatus(picks, "2026-12-24"), "active", "awards picks active during awards week");
  assert.equal(ctx.eventStatus(picks, "2026-12-30"), "active", "awards picks last day");
  assert.equal(ctx.eventStatus(picks, "2026-12-31"), "ended", "awards picks ends on 12/30");
  const oliveday = ev.events.find(e => e.id === "oy-oliveday-dec");
  assert.equal(ctx.eventStatus(oliveday, "2026-12-24"), "upcoming", "day before Olive Day");
  assert.equal(ctx.eventStatus(oliveday, "2026-12-25"), "active", "Olive Day start day");
  assert.equal(ctx.eventStatus(oliveday, "2026-12-27"), "active", "Olive Day last day");
  assert.equal(ctx.eventStatus(oliveday, "2026-12-28"), "ended", "day after Olive Day");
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
  assert.equal(ctx.priceOf(olive), 9600 + 2500, "item price + shipping (12/21: ₩9,600)");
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

test("todayISO uses the local calendar date, not UTC", () => {
  assert.equal(ctx.todayISO(new Date(2026, 11, 12, 0, 30)), "2026-12-12");
  assert.equal(ctx.todayISO(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  assert.equal(ctx.todayISO(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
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

// v7 — 글로벌 셰이드·퍼스널컬러 파인더 · 남자/선물 픽 · 택스프리 · 대체템 테스트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";

const rawShades = fs.readFileSync(new URL("../data/shades.json", import.meta.url), "utf8");
const rawPicks = fs.readFileSync(new URL("../data/gift-picks.json", import.meta.url), "utf8");
const rawWeekly = fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));

// 순수 함수 블록: userCountry() ~ renderModalActions 직전 (기존 테스트와 같은 구간)
const start = script.indexOf("function userCountry()");
const end = script.indexOf("function renderModalActions");
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(script.slice(start, end) +
  "\n;Object.assign(globalThis, { affiliateOf, sanitizeWeekly, compareOffers, filterBeauty, priceOf, parsePrice, won," +
  " BEAUTY_CATS, BEAUTY_CHANNELS, OFFER_STORES, SHADE_DEPTHS, SHADE_UNDERS, depthOfNum, underOfCode, toneFromAnchor," +
  " shadeForLine, matchCushions, seasonOf, dupeOf, pickBandOf, sanitizeShades, sanitizePicks });", ctx);

const plain = v => JSON.parse(JSON.stringify(v));
const shadesRaw = JSON.parse(rawShades);
const picksRaw = JSON.parse(rawPicks);
const weekly = JSON.parse(rawWeekly);
const BEAUTY_IDS = weekly.beauty.map(b => b.id);

// ---------- 1. data/shades.json ----------
test("shades.json parses, passes sanitizeShades, and keeps every line and shade", () => {
  const s = ctx.sanitizeShades(shadesRaw);
  assert.ok(s, "sanitizeShades rejected the real file");
  assert.equal(s.depths.length, 4);
  assert.equal(s.undertones.length, 4);
  assert.deepEqual(plain(s.depths.map(d => d.id)), ["fair", "medium", "tan", "deep"]);
  assert.deepEqual(plain(s.undertones.map(u => u.id)), ["cool", "neutral", "warm", "olive"]);
  assert.equal(s.lines.length, shadesRaw.lines.length, "a cushion line was dropped");
  for (const line of shadesRaw.lines) {
    const kept = s.lines.find(l => l.id === line.id);
    assert.equal(kept.shades.length, line.shades.length, `${line.id}: a shade was dropped`);
  }
  assert.ok(s.seasons.length >= 4 && s.tips.length >= 3 && s.anchors.length >= 10);
  assert.ok(s.stores.length >= 2, "flagship stores for 25+ testers");
});

test("every shade code is unique per line, its number matches the depth band and its letter the undertone", () => {
  for (const line of shadesRaw.lines) {
    const codes = line.shades.map(s => s.code);
    assert.equal(new Set(codes).size, codes.length, `${line.id}: duplicate shade code`);
    for (const sh of line.shades) {
      const parsed = ctx.underOfCode(sh.code);
      assert.ok(parsed, `${line.id}: bad code ${sh.code}`);
      assert.equal(sh.depth, ctx.depthOfNum(parsed.num, shadesRaw.depthBands), `${sh.code} depth`);
      assert.equal(sh.under, parsed.under, `${sh.code} undertone`);
      assert.ok(sh.name && sh.name.trim(), `${sh.code} name`);
    }
  }
});

test("shade lines carry the real ranges the plan names (TIRTIR 13C–55N, HERA 25N1/27N1, LANEIGE 25C)", () => {
  const byId = Object.fromEntries(shadesRaw.lines.map(l => [l.id, l]));
  const tir = byId["tirtir-red"];
  assert.ok(tir, "TIRTIR line");
  assert.ok(tir.shades.length >= 40, `TIRTIR shades ${tir.shades.length}`);
  for (const code of ["13C", "21N", "24W", "29N", "33W", "37C", "43N", "55N"]) {
    assert.ok(tir.shades.some(s => s.code === code), `TIRTIR ${code} (plan example)`);
  }
  const hera = byId["hera-black"];
  for (const code of ["21N1", "25N1", "27N1"]) assert.ok(hera.shades.some(s => s.code === code), `HERA ${code}`);
  const laneige = byId["laneige-neo"];
  for (const code of ["21C", "21W", "23N", "25C"]) assert.ok(laneige.shades.some(s => s.code === code), `LANEIGE ${code}`);
  for (const line of shadesRaw.lines) {
    assert.ok(Number.isInteger(line.price) && line.price > 0, `${line.id}.price`);
    assert.ok(line.listPrice >= line.price, `${line.id}.listPrice`);
    assert.match(line.url, /^https:\/\/www\.oliveyoung\.co\.kr\//, `${line.id}.url`);
    assert.equal(line.checkedAt, shadesRaw.updatedAt);
  }
});

test("every shade-guide label, hint, season and tip is filled in all 7 languages", () => {
  for (const dp of shadesRaw.depths) for (const l of LANG_CODES) {
    assert.ok(dp.label[l] && dp.label[l].trim(), `depth.${dp.id}.label.${l}`);
    assert.ok(dp.hint[l] && dp.hint[l].trim(), `depth.${dp.id}.hint.${l}`);
  }
  for (const u of shadesRaw.undertones) for (const l of LANG_CODES) {
    assert.ok(u.label[l] && u.label[l].trim(), `under.${u.id}.label.${l}`);
    assert.ok(u.desc[l] && u.desc[l].trim(), `under.${u.id}.desc.${l}`);
  }
  for (const s of shadesRaw.seasons) for (const l of LANG_CODES) {
    for (const f of ["label", "desc", "tip"]) assert.ok(s[f][l] && s[f][l].trim(), `season.${s.id}.${f}.${l}`);
  }
  for (const tp of shadesRaw.tips) for (const l of LANG_CODES) assert.ok(tp.text[l] && tp.text[l].trim(), `tip.${tp.id}.${l}`);
  for (const st of shadesRaw.stores) for (const l of LANG_CODES) {
    assert.ok(st.name[l] && st.name[l].trim(), `store.${st.id}.name.${l}`);
    assert.ok(st.area[l] && st.area[l].trim(), `store.${st.id}.area.${l}`);
  }
  for (const l of LANG_CODES) assert.ok(shadesRaw.storeNote[l] && shadesRaw.storeNote[l].trim(), `storeNote.${l}`);
});

// ---------- 2. MAC / Fenty → K-쿠션 매칭 ----------
test("toneFromAnchor maps the plan's MAC and Fenty codes to depth + undertone", () => {
  const A = shadesRaw.anchors;
  const expect = {
    "mac:NW15": ["fair", "cool"],
    "mac:NC20": ["fair", "warm"],
    "mac:NC25": ["medium", "warm"],
    "mac:NC35": ["tan", "warm"],
    "mac:NC42": ["tan", "olive"],
    "fenty:150": ["fair", "neutral"],
    "fenty:240": ["medium", "warm"],
    "fenty:300": ["medium", "warm"],
    "fenty:390": ["tan", "warm"],
    "fenty:430": ["deep", "warm"]
  };
  for (const [key, [depth, under]] of Object.entries(expect)) {
    const [sys, code] = key.split(":");
    const tone = ctx.toneFromAnchor(sys, code, A);
    assert.ok(tone, `${key} missing`);
    assert.equal(tone.depth, depth, `${key} depth`);
    assert.equal(tone.undertone, under, `${key} undertone`);
  }
  assert.equal(ctx.toneFromAnchor("mac", "ZZ99", A), null);
  assert.equal(ctx.toneFromAnchor("fenty", "150", []), null);
});

test("matchCushions returns one valid shade per line and moves with the tone", () => {
  const lines = shadesRaw.lines;
  const medNeutral = ctx.matchCushions(lines, "medium", "neutral");
  assert.equal(medNeutral.length, lines.length);
  assert.deepEqual(plain(medNeutral.map(m => m.lineId)), lines.map(l => l.id));
  assert.equal(medNeutral.find(m => m.lineId === "tirtir-red").code, "21N");
  assert.equal(medNeutral.find(m => m.lineId === "hera-black").code, "21N1");
  assert.equal(medNeutral.find(m => m.lineId === "laneige-neo").code, "23N");

  const deepWarm = ctx.matchCushions(lines, "deep", "warm");
  const tir = deepWarm.find(m => m.lineId === "tirtir-red");
  assert.ok(["33W", "34W", "45W"].includes(tir.code), `deep warm TIRTIR ${tir.code}`);
  assert.notEqual(tir.code, medNeutral.find(m => m.lineId === "tirtir-red").code);

  const fairCool = ctx.matchCushions(lines, "fair", "cool");
  assert.ok(fairCool.every(m => /C/.test(m.code)), "cool tone should land on C shades");
  const tanWarm = ctx.matchCushions(lines, "tan", "warm");
  assert.ok(tanWarm.every(m => !/C$/.test(m.code.replace(/\d$/, "")) || m.lineId === "laneige-neo"), "warm tone avoids C");
  for (const tone of [["fair", "olive"], ["deep", "cool"], ["medium", "warm"]]) {
    const got = ctx.matchCushions(lines, tone[0], tone[1]);
    for (const m of got) {
      const line = lines.find(l => l.id === m.lineId);
      assert.ok(line.shades.some(s => s.code === m.code), `${m.lineId} ${m.code} not in line`);
    }
  }
});

test("seasonOf: cool/warm × light/deep → summer·winter·spring·autumn, neutral and olive kept", () => {
  assert.equal(ctx.seasonOf("fair", "cool"), "summer");
  assert.equal(ctx.seasonOf("tan", "cool"), "winter");
  assert.equal(ctx.seasonOf("medium", "warm"), "spring");
  assert.equal(ctx.seasonOf("deep", "warm"), "autumn");
  assert.equal(ctx.seasonOf("medium", "neutral"), "neutral");
  assert.equal(ctx.seasonOf("fair", "olive"), "olive");
  const ids = new Set(shadesRaw.seasons.map(s => s.id));
  for (const d of ctx.SHADE_DEPTHS) for (const u of ctx.SHADE_UNDERS) {
    assert.ok(ids.has(ctx.seasonOf(d, u)), `${d}/${u} season has no copy`);
  }
});

test("sanitizeShades drops bad input instead of rendering it", () => {
  assert.equal(ctx.sanitizeShades(null), null);
  assert.equal(ctx.sanitizeShades({ ...shadesRaw, updatedAt: "12/12" }), null);
  assert.equal(ctx.sanitizeShades({ ...shadesRaw, storeNote: { en: "x" } }), null);
  assert.equal(ctx.sanitizeShades({ ...shadesRaw, anchors: [] }), null);
  const broken = { ...shadesRaw, lines: [{ ...shadesRaw.lines[0], shades: shadesRaw.lines[0].shades.slice(0, 3) }] };
  assert.equal(ctx.sanitizeShades(broken), null, "a line with fewer than 4 shades must be dropped");
  const mismatched = plain(shadesRaw);
  mismatched.lines[0].shades = mismatched.lines[0].shades.map(s => s.code === "21N" ? { ...s, depth: "tan" } : s);
  const kept = ctx.sanitizeShades(mismatched);
  assert.ok(kept);
  assert.ok(!kept.lines[0].shades.some(s => s.code === "21N"), "depth/code mismatch must be dropped");
});

// ---------- 3. 남자·선물 픽 (data/gift-picks.json) ----------
test("gift-picks.json passes sanitizePicks and references real catalogue items", () => {
  const p = ctx.sanitizePicks(picksRaw);
  assert.ok(p, "sanitizePicks rejected the real file");
  assert.ok(p.men.length >= 4, `men picks ${p.men.length}`);
  assert.ok(p.gifts.filter(g => g.band === "g20").length >= 3, "gift band under ₩30k");
  assert.ok(p.gifts.filter(g => g.band === "g30").length >= 2, "gift band ₩30k+");
  for (const pick of p.men) assert.ok(BEAUTY_IDS.includes(pick.id), `men pick ${pick.id} not in weekly-hot`);
  for (const pick of p.gifts) {
    if (pick.id.startsWith("ext_")) {
      assert.ok(pick.brand && pick.name && Number.isInteger(pick.price) && /^https:\/\//.test(pick.url), pick.id);
    } else {
      assert.ok(BEAUTY_IDS.includes(pick.id), `gift ${pick.id} not in weekly-hot`);
    }
  }
});

test("every pick reason is written in all 7 languages and the band matches its price", () => {
  const beautyPrice = b => {
    const min = ctx.compareOffers(b.offers).min;
    return min !== null ? min : (b.fixedPrice || null);
  };
  for (const pick of [...picksRaw.men, ...picksRaw.gifts]) {
    for (const l of LANG_CODES) assert.ok(pick.why[l] && pick.why[l].trim(), `${pick.id}.why.${l}`);
    assert.ok(!/치료|완치|최저가 보장|실시간/.test(JSON.stringify(pick.why)), `${pick.id}: banned wording`);
    if (pick.band) {
      const item = weekly.beauty.find(b => b.id === pick.id);
      const price = pick.price || (item ? beautyPrice(item) : null);
      assert.equal(ctx.pickBandOf(price), pick.band, `${pick.id} band (${price})`);
    }
    if (pick.name) for (const l of LANG_CODES) assert.ok(pick.name[l] && pick.name[l].trim(), `${pick.id}.name.${l}`);
  }
  assert.equal(ctx.pickBandOf(18400), "g20");
  assert.equal(ctx.pickBandOf(32000), "g30");
  assert.equal(ctx.pickBandOf(9900), null);
  assert.equal(ctx.pickBandOf(null), null);
});

test("sanitizePicks drops schema breaks (band mismatch, missing language, bad ext price)", () => {
  const bad = plain(picksRaw);
  bad.gifts = bad.gifts.map(g => g.id === "ext_tamburins-hand" ? { ...g, band: "g20" } : g);
  assert.ok(!ctx.sanitizePicks(bad).gifts.some(g => g.id === "ext_tamburins-hand"), "band/price mismatch must be dropped");
  const noLang = plain(picksRaw);
  noLang.men = noLang.men.map(m => ({ ...m, why: { en: "x" } }));
  const kept = ctx.sanitizePicks(noLang);
  assert.ok(kept, "gifts still pass");
  assert.equal(kept.men.length, 0, "men picks without 7 languages must be dropped");
});

// ---------- 4. 품절 대체템 ----------
test("dupeOf suggests a different item with the same category and shared key ingredients", () => {
  const list = ctx.sanitizeWeekly(weekly, [...script.slice(script.indexOf("const ITEMS = "), script.indexOf("const ING_DB") > 0 ? script.indexOf("const ING_DB") : undefined).matchAll(/^\s{8}id: "([a-z0-9]+)"/gm)].map(m => m[1])).beauty;
  const sun = list.find(b => b.id === "cos_beautyofjoseon-rice-sunscreen");
  const dupe = ctx.dupeOf(sun, list);
  assert.ok(dupe, "no dupe for the rice sunscreen");
  assert.notEqual(dupe.id, sun.id);
  assert.equal(dupe.category, sun.category);
  const tirtirLike = list.find(b => b.id === "cos_dalba-first-spray-serum");
  assert.notEqual(ctx.dupeOf(tirtirLike, list).id, tirtirLike.id);
  assert.equal(ctx.dupeOf(sun, [sun]), null);
  assert.equal(ctx.dupeOf(null, list), null);
  assert.equal(ctx.dupeOf(sun, null), null);
  // 같은 카탈로그에서 모든 상품이 최소 1개 대체템을 갖는다 (카테고리 안에 최소 2종이 있으므로)
  for (const b of list) assert.ok(ctx.dupeOf(b, list), `${b.id} has no dupe`);
});

// ---------- 5. UI 문자열 · 화면 배선 ----------
test("UI_V7 provides every new label in 7 languages", () => {
  const s = script.indexOf("const UI_V7 = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V7", s);
  const UI_V7 = vm.runInNewContext(script.slice(s, e) + ";UI_V7");
  const keys = Object.keys(UI_V7.en);
  assert.ok(keys.length >= 30, `UI_V7 keys ${keys.length}`);
  for (const l of LANG_CODES) {
    assert.ok(UI_V7[l], `missing UI_V7.${l}`);
    for (const k of keys) {
      assert.equal(typeof UI_V7[l][k], "string", `${l}.${k}`);
      assert.ok(UI_V7[l][k].trim(), `${l}.${k} empty`);
    }
  }
  for (const l of LANG_CODES) {
    assert.match(UI_V7[l].shadePrice, /\{won\}/, `${l}.shadePrice placeholder`);
    assert.match(UI_V7[l].shadePrice, /\{date\}/, `${l}.shadePrice date`);
    assert.match(UI_V7[l].shadeListPrice, /\{won\}/, `${l}.shadeListPrice placeholder`);
  }
});

test("the shade finder, pick chips, tax-free badge and dupe button are wired into the page", () => {
  assert.match(html, /data-gtab="shade"/);
  assert.match(html, /id="guide-shade"/);
  assert.match(html, /id="shade-depths"/);
  assert.match(html, /id="shade-unders"/);
  assert.match(html, /id="shade-anchor"/);
  assert.match(html, /id="beauty-picks"/);
  assert.match(html, /id="pick-view"/);
  assert.match(html, /id="tax-line"/);
  assert.match(script, /loadShades\(\);/);
  assert.match(script, /loadPicks\(\);/);
  assert.match(script, /data-dupe=/);
  assert.match(script, /dupeOf\(item, WEEKLY\.data\.beauty\)/);
  assert.match(script, /15,000/); // 택스프리 안내는 실제 기준(1회 15,000원)을 쓴다
  assert.doesNotMatch(script, /undefined<\/span>/);
});

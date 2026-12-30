// v36: YesStyle(Awin 63156 · 퍼블리셔 3194415) 제휴 딥링크 가드·7개 언어 고지·모달 버튼 검증
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { script, pureBlock } from "./_app.js";

const data = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));

// index.html의 ITEMS(약국 10종) id — weekly-hot.test.js와 같은 방식
const ITEM_IDS = [...script.slice(script.indexOf("const ITEMS = "), script.indexOf("const ING_DB") > 0 ? script.indexOf("const ING_DB") : undefined)
  .matchAll(/^\s{4}id: "([a-z0-9]+)"/gm)].map(m => m[1]);

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock +
  "\n;Object.assign(globalThis, { sanitizeWeekly, yesstyleUrlOf, sanitizeYesstyleUrl });", ctx);

// 8종 파일럿: 2026-12-30 Awin cread.php 302 실측 통과분(메디힐 패드 품절 제외).
// 아누아 어성초 77 토너는 국내 리뉴얼과 YesStyle 성분표 차이 우려(Dot seq 868)로 보류 → 제외.
// BOJ는 1107744417이 공개 페이지에서 pid.1137908658(2026 Version 50ml)로 canonical화되어 그 주소를 쓴다.
const PILOT = {
  "cos_torriden-divein-serum": "1115692618",
  "cos_dalba-first-spray-serum": "1135248571",
  "cos_beautyofjoseon-rice-sunscreen": "1137908658",
  "cos_roundlab-birch-sunscreen": "1122974582",
  "cos_skin1004-centella-ampoule": "1121970671",
  "cos_drg-redblemish-cream": "1066131832",
  "cos_beplain-mungbean-cleanser": "1085536819",
  "cos_numbuzin-no5-glutathione": "1124137872",
};

test("YesStyle pilot: exactly 8 cosmetic items (Anua held), each https://www.awin1.com/cread.php with mid 63156 & affid 3194415", () => {
  const withYs = data.beauty.filter(b => b.yesstyleUrl);
  assert.deepEqual(withYs.map(b => b.id), Object.keys(PILOT));
  for (const b of withYs) {
    assert.equal(b.legalType, "cosmetic", b.id);
    assert.match(b.yesstyleUrl, /^https:\/\/www\.awin1\.com\/cread\.php\?awinmid=63156&awinaffid=3194415&ued=/, b.id);
    const dest = decodeURIComponent(b.yesstyleUrl.split("&ued=")[1]);
    assert.match(dest, /^https:\/\/www\.yesstyle\.com\/[A-Za-z0-9._~/-]+\/info\.html\/pid\.\d+$/, b.id);
    assert.ok(dest.endsWith(`/pid.${PILOT[b.id]}`), `${b.id}: ${dest}`);
    assert.equal(ctx.yesstyleUrlOf(b), b.yesstyleUrl, b.id);
  }
  assert.equal(new Set(Object.values(PILOT)).size, 8, "8 distinct YesStyle pids");
  // 아누아 1종은 yesstyleUrl·yesstyleNote 모두 제거(보류)
  const anua = data.beauty.find(b => b.id === "cos_anua-heartleaf-77-toner");
  assert.ok(anua, "Anua item itself stays in the catalog");
  assert.equal(anua.yesstyleUrl, undefined);
  assert.equal(anua.yesstyleNote, undefined);
});

test("YesStyle note: 7 languages on all 8 items, with size/version cautions", () => {
  const withYs = data.beauty.filter(b => b.yesstyleUrl);
  assert.equal(withYs.length, 8);
  for (const b of withYs) {
    assert.ok(b.yesstyleNote && typeof b.yesstyleNote === "object", `${b.id}.yesstyleNote`);
    for (const l of LANG_CODES) assert.ok(typeof b.yesstyleNote[l] === "string" && b.yesstyleNote[l].trim(), `${b.id}.yesstyleNote.${l}`);
  }
  const note = id => data.beauty.find(b => b.id === id).yesstyleNote;
  assert.match(note("cos_beautyofjoseon-rice-sunscreen").ko, /2026 Version/);
  assert.match(note("cos_beautyofjoseon-rice-sunscreen").en, /2026 Version/);
  assert.match(note("cos_skin1004-centella-ampoule").ko, /55ml/);
  assert.match(note("cos_beplain-mungbean-cleanser").ko, /80ml/);
  assert.match(note("cos_numbuzin-no5-glutathione").en, /2025 Version 30ml/);
});

test("yesstyleUrlOf guard: OTC(drug)·quasi-drug·unknown legalType are blocked even with a valid URL", () => {
  const valid = data.beauty.find(b => b.id === "cos_torriden-divein-serum").yesstyleUrl;
  assert.equal(ctx.yesstyleUrlOf({ legalType: "drug", yesstyleUrl: valid }), null);
  assert.equal(ctx.yesstyleUrlOf({ legalType: "quasi-drug", yesstyleUrl: valid }), null);
  assert.equal(ctx.yesstyleUrlOf({ yesstyleUrl: valid }), null);
  assert.equal(ctx.yesstyleUrlOf(null), null);
  assert.equal(ctx.yesstyleUrlOf({ legalType: "cosmetic", yesstyleUrl: valid }), valid);
  // 약국 ITEMS(js/02-items.js)에는 YesStyle 링크가 전혀 없다
  const itemsSrc = fs.readFileSync(new URL("../js/02-items.js", import.meta.url), "utf8");
  assert.ok(!/yesstyle|awin1\.com/i.test(itemsSrc), "pharmacy ITEMS must not carry YesStyle links");
  assert.ok(ITEM_IDS.length === 10 && ITEM_IDS.every(id => !PILOT[id] && !data.beauty.some(b => b.id === id)));
});

test("sanitizeYesstyleUrl: rejects wrong merchant, http, other hosts, extra params and unencoded junk", () => {
  const ok = "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=" +
    encodeURIComponent("https://www.yesstyle.com/en/torriden-dive-in-serum/info.html/pid.1115692618");
  assert.equal(ctx.sanitizeYesstyleUrl(ok), ok);
  const bad = [
    ok.replace("awinmid=63156", "awinmid=99999"),
    ok.replace("awinaffid=3194415", "awinaffid=111111"),
    ok.replace("https://www.awin1.com/", "http://www.awin1.com/"),
    ok.replace("www.awin1.com", "evil.example.com"),
    ok + "&extra=1",
    "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=" + encodeURIComponent("http://www.yesstyle.com/en/x/info.html/pid.1"),
    "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=" + encodeURIComponent("https://evil.example.com/en/x/info.html/pid.1"),
    "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=" + encodeURIComponent("javascript:alert(1)"),
    "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=" + encodeURIComponent("https://www.yesstyle.com/en/x/info.html"),
    "https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=%E0%A4%A",
    null, undefined, 123, "",
  ];
  for (const u of bad) assert.equal(ctx.sanitizeYesstyleUrl(u), null, String(u));
});

test("sanitizeWeekly keeps yesstyleUrl/yesstyleNote for the 8 cosmetics and drops them for non-cosmetic legalType", () => {
  const w = ctx.sanitizeWeekly(data, ITEM_IDS);
  const ys = w.beauty.filter(b => b.yesstyleUrl);
  assert.equal(ys.length, 8);
  for (const b of ys) {
    assert.equal(b.yesstyleUrl, data.beauty.find(x => x.id === b.id).yesstyleUrl);
    assert.ok(b.yesstyleNote && b.yesstyleNote.ko, b.id);
    assert.equal(b.affiliateUrl === undefined ? null : b.affiliateUrl,
      data.beauty.find(x => x.id === b.id).affiliateUrl === undefined ? null : data.beauty.find(x => x.id === b.id).affiliateUrl, b.id);
  }
  const base = data.beauty.find(b => b.id === "cos_torriden-divein-serum");
  // 준의약품으로 바뀌면 화장품 탭에는 남아도 YesStyle 링크·안내는 걸러진다
  const q = ctx.sanitizeWeekly({ ...data, beauty: [{ ...base, legalType: "quasi-drug" }] }, ITEM_IDS).beauty[0];
  assert.equal(q.yesstyleUrl, null);
  assert.equal(q.yesstyleNote, null);
  // drug는 sanitizeBeauty에서 항목 자체가 버려진다
  const d = ctx.sanitizeWeekly({ ...data, beauty: [{ ...base, legalType: "drug" }] }, ITEM_IDS);
  assert.equal(d.beauty.length, 0);
  // 남의 상품에 넣은 잘못된 링크는 버려진다
  const bad = ctx.sanitizeWeekly({ ...data, beauty: [{ ...base, yesstyleUrl: "https://evil.example.com/x" }] }, ITEM_IDS).beauty[0];
  assert.equal(bad.yesstyleUrl, null);
});

test("UI_V2 carries yesstyleBtn/yesstyleDisc in 7 languages, separate from Coupang wording", () => {
  const a = script.indexOf("const UI_V2 = ");
  const b = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V2", a);
  const UI_V2 = vm.runInNewContext(script.slice(a, b) + ";UI_V2");
  for (const l of LANG_CODES) {
    assert.ok(UI_V2[l].yesstyleBtn && UI_V2[l].yesstyleBtn.trim(), `${l}.yesstyleBtn`);
    assert.ok(UI_V2[l].yesstyleDisc && UI_V2[l].yesstyleDisc.trim(), `${l}.yesstyleDisc`);
    assert.match(UI_V2[l].yesstyleBtn, /YesStyle/, `${l}.yesstyleBtn`);
    assert.match(UI_V2[l].yesstyleDisc, /YesStyle/, `${l}.yesstyleDisc`);
    assert.ok(!/Coupang|쿠팡|クーパン/i.test(UI_V2[l].yesstyleBtn + " " + UI_V2[l].yesstyleDisc), `${l}: coupon wording mixed in`);
  }
  assert.match(UI_V2.ko.yesstyleDisc, /수수료/);
  assert.match(UI_V2.en.yesstyleDisc, /commission/i);
  // v36.1: YesStyle 배송 정책(hsi.732)에 맞춰 "전 세계 배송" 대신 "배송 가능 지역 확인" 문구
  const SHIP_CHECK = {
    en: /Check shipping to your country/i,
    ja: /配送可能地域を確認/,
    "zh-CN": /查看可配送地区/,
    "zh-TW": /查看可配送地區/,
    vi: /Kiểm tra quốc gia được giao hàng/,
    th: /ตรวจสอบประเทศที่จัดส่งได้/,
    ko: /배송 가능 지역 확인/,
  };
  const OLD_WORLDWIDE = /Ships worldwide|전 세계 배송|世界中|全球配送|toàn cầu|ทั่วโลก/i;
  for (const l of LANG_CODES) {
    assert.match(UI_V2[l].yesstyleBtn, SHIP_CHECK[l], `${l}.yesstyleBtn shipping wording`);
    assert.doesNotMatch(UI_V2[l].yesstyleBtn, OLD_WORLDWIDE, `${l}.yesstyleBtn still promises worldwide shipping`);
  }
  // 기존 쿠팡 파트너스 문구·버튼은 그대로 남는다
  assert.equal(UI_V2.ko.coupangDisc, "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.");
  assert.match(UI_V2.ko.coupangBtn, /쿠팡에서 보기/);
});

test("beauty modal: YesStyle box is a separate sponsored button wired to the existing [data-aff] click handler", () => {
  const body = script.slice(script.indexOf("function renderBeautyActions"), script.indexOf("// ---- 최소 지표"));
  assert.match(body, /const ys = yesstyleUrlOf\(item\);/);
  const pushCount = (body.match(/if \(ys\) price\.push\(yesstyleBoxHtml\(item, ys, d\)\);/g) || []).length;
  assert.equal(pushCount, 2, "offers 없음·있음 두 분기 모두에서 YesStyle 링크 표시");
  const expand = body.indexOf("if (open) {");
  assert.ok(body.indexOf("if (ys) price.push(yesstyleBoxHtml(item, ys, d));") < expand, "펼치기 전에 YesStyle 버튼을 붙인다");
  assert.match(body, /function yesstyleBoxHtml\(item, ys, d\)/);
  const box = body.slice(body.indexOf("function yesstyleBoxHtml"), body.indexOf("// ---- 최소 지표", body.indexOf("function yesstyleBoxHtml")));
  assert.match(box, /rel="sponsored noopener noreferrer"/);
  assert.match(box, /target="_blank"/);
  assert.match(box, /data-aff="yesstyle:\$\{esc\(item\.id\)\}"/);
  assert.match(box, /d\.yesstyleBtn/);
  assert.match(box, /d\.yesstyleDisc/);
  assert.ok(!/coupang/i.test(box), "YesStyle 박스 안에 쿠팡 문구가 섞이지 않는다");
  // 기존 [data-aff] 클릭 핸들러(3곳) 그대로 — 새 analyticsSend 호출을 만들지 않는다
  assert.equal((script.match(/analyticsSend\("outbound_click"\)/g) || []).length, 3);
});

test("yesstyleBoxHtml renders the Awin link, 7-language disclosure and localized option note", () => {
  const s = script.indexOf("function yesstyleBoxHtml(");
  const e = script.indexOf("\nfunction ", s + 10);
  const fnSrc = script.slice(s, e);
  const esc = v => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const item = data.beauty.find(b => b.id === "cos_beautyofjoseon-rice-sunscreen");
  const run = (lang) => vm.runInNewContext(fnSrc + `\n; yesstyleBoxHtml(item, item.yesstyleUrl, d)`, {
    item, state: { lang }, esc,
    d: { yesstyleBtn: "BTN", yesstyleDisc: "DISC" },
  });
  const en = run("en");
  assert.ok(en.includes(`href="${esc(item.yesstyleUrl)}"`));
  assert.ok(en.includes(`data-aff="yesstyle:${esc(item.id)}"`));
  assert.ok(en.includes("BTN") && en.includes("DISC"));
  // v36.1: 대가성 고지는 구매 버튼보다 앞(위)에 렌더된다 — 버튼을 누르기 전에 먼저 읽힌다
  for (const lang of LANG_CODES) {
    const html = run(lang);
    const discAt = html.indexOf("aff-label");
    const btnAt = html.indexOf("<a ");
    assert.ok(discAt > -1 && btnAt > -1, `${lang}: disclosure and button both rendered`);
    assert.ok(discAt < btnAt, `${lang}: disclosure must come before the buy button`);
  }
  assert.ok(en.includes("2026 Version 50ml"), "영문 옵션 안내");
  const ko = run("ko");
  assert.ok(ko.includes("2026 Version"), "한국어 옵션 안내");
  assert.ok(ko.includes("aff-box") && ko.includes("aff-label"));
  // 노트가 없는 상품은 노트 줄을 그리지 않는다
  const noNote = vm.runInNewContext(fnSrc + `\n; yesstyleBoxHtml(item, item.yesstyleUrl, d)`, {
    item: { ...item, yesstyleNote: null }, state: { lang: "en" }, esc,
    d: { yesstyleBtn: "BTN", yesstyleDisc: "DISC" },
  });
  assert.ok(!noNote.includes("🌐"));
});

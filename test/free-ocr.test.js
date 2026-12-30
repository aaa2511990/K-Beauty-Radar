// v21 — 키가 없을 때 무료 OCR(Tesseract.js) 폴백 · 사진 없는 상품 플레이스홀더
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { html, script, pureBlock } from "./_app.js";
import { makeHandler } from "../api/scan.js";

const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { matchProductsFromText, ocrNorm, brandInitial, pastelIndex, PASTEL_COUNT, categoryIcon });", ctx);
const items = [{ id: "rejuvenex", krName: "리쥬비넥스 크림 (PDRN)", title: { en: "Rejuvenex PDRN Cream" } }];
const match = (text) => ctx.matchProductsFromText(text, weekly.beauty, items).map(m => m.id);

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
function mockRes() {
  return { statusCode: 0, body: null, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; }, end(b) { this.body = b; } };
}

// ---------- 서버: 키가 없으면 AI를 부르지 않는다 ----------
test("키가 없으면 /api/scan은 Anthropic을 부르지 않고 503 no_key", async () => {
  let called = false;
  const handler = makeHandler(() => { called = true; return {}; }, () => true, () => false);
  const res = mockRes();
  await handler({ method: "POST", body: { image: "data:image/jpeg;base64,AAAA", lang: "en" } }, res);
  assert.equal(res.statusCode, 503);
  assert.equal(JSON.parse(res.body).error, "no_key");
  assert.equal(called, false);
});

// ---------- 화면: 모드 판단 · 폴백 ----------
test("키 유무에 따라 AI 스캔 ↔ 무료 OCR, AI가 no_key·503·upstream이면 무료 OCR로 다시 읽는다", () => {
  assert.match(fnBody("renderQuota"), /cfg\.scanAi === false \? "free" : "ai"/);
  // v33: 1단계는 키가 있어도 사진은 기기 OCR(photoScanRoute). AI 경로 코드는 나중을 위해 남겨 둔다
  assert.match(fnBody("scanLabel"), /if \(photoScanRoute\(scanMode, SCAN_PHOTO_AI\) !== "ai"\) return freeOcrScan\(file\)/);
  assert.match(fnBody("scanLabel"), /shouldUseFreeOcr\(resp\.status, resp\.data\)/);
  const should = fnBody("shouldUseFreeOcr");
  assert.match(should, /code === "no_key"/);
  assert.match(should, /status === 503/);
  // 무료 OCR은 하루 3회 차감이 없다
  assert.doesNotMatch(fnBody("freeOcrScan"), /useScan\(\)/);
});

test("Tesseract.js는 필요할 때만 버전 고정 CDN에서 불러오고 kor+eng로 읽는다", () => {
  assert.match(script, /const TESSERACT_URL = "https:\/\/cdn\.jsdelivr\.net\/npm\/tesseract\.js@\d+\.\d+\.\d+\/dist\/tesseract\.min\.js"/);
  assert.doesNotMatch(html, /tesseract/i, "index.html에 미리 넣지 않는다(첫 화면 속도)");
  assert.match(fnBody("ocrText"), /createWorker\(\["kor", "eng"\]\)/);
  assert.match(fnBody("ocrText"), /worker\.terminate\(\)/);
  const scan = fnBody("freeOcrScan");
  assert.match(scan, /matchProductsFromText\(/);
  assert.match(scan, /postJson\("\/api\/analyze"/, "성분은 서버 사전으로(AI 호출 없음)");
  assert.match(scan, /box\.value = clean/, "읽은 글자를 직접 입력 칸에 넣어 고칠 수 있게");
  assert.match(scan, /d\.ocrLoadFail/);
  assert.match(scan, /d\.ocrFail/);
});

// ---------- 순수 함수: OCR 글자 → 상품 후보 ----------
test("OCR 글자에서 133종·약국템 후보를 찾는다(오탈자·띄어쓰기·영문 포함)", () => {
  assert.equal(match("토리든 다이브인 저분자 히알루론산 세럼 50ml")[0], "cos_torriden-divein-serum");
  assert.equal(match("TORRIDEN DIVE-IN serum 50ml")[0], "cos_torriden-divein-serum");
  assert.equal(match("아누아어성초77수딩토너 250ml")[0], "cos_anua-heartleaf-77-toner");
  assert.equal(match("리쥬비넥스 크림 PDRN 0.08%")[0], "rejuvenex");
  assert.ok(match("조선미녀 맑은쌀 선크림 SPF50+").includes("cos_beautyofjoseon-rice-sunscreen"));
});

test("성분표만 있는 사진·잡음은 상품으로 우기지 않는다", () => {
  assert.equal(match("[전성분] 정제수, 글리세린, 나이아신아마이드, 히알루론산, 판테놀").length, 0);
  assert.equal(match("").length, 0);
  assert.equal(match("a").length, 0);
  assert.ok(ctx.matchProductsFromText("토리든 다이브인 세럼", weekly.beauty, items, 1).length <= 1, "최대 개수");
  assert.equal(ctx.ocrNorm(" Dive-IN 세럼! "), "dive-in세럼".replace("-", ""));
});

// ---------- 사진 없는 상품 플레이스홀더 ----------
test("플레이스홀더: 브랜드 이니셜 + 브랜드마다 같은 파스텔 + 카테고리 아이콘", () => {
  assert.equal(ctx.brandInitial({ brand: "Torriden" }), "T");
  assert.equal(ctx.brandInitial({ brand: "d'Alba" }), "D");
  assert.equal(ctx.brandInitial({ krName: "리쥬비넥스 크림" }), "리");
  assert.equal(ctx.brandInitial({}), "K");
  for (const b of weekly.beauty) {
    const i = ctx.pastelIndex(b.brand);
    assert.ok(Number.isInteger(i) && i >= 0 && i < ctx.PASTEL_COUNT, b.id);
  }
  assert.equal(ctx.pastelIndex("Anua"), ctx.pastelIndex("Anua"), "같은 브랜드는 같은 색");
  const thumb = fnBody("productThumbHtml");
  assert.match(thumb, /pastelIndex\(/);
  assert.match(fnBody("placeholderInner"), /class="ph-ini"[\s\S]*class="ph-ic"/);
  for (let i = 0; i < 6; i++) assert.match(html, new RegExp(`\\.b-thumb\\.ph\\.ph-${i} \\{ background: linear-gradient\\(`), `ph-${i}`);
});

test("v21 문구는 7개 국어 모두 같은 키", () => {
  const s = script.indexOf("const UI_V21 = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V21", s);
  const V = vm.runInNewContext(`(${script.slice(script.indexOf("{", s), script.lastIndexOf("};", e) + 1)})`);
  const keys = Object.keys(V.en).sort();
  for (const l of LANG_CODES) {
    assert.deepEqual(Object.keys(V[l]).sort(), keys, l);
    for (const k of keys) assert.ok(String(V[l][k]).trim(), `${l}.${k}`);
  }
});

test("edge HTML quota failures never reach the renderer or cause retries", async () => {
  for (const status of [429, 500, 503]) {
    let calls = 0;
    const sandbox = { AbortController, setTimeout, clearTimeout, fetch: async () => {
      calls++;
      return new Response("<h1>edge error</h1>", {status, headers:{"content-type":"text/html"}});
    }};
    vm.runInNewContext("async " + fnBody("postJson") + "\n" + fnBody("shouldUseFreeOcr"), sandbox);
    const result = await sandbox.postJson("/api/scan", {}, 1000);
    assert.equal(result.status, status);
    assert.equal(result.data.error, "unavailable");
    assert.equal(sandbox.shouldUseFreeOcr(status, result.data), true);
    assert.equal(calls, 1);
  }
});

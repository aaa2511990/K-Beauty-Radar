// v33 — 0원 스캔 1단계: 바코드 → 무료 OCR → 후보 최대 3개 → /api/analyze → 대체품(dupeOf), 실패 시 이름으로 고르기·직접 입력
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, pureBlock } from "./_app.js";

const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { scanCandidates, confirmedDupe, strictDupeOf, photoScanRoute, SCAN_PHOTO_AI, searchByName, matchProductsFromText, dupeOf, dupeForms });", ctx);
const beauty = weekly.beauty;

test("1단계: 사진은 설정 확인 전·중·AI 모드에서도 항상 기기 OCR(서버로 사진 안 보냄)", () => {
  assert.equal(ctx.SCAN_PHOTO_AI, false);
  for (const mode of [null, "checking", "ai", "free", undefined]) {
    assert.equal(ctx.photoScanRoute(mode, ctx.SCAN_PHOTO_AI), "device", String(mode));
  }
  assert.equal(ctx.photoScanRoute("ai", true), "ai");      // 나중에 켤 때만
  assert.equal(ctx.photoScanRoute("checking", true), "device");
  // scanLabel은 /api/scan 호출보다 먼저 경로를 판단해 기기 OCR로 빠진다
  const sl = script.slice(script.indexOf("async function scanLabel("));
  const body = sl.slice(0, sl.indexOf("\n}\n"));
  const route = body.indexOf("photoScanRoute(scanMode, SCAN_PHOTO_AI)");
  assert.ok(route > 0 && route < body.indexOf('"/api/scan"'));
  assert.ok(body.slice(0, route).indexOf("postJson") === -1);
  // 기기 OCR 경로는 글자만 /api/analyze로 보낸다
  const free = script.slice(script.indexOf("async function freeOcrScan("));
  assert.match(free, /postJson\("\/api\/analyze", \{ text: clean, lang/);
  const freeBody = free.slice(0, free.indexOf("\n}\n"));
  assert.doesNotMatch(freeBody, /\/api\/scan/);
  assert.deepEqual(freeBody.match(/postJson\("[^"]+"/g), ['postJson("/api/analyze"']);
});

test("scanCandidates: 최대 3개, 대체품은 붙이지 않는다(확정 전)", () => {
  const matches = beauty.slice(0, 5).map((b, i) => ({ id: b.id, kind: "beauty", score: 10 - i }));
  const rows = ctx.scanCandidates(matches);
  assert.equal(rows.length, 3);
  for (const r of rows) assert.equal(r.dupeId, undefined);
  assert.equal(ctx.scanCandidates(null).length, 0);
});

test("confirmedDupe: 확정한 화장품만, 같은 카테고리·제형만, 다른 후보와 겹치지 않음, 없으면 null", () => {
  const shown = beauty.slice(0, 3).map(b => b.id);
  let hits = 0;
  for (const b of beauty) {
    const dupe = ctx.confirmedDupe(b.id, "beauty", beauty, shown);
    if (!dupe) continue;
    hits++;
    assert.notEqual(dupe.id, b.id);
    assert.equal(dupe.category, b.category);
    assert.ok(ctx.dupeForms(dupe).some(f => ctx.dupeForms(b).includes(f)), `${b.id} → ${dupe.id} 제형`);
    assert.ok(!shown.includes(dupe.id) || dupe.id === b.id);
  }
  assert.ok(hits > 10, "대체품이 있는 품목이 어느 정도는 있어야 한다");
  assert.equal(ctx.confirmedDupe("rejuvenex", "item", beauty, []), null);
  // 같은 카테고리·제형 후보가 하나도 없으면 숨긴다
  const lone = { id: "x1", category: "zzz", title: { en: "Serum" } };
  assert.equal(ctx.strictDupeOf(lone, [lone, { id: "x2", category: "skincare", title: { en: "Serum" } }]), null);
});

test("화면: 대체품은 후보를 누른 뒤에만, 분석 실패는 '주의 없음'으로 보이지 않음, 이름 입력 라벨", () => {
  assert.match(script, /function wireOcrHits\(/);
  assert.doesNotMatch(script.slice(script.indexOf("function ocrMatchesHtml("), script.indexOf("function wireOcrHits(")), /ocr-dupe/);
  assert.match(script, /report \|\| \{ analyzeFailed: true \}/);
  assert.match(script, /if \(result\.analyzeFailed\)[\s\S]{0,300}scanAnalyzeFail[\s\S]{0,80}else if \(!warnings\.length\)/);
  assert.match(script, /id="scan-name-q" aria-label=/);
});

test("OCR 글자 → 후보 1등이 맞는 상품", () => {
  const torriden = beauty.find(b => /토리든/.test(b.krName || ""));
  assert.ok(torriden);
  const m = ctx.matchProductsFromText(`${torriden.krName}\n전성분: 정제수, 부틸렌글라이콜, 판테놀`, beauty, []);
  assert.equal(ctx.scanCandidates(m)[0].id, torriden.id);
});

test("searchByName: 한국어·영문·브랜드로 찾고, 빈 검색어는 빈 배열, 최대 6개", () => {
  const torriden = beauty.find(b => /토리든/.test(b.krName || ""));
  assert.ok(ctx.searchByName(beauty, "토리든", "en").some(b => b.id === torriden.id));
  assert.ok(ctx.searchByName(beauty, "TORRIDEN", "en").some(b => b.id === torriden.id));
  assert.equal(ctx.searchByName(beauty, "   ", "en").length, 0);
  assert.ok(ctx.searchByName(beauty, "a", "en").length <= 6);
});

test("화면: 스캔 탭 바코드 버튼, 실패·0건 폴백, 라벨에서 읽은 성분 표기", () => {
  assert.match(html, /id="btn-scan-bc"/);
  assert.match(html, /id="ui-scan-bc"/);
  assert.match(script, /getElementById\("btn-scan-bc"\)\.onclick[^\n]*openBarcode/);
  assert.match(script, /function scanFallbackHtml\(/);
  assert.match(script, /scan-name-q/);
  assert.match(script, /btn-scan-type/);
  // 무료 OCR 실패 두 곳 + AI 실패 한 곳 모두 폴백을 보여 준다
  assert.ok((script.match(/showScanFallback\(out\)/g) || []).length >= 3);
  assert.match(script, /scanReadHead/);
  assert.match(script, /scanCandidates\(matches/);
  assert.match(html, /\.scan-bc-btn\s*\{[^}]*min-height:\s*48px/);
});

test("UI_V33 문구는 7개 국어 모두 채워져 있고 '정품'·'성분 OK' 같은 단정 표현이 없다", () => {
  const block = script.slice(script.indexOf("const UI_V33"), script.indexOf("UI_V33[code]"));
  const UI_V33 = vm.runInNewContext("(" + block.slice(block.indexOf("{")).replace(/;\s*for[\s\S]*$/, "").trim().replace(/;$/, "") + ")");
  const keys = ["scanOcrNote", "scanBc", "scanDupe", "scanNoMatch", "scanNamePh", "scanTypeBtn", "scanReadHead", "scanAnalyzeFail", "scanNameLabel", "scanDupeAfter"];
  for (const code of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    for (const k of keys) assert.ok(typeof UI_V33[code][k] === "string" && UI_V33[code][k].trim(), `${code}.${k}`);
  }
  assert.equal(UI_V33.ko.scanReadHead, "라벨에서 읽은 성분 · 확인 필요");
  assert.doesNotMatch(JSON.stringify(UI_V33), /정품|성분 OK|ingredients OK/i);
});

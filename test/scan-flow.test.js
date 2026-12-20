// v33 — 0원 스캔 1단계: 바코드 → 무료 OCR → 후보 최대 3개 → /api/analyze → 대체품(dupeOf), 실패 시 이름으로 고르기·직접 입력
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, pureBlock } from "./_app.js";

const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { scanCandidates, searchByName, matchProductsFromText, dupeOf });", ctx);
const beauty = weekly.beauty;

test("scanCandidates: 최대 3개, 화장품 후보마다 대체품, 대체품은 후보와 겹치지 않는다", () => {
  const matches = beauty.slice(0, 5).map((b, i) => ({ id: b.id, kind: "beauty", score: 10 - i }));
  const rows = ctx.scanCandidates(matches, beauty);
  assert.equal(rows.length, 3);
  const ids = new Set(rows.map(r => r.id));
  for (const r of rows) {
    assert.ok(r.dupeId, `${r.id}에 대체품이 있어야 한다`);
    assert.ok(!ids.has(r.dupeId), "대체품이 다른 후보와 같으면 안 된다");
    assert.notEqual(r.dupeId, r.id);
    assert.ok(beauty.some(b => b.id === r.dupeId));
  }
});

test("scanCandidates: 약국템은 대체품을 붙이지 않고, 빈 입력은 빈 배열", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.scanCandidates([{ id: "rejuvenex", kind: "item", score: 10 }], beauty))), [{ id: "rejuvenex", kind: "item", dupeId: null }]);
  assert.equal(ctx.scanCandidates(null, beauty).length, 0);
  assert.equal(ctx.scanCandidates([], null).length, 0);
});

test("OCR 글자 → 후보 → 대체품까지 한 번에 이어진다", () => {
  const torriden = beauty.find(b => /토리든/.test(b.krName || ""));
  assert.ok(torriden);
  const m = ctx.matchProductsFromText(`${torriden.krName}\n전성분: 정제수, 부틸렌글라이콜, 판테놀`, beauty, []);
  const rows = ctx.scanCandidates(m, beauty);
  assert.equal(rows[0].id, torriden.id);
  assert.ok(rows[0].dupeId);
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
  const keys = ["scanBc", "scanDupe", "scanNoMatch", "scanNamePh", "scanTypeBtn", "scanReadHead"];
  for (const code of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    for (const k of keys) assert.ok(typeof UI_V33[code][k] === "string" && UI_V33[code][k].trim(), `${code}.${k}`);
  }
  assert.equal(UI_V33.ko.scanReadHead, "라벨에서 읽은 성분 · 확인 필요");
  assert.doesNotMatch(JSON.stringify(UI_V33), /정품|성분 OK|ingredients OK/i);
});

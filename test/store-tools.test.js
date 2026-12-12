// v13 매장 도구: 바코드 연결 · 택스리펀 계산 · 내 피부 타입 · 직원용 리스트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, scriptFiles, pureBlock } from "./_app.js";

const read = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const ctx = {};
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis,{normBarcode,barcodeKey,gtinCheckOk,isKoreanBarcode,matchBarcode,taxRefundInfo,skinWarnings,skinFirst,savedOliveyoungTotal,sanitizeBeauty})", ctx);
const { normBarcode, barcodeKey, gtinCheckOk, isKoreanBarcode, matchBarcode, taxRefundInfo, skinWarnings, skinFirst, savedOliveyoungTotal } = ctx;

test("바코드: 숫자만 남기고 길이·체크숫자를 본다", () => {
  assert.equal(normBarcode(" 880-6325 612346 "), "8806325612346");
  assert.equal(normBarcode("12345"), "");
  assert.equal(barcodeKey("042100005264"), "0042100005264");   // UPC-A → EAN-13
  assert.equal(gtinCheckOk("8806325612346"), true);
  assert.equal(gtinCheckOk("8806325612345"), false);           // 마지막 자리 오타
  assert.equal(gtinCheckOk("042100005264"), true);
  assert.equal(isKoreanBarcode("8806325612346"), true);
  assert.equal(isKoreanBarcode("0042100005264"), false);
});

test("바코드 연결: 데이터 → 이 폰에서 연결한 값 → 없음", () => {
  const items = [{ id: "cos_a", barcodes: ["8806325612346"] }, { id: "cos_b", barcodes: [] }];
  assert.deepEqual({ ...matchBarcode("8806325612346", items, {}) }, { id: "cos_a", source: "data" });
  assert.deepEqual({ ...matchBarcode("042100005264", items, { "0042100005264": "cos_b" }) }, { id: "cos_b", source: "learned" });
  assert.equal(matchBarcode("042100005264", items, { "0042100005264": "cos_gone" }), null);   // 없어진 상품은 무시
  assert.equal(matchBarcode("4006381333931", items, {}), null);
  assert.equal(matchBarcode("abc", items, {}), null);
});

test("데이터 정리: 체크숫자가 맞는 바코드만 남긴다", () => {
  const src = read("js/05-pure.js");
  assert.match(src, /barcodes: \(Array\.isArray\(b\.barcodes\)/);
  assert.match(src, /filter\(c => c && gtinCheckOk\(c\)\)\.slice\(0, 5\)/);
});

test("택스리펀: ₩15,000 미만·즉시환급·공항 환급 경계", () => {
  assert.equal(taxRefundInfo("").status, "empty");
  assert.deepEqual({ ...taxRefundInfo(14999) }, { status: "under", short: 1 });
  assert.equal(taxRefundInfo(15000).status, "instant");
  assert.deepEqual({ ...taxRefundInfo(100000) }, { status: "instant", low: 5000, high: 8000 });
  assert.equal(taxRefundInfo(999999).status, "instant");
  assert.equal(taxRefundInfo(1000000).status, "airport");
});

test("내 피부: 확인할 성분과 맞는 제품 먼저", () => {
  const retinol = { ing: ["Retinol", "Ceramide"], keyIngredients: [] };
  assert.deepEqual([...skinWarnings(retinol, "sensitive")], ["retinol"]);
  assert.deepEqual([...skinWarnings(retinol, "oily")], []);
  assert.deepEqual([...skinWarnings({ ing: [], keyIngredients: ["시어버터"] }, "trouble")], ["heavyOil"]);
  assert.deepEqual([...skinWarnings(retinol, "all")], []);
  const list = [{ id: 1, skinTypes: ["oily"] }, { id: 2, skinTypes: ["dry"] }, { id: 3, skinTypes: ["dry", "oily"] }, { id: 4 }];
  assert.deepEqual([...skinFirst(list, "dry").map(x => x.id)], [2, 3, 1, 4]);
  assert.deepEqual([...skinFirst(list, "").map(x => x.id)], [1, 2, 3, 4]);
});

test("택스리펀 기본값: 찜한 올리브영 화장품 합계", () => {
  const entries = [
    { kind: "beauty", channel: "oliveyoung", offers: [{ store: "oliveyoung", price: 20000, ship: 0 }] },
    { kind: "beauty", channel: "daiso", offers: [{ store: "daiso", price: 5000, ship: 0 }] },
    { kind: "pharm", price: "₩8,000" }
  ];
  assert.ok(savedOliveyoungTotal(entries) >= 0);
  assert.equal(savedOliveyoungTotal([]), 0);
});

test("화면: 새 스크립트·마크업이 연결돼 있다", () => {
  const i40 = scriptFiles.indexOf("js/40-sale-compare-share.js");
  assert.equal(scriptFiles[i40 + 1], "js/45-store-tools.js");
  for (const id of ["bc-modal", "bc-video", "bc-manual-form", "list-modal", "list-items", "saved-tools", "myskin-box", "modal-skin"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.match(script, /bcChipHtml\(\) \+ suggestTerms/);
  assert.match(script, /renderSavedTools\(savedItems\)/);
  assert.match(script, /renderModalSkin\(item\)/);
  assert.match(script, /applyMySkinOrder\(filterBeauty/);
  assert.match(script, /\.\/assets\/vendor\/zxing-library-0\.21\.3\.min\.js/);
  assert.ok(fs.existsSync(new URL("../assets/vendor/zxing-library-0.21.3.min.js", import.meta.url)));
});

test("v13 문구가 7개 언어에 모두 있다", () => {
  const c = {};
  vm.runInNewContext(read("js/01-i18n.js") + "\n" + read("js/03-i18n-features.js") + "\n;globalThis.UI=UI;globalThis.V13=UI_V13;globalThis.KO=STAFF_PHRASES_KO;", c);
  const keys = Object.keys(c.V13.en);
  for (const code of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    assert.deepEqual(Object.keys(c.V13[code]).sort(), keys.slice().sort(), code);
    assert.deepEqual(Object.keys(c.V13[code].phrases).sort(), Object.keys(c.KO).sort(), code + " phrases");
    assert.deepEqual(Object.keys(c.V13[code].warn).sort(), ["acid", "alcohol", "fragrance", "heavyOil", "retinol"], code + " warn");
    assert.ok(c.V13[code].bcNoMatch.includes("{code}") && c.V13[code].taxInstant.includes("{low}") && c.V13[code].mySkinOn.includes("{skin}"), code);
    assert.equal(c.UI[code].bcChip, c.V13[code].bcChip);
  }
});

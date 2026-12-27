import test from "node:test";
import assert from "node:assert/strict";
import { reviewPharmacy } from "../lib/pharmacy-review.js";
import { reviewPharmacyItems } from "../lib/pharmacy-review-items.js";

const field = { status: "PASS", source: "https://example.org", checkedAt: "2025-01-01", copy: "검수용" };
const row = { parentId: "cold", id: "sample", legalType: "drug", itemSeq: "001", goodsNo: "002" };

test("하위 품목을 분리하고 원문, 가격, 구매 링크는 후보에서 제외", () => {
  const rows = reviewPharmacy([{ ...row, fields: { name: { ...field, raw: "원문" }, price: field, affiliateUrl: field } }, { ...row, id: "sample2" }]);
  assert.deepEqual(rows[0].candidates, { name: field });
  assert.deepEqual(rows[0].ids, { itemSeq: "001", goodsNo: "002", permitNo: null, reportNo: null, standardCode: null });
  assert.ok(rows.every(r => !r.published));
});

test("신고번호를 허가번호 및 다른 식별자와 독립적으로 보존", () => {
  const [reported, permitted, both] = reviewPharmacy([
    { ...row, legalType: "cosmetic", reportNo: "003" },
    { ...row, id: "permitted", permitNo: "004" },
    { ...row, id: "both", permitNo: "004", reportNo: "003", standardCode: "005" }
  ]);
  assert.deepEqual(reported.ids, { itemSeq: "001", permitNo: null, reportNo: "003", standardCode: null, goodsNo: "002" });
  assert.equal(permitted.ids.reportNo, null);
  assert.deepEqual(both.ids, { itemSeq: "001", permitNo: "004", reportNo: "003", standardCode: "005", goodsNo: "002" });
  assert.ok([reported, permitted, both].every(item => item.published === false));
  for (const reportNo of [123, "", " "]) {
    assert.throws(() => reviewPharmacy([{ ...row, reportNo }]), /reportNo/);
  }
});
test("보류, 출처 누락, 잘못된 날짜, 중복 및 미분류 차단", () => {
  for (const patch of [{ status: "HOLD" }, { source: "" }, { checkedAt: "2025-02-30" }]) {
    assert.deepEqual(reviewPharmacy([{ ...row, fields: { name: { ...field, ...patch } } }])[0].candidates, {});
  }
  assert.throws(() => reviewPharmacy([row, row]));
  assert.throws(() => reviewPharmacy([{ ...row, legalType: "unknown" }]));
});

test("실제 11품목의 분류와 식별자를 보존하고 공개 후보를 차단", () => {
  const items = reviewPharmacyItems();
  assert.equal(new Set(items.map(item => item.id)).size, 11);
  assert.deepEqual(items.map(({ parentId, name, legalType, ids }) =>
    [parentId, name, legalType, ids.itemSeq, ids.permitNo, ids.reportNo, ids.goodsNo]), [
    ["easyderm", "이지덤 씬", "device", null, null, null, null],
    ["easyderm", "이지덤 뷰티", "quasi-drug", null, null, null, "A000000110505"],
    ["cold", "판콜에스내복액", "drug", "198900672", null, null, null],
    ["cold", "스트렙실", "drug", "200906877", null, null, null],
    ["eyedrop", "프렌즈아이드롭 순", "drug", "200600050", null, null, null],
    ["coolpatch", "로이히츠보코코인플라스타", "drug", null, null, null, null],
    ["coolpatch", "제일쿨파프", "drug", "198400250", null, null, null],
    ["madecassol", "마데카솔케어연고", "drug", "200903973", "251", null, null],
    ["madecassol", "마데카솔연고", "quasi-drug", "201107088", null, "3", null],
    ["madecassol", "일리윤 세라마이드 아토 집중크림", "cosmetic", null, null, null, "A000000217766"],
    ["oypatch", "넥스케어", "quasi-drug", "200902251", "7", null, "A000000105981"]
  ]);
  assert.deepEqual(items[0].clues, { itemSeq: "2021006486", permitNo: "제허 21-976" });
  assert.deepEqual(items[0].sourceUrls, ["https://www.daewoong.co.kr/ko/product/search/427"]);
  assert.equal(items[5].hiraCode, "202402581");
  for (const item of items) {
    assert.equal(item.ids.standardCode, null);
    assert.ok(item.sourceUrls.length && item.sourceUrls.every(url => new URL(url).protocol === "https:"));
    assert.ok(item.notes.trim());
    assert.equal(item.status, "HOLD");
    assert.equal(item.published, false);
    assert.deepEqual(item.candidates, {});
  }
  assert.throws(() => reviewPharmacy([{ ...row, parentId: "rejuvenex" }]));
});

test("품목 자체가 HOLD이면 PASS 필드도 공개 후보에서 제외", () => {
  const [item] = reviewPharmacy([{ ...row, status: "HOLD", fields: { name: field } }]);
  assert.deepEqual(item.candidates, {});
  assert.equal(item.published, false);
});

test("출처에서 ChatGPT 유입값만 제거하고 식별자와 앵커는 유지", () => {
  const source = "https://example.org/item?utm_source=chatgpt.com&id=001&utm_source=other#info";
  const [item] = reviewPharmacy([{ ...row, fields: { name: { ...field, source } } }]);
  assert.equal(item.candidates.name.source, "https://example.org/item?id=001&utm_source=other#info");
});

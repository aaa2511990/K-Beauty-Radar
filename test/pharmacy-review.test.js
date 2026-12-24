import test from "node:test";
import assert from "node:assert/strict";
import { reviewPharmacy } from "../lib/pharmacy-review.js";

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

test("6개 부모 아래 11개 검수 행을 한 번에 받아 모두 비공개로 유지", () => {
  const groups = ["easyderm", "easyderm", "cold", "cold", "eyedrop", "eyedrop",
    "coolpatch", "coolpatch", "madecassol", "madecassol", "oypatch"];
  const input = groups.map((parentId, i) => ({ parentId, id: parentId + "-" + i, legalType: "drug" }));
  const result = reviewPharmacy(input);
  assert.deepEqual(result.map(r => r.parentId), groups);
  assert.ok(result.every(r => r.published === false));
  assert.throws(() => reviewPharmacy([{ ...row, parentId: "rejuvenex" }]));
});

test("출처에서 ChatGPT 유입값만 제거하고 식별자와 앵커는 유지", () => {
  const source = "https://example.org/item?utm_source=chatgpt.com&id=001&utm_source=other#info";
  const [item] = reviewPharmacy([{ ...row, fields: { name: { ...field, source } } }]);
  assert.equal(item.candidates.name.source, "https://example.org/item?id=001&utm_source=other#info");
});

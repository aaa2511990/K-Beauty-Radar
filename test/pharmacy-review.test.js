import test from "node:test";
import assert from "node:assert/strict";
import { reviewPharmacy } from "../lib/pharmacy-review.js";

const field = { status: "PASS", source: "https://example.org", checkedAt: "2025-01-01", copy: "검수용" };
const row = { parentId: "cold", id: "sample", legalType: "drug", itemSeq: "001", goodsNo: "002" };

test("하위 품목을 분리하고 원문, 가격, 구매 링크는 후보에서 제외", () => {
  const rows = reviewPharmacy([{ ...row, fields: { name: { ...field, raw: "원문" }, price: field, affiliateUrl: field } }, { ...row, id: "sample2" }]);
  assert.deepEqual(rows[0].candidates, { name: field });
  assert.deepEqual(rows[0].ids, { itemSeq: "001", goodsNo: "002", permitNo: null, standardCode: null });
  assert.ok(rows.every(r => !r.published));
});
test("보류, 출처 누락, 잘못된 날짜, 중복 및 미분류 차단", () => {
  for (const patch of [{ status: "HOLD" }, { source: "" }, { checkedAt: "2025-02-30" }]) {
    assert.deepEqual(reviewPharmacy([{ ...row, fields: { name: { ...field, ...patch } } }])[0].candidates, {});
  }
  assert.throws(() => reviewPharmacy([row, row]));
  assert.throws(() => reviewPharmacy([{ ...row, legalType: "unknown" }]));
});

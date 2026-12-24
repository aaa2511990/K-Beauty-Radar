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

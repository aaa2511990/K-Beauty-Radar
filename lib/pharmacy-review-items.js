import { readFileSync } from "node:fs";
import { reviewPharmacy } from "./pharmacy-review.js";

const spec = JSON.parse(readFileSync(new URL("../docs/pr36-11items-spec.json", import.meta.url), "utf8"));
const legalTypes = new Map([["medical_device", "device"], ["quasi_drug", "quasi-drug"]]);

export function reviewPharmacyItems() {
  const rows = spec.items.map(item => ({
    id: `${item.parentId}-${item.no}`,
    parentId: item.parentId,
    legalType: legalTypes.get(item.legalType) ?? item.legalType,
    status: "HOLD",
    itemSeq: item.itemSeqVerified === false ? null : item.itemSeq,
    permitNo: item.permitNoVerified === false ? null : item.permitNo,
    reportNo: item.reportNo,
    standardCode: item.stdCode,
    goodsNo: item.goodsNo
  }));

  return reviewPharmacy(rows).map((row, index) => {
    const item = spec.items[index];
    return {
      ...row,
      name: item.name,
      status: rows[index].status,
      sourceUrls: [...item.sourceUrls],
      notes: item.notes,
      clues: {
        itemSeq: item.itemSeqVerified === false ? item.itemSeq : null,
        permitNo: item.permitNoVerified === false ? item.permitNo : null
      },
      hiraCode: item.hiraCode ?? null
    };
  });
}

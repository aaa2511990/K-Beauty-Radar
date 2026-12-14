// v26 — 화장품 상세 맨 위 요약 줄: 확인된 값만, 확인일은 그 판매처 행에서
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { pureBlock } from "./_app.js";

const src = fs.readFileSync(new URL("../js/60-modal-reviews.js", import.meta.url), "utf8");
const fn = src.slice(src.indexOf("function quickPriceOf"), src.indexOf("function renderBeautyQuick"));
const ctx = { navigator: { languages: ["en"] } };
vm.runInNewContext(pureBlock + "\n" + fn + "\n;Object.assign(globalThis, { quickPriceOf, sanitizeBeauty });", ctx);
const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));

test("quick price never invents a value and always carries the source date", () => {
  for (const b of weekly.beauty) {
    const item = { offers: [], ...b };
    const q = ctx.quickPriceOf(item);
    const hasAny = item.offers.some(o => Number.isInteger(o.productPrice)) || !!item.fixedPrice;
    if (!q) { assert.ok(!item.fixedPrice, b.id); continue; }
    assert.ok(Number.isInteger(q.won) && q.won > 0, b.id);
    assert.ok(hasAny, b.id);
    if (!q.fixed) assert.ok(item.offers.some(o => o.checkedAt === q.date), b.id);
  }
});

test("Olive Young store price comes first, then fixed price, else nothing", () => {
  const oy = { store: "oliveyoung", productPrice: 18000, shipping: 2500, freeOver: 20000, url: "https://www.oliveyoung.co.kr/x", checkedAt: "2026-12-14" };
  assert.equal(ctx.quickPriceOf({ offers: [oy] }).won, 18000);
  assert.equal(ctx.quickPriceOf({ offers: [oy] }).date, "2026-12-14");
  assert.equal(ctx.quickPriceOf({ offers: [], fixedPrice: 3000 }).fixed, true);
  assert.equal(ctx.quickPriceOf({ offers: [] }), null);
});

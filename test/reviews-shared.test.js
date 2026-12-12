// v18 — 모두가 보는 한줄 리뷰: 입력 검사 · 서버 행 화이트리스트 · 합계 · 병합 · 스키마
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { script, pureBlock } from "./_app.js";

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { reviewInputCheck, sanitizeReviewRows, reviewStatsMap, mergeReviewLists, REVIEW_LANGS });", ctx);
const sql = fs.readFileSync(new URL("../supabase/migration_v3_reviews.sql", import.meta.url), "utf8");
const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const UUID = "3f2a8c1e-1b2c-4d3e-8f90-123456789abc";

test("reviewInputCheck: stars 1-5, 2-120 chars, no links, whitespace squeezed", () => {
  assert.equal(ctx.reviewInputCheck(0, "good").ok, false);
  assert.equal(ctx.reviewInputCheck(6, "good").ok, false);
  assert.equal(ctx.reviewInputCheck(4, " a ").why, "short");
  assert.equal(ctx.reviewInputCheck(5, "buy at https://x.example").why, "link");
  assert.equal(ctx.reviewInputCheck(5, "visit www.shop").why, "link");
  const ok = ctx.reviewInputCheck("3", "  촉촉하고\n\n  순해요  ");
  assert.equal(ok.ok, true);
  assert.equal(ok.stars, 3);
  assert.equal(ok.body, "촉촉하고 순해요");
  assert.equal(ctx.reviewInputCheck(5, "가".repeat(300)).body.length, 120);
});

test("sanitizeReviewRows keeps only well-formed rows and known languages", () => {
  const good = { id: UUID, product_id: "cos_x", stars: 5, body: "great", lang: "ja", created_at: "2026-12-12T08:00:00Z", device_id: "leak" };
  const rows = ctx.sanitizeReviewRows([good, { ...good, id: "nope" }, { ...good, stars: 9 }, { ...good, product_id: "<b>" },
    { ...good, body: "x".repeat(200) }, { ...good, created_at: "yesterday" }, { ...good, lang: "xx" }, null]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].device_id, undefined, "device_id never reaches the screen");
  assert.equal(rows[1].lang, "");
  assert.deepEqual([...ctx.REVIEW_LANGS].sort(), [...LANG_CODES].sort());
});

test("reviewStatsMap and mergeReviewLists", () => {
  const m = ctx.reviewStatsMap([{ product_id: "cos_x", review_count: 3, avg_stars: "4.333" }, { product_id: "cos_y", review_count: 0, avg_stars: 5 }, { product_id: "BAD!", review_count: 2, avg_stars: 4 }]);
  assert.equal(JSON.stringify(m), JSON.stringify({ cos_x: { count: 3, avg: 4.3 } }));
  const shared = [{ id: UUID, stars: 5, body: "a", lang: "en", created_at: "2026-12-12T08:00:00Z" }];
  const local = [{ s: 2, t: "offline", at: "2026-12-12T09:00:00Z" }, { id: UUID, s: 5, t: "a", at: "2026-12-12T08:00:00Z" }];
  const out = ctx.mergeReviewLists(shared, local, [UUID]);
  assert.equal(out.length, 2, "my posted review is not shown twice");
  assert.equal(out[0].body, "offline");
  assert.equal(out[0].shared, false);
  assert.equal(out[1].mine, true);
});

test("schema: anon can only insert; feed hides device_id and flagged rows; rate limit + link ban", () => {
  assert.match(sql, /create table if not exists public\.reviews/);
  assert.match(sql, /revoke all on public\.reviews from anon, authenticated/);
  assert.match(sql, /grant insert \(id, product_id, stars, body, lang, device_id\) on public\.reviews to anon/);
  const feed = sql.slice(sql.indexOf("create or replace view public.review_feed"), sql.indexOf("create or replace view public.review_stats"));
  assert.doesNotMatch(feed, /device_id/);
  assert.match(feed, /< 3/);
  assert.match(sql, /errcode = 'PT429'/);
  assert.match(sql, /reviews_no_link/);
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) assert.ok(sql.includes(`'${l}'`), l);
  const re = /\^\[a-z0-9_-\]\{2,60\}\$/;
  assert.match(sql, re);
  for (const b of weekly.beauty) assert.match(b.id, /^[a-z0-9_-]{2,60}$/, b.id);
});

test("screen: reviews load from review_feed, post to reviews, fall back to this device, and are in 7 languages", () => {
  assert.match(script, /review_feed\?select=id,product_id,stars,body,lang,created_at&product_id=eq\./);
  assert.match(script, /supa\(cfg, "reviews", \{/);
  assert.match(script, /review_stats\?select=product_id,review_count,avg_stars/);
  assert.match(script, /rememberLocalReview\(item\.id, chk\.stars, chk\.body\);\n    return \{ ok: true, msg: d\.reviewSavedLocal \}/);
  assert.match(script, /loadReviewStats\(\);/);
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    const block = script.slice(script.indexOf("const UI_V18"));
    assert.ok(new RegExp(`"${l}": \\{ "reviewFlag"`).test(block), l);
  }
});

test("offerTrust: Olive Young is authorized; Naver/Coupang only with a checked brand store or Rocket seller", () => {
  const c = { navigator: { languages: ["en"] } };
  vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { offerTrust, sanitizeOffer });", c);
  assert.equal(c.offerTrust({ store: "oliveyoung" }), "official");
  assert.equal(c.offerTrust({ store: "naver" }), "check");
  assert.equal(c.offerTrust({ store: "naver", seller: "brand" }), "official");
  assert.equal(c.offerTrust({ store: "coupang", seller: "rocket" }), "official");
  assert.equal(c.offerTrust({ store: "coupang", seller: "open" }), "check");
  const base = { store: "coupang", productPrice: 1000, shipping: 0, url: "https://www.coupang.com/vp/products/1", checkedAt: "2026-12-12" };
  assert.equal(c.sanitizeOffer({ ...base, seller: "rocket" }).seller, "rocket");
  assert.equal(c.sanitizeOffer({ ...base, seller: "trust-me" }).seller, undefined, "unknown seller values are dropped");
  for (const b of weekly.beauty) for (const o of b.offers || []) {
    if (o.seller !== undefined) assert.ok(["brand", "rocket", "open"].includes(o.seller), `${b.id} ${o.store}.seller`);
  }
});

test("screen: trust badge in the price table, ✅ in the one-line summary, warning under a marketplace buy button (7 languages)", () => {
  assert.match(script, /function trustBadgeHtml\(o\)/);
  assert.match(script, /\$\{trustBadgeHtml\(r\)\}/);
  assert.match(script, /cmp\.rows\.some\(r => offerTrust\(r\) === "check"\)\) price\.push\(`<div class="trust-note">/);
  assert.match(script, /class="bo-ok"/);
  const block = script.slice(script.indexOf("const UI_V18_TRUST"));
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) assert.ok(new RegExp(`"${l}": \\{ "trustOfficial"`).test(block), l);
});

// v19 — 제품 사진: 허용 서버만 · 크기 줄이기 · 없거나 깨지면 카테고리 아이콘
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, pureBlock } from "./_app.js";

const ctx = { navigator: { languages: ["en"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { sanitizeImageUrl, imageAt, categoryIcon, sanitizeBeauty });", ctx);
const weekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));

test("sanitizeImageUrl keeps only https Olive Young / Daiso mall image URLs", () => {
  const ok = "https://image.oliveyoung.co.kr/cfimages/cf-goods/uploads/images/thumbnails/10/0000/0025/A00000025829806ko.jpg?l=ko";
  assert.equal(ctx.sanitizeImageUrl(ok), ok);
  const daiso = "https://cdn.daisomall.co.kr/file/resize/PD/20260402/thumb/300/zs4IuvvzXTUWWtsmvRi61044554_00_00zs4IuvvzXTUWWtsmvRi6.jpg";
  assert.equal(ctx.sanitizeImageUrl(daiso), daiso);
  assert.equal(ctx.sanitizeImageUrl("http://cdn.daisomall.co.kr/file/x.jpg"), null);
  assert.equal(ctx.sanitizeImageUrl("http://image.oliveyoung.co.kr/x.jpg"), null);
  assert.equal(ctx.sanitizeImageUrl("https://evil.example/x.jpg"), null);
  assert.equal(ctx.sanitizeImageUrl("https://image.oliveyoung.co.kr.evil.example/x.jpg"), null);
  assert.equal(ctx.sanitizeImageUrl('https://image.oliveyoung.co.kr/x.jpg" onerror="x'), null);
  assert.equal(ctx.sanitizeImageUrl(null), null);
});

test("imageAt asks the image server for a small copy", () => {
  assert.equal(ctx.imageAt("https://image.oliveyoung.co.kr/a.jpg?l=ko", 112), "https://image.oliveyoung.co.kr/a.jpg?l=ko&RS=112x0");
  assert.equal(ctx.imageAt("https://image.oliveyoung.co.kr/a.jpg?l=ko&RS=600x0", 112), "https://image.oliveyoung.co.kr/a.jpg?l=ko&RS=112x0");
  assert.equal(ctx.imageAt("https://image.oliveyoung.co.kr/a.jpg", 112), "https://image.oliveyoung.co.kr/a.jpg?RS=112x0");
  assert.equal(ctx.imageAt(null, 112), null);
});

test("category icons cover every category, pharmacy items get 💊", () => {
  for (const b of weekly.beauty) assert.notEqual(ctx.categoryIcon({ kind: "beauty", category: b.category }), "✨", b.category);
  assert.equal(ctx.categoryIcon({ kind: "pharm" }), "💊");
});

test("data: image is optional; when present it comes from that item's own official channel", () => {
  const withImg = weekly.beauty.filter(b => b.image !== undefined);
  assert.ok(withImg.length >= 1);
  for (const b of withImg) {
    assert.equal(ctx.sanitizeImageUrl(b.image), b.image, b.id);
    if (b.channel === "daiso") {
      assert.match(b.image, /^https:\/\/cdn\.daisomall\.co\.kr\//, `${b.id}: 다이소몰 공식 썸네일`);
    } else {
      assert.ok((b.offers || []).some(o => o.store === "oliveyoung"), `${b.id}: photo comes from its Olive Young page`);
    }
  }
});

test("screen: thumbnail in list rows and modal, broken photos fall back to the icon", () => {
  assert.match(script, /\$\{productThumbHtml\(item, 72\)\}/, "v20: 목록 카드 정사각 썸네일 72px");
  assert.match(script, /referrerpolicy="no-referrer"/);
  assert.match(script, /document\.addEventListener\("error", e => \{/);
  assert.match(script, /ic\.textContent = box\.dataset\.icon/, "v21: 깨진 사진도 이니셜 + 아이콘 플레이스홀더");
  assert.match(html, /id="modal-photo"/);
  const block = script.slice(script.indexOf("const UI_V19"));
  for (const l of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) assert.ok(block.includes(`"${l}": { "photoSrc"`), l);
});

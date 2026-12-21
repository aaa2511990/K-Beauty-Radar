// v33 아이폰 사파리·인앱: 입력칸 16px(자동 확대 방지) · 쇼핑 리스트 복사 폴백
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html } from "./_app.js";

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const fnSrc = (src, name) => {
  const i = src.indexOf(`async function ${name}(`);
  assert.ok(i >= 0, name);
  let depth = 0, j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") depth++;
    else if (src[k] === "}" && --depth === 0) return src.slice(i, k + 1);
  }
};

test("모바일에서 입력칸·select·textarea는 16px 이상", () => {
  const m = /@media \(max-width: 719px\), \(pointer: coarse\) \{([\s\S]*?)\n\}/.exec(html);
  assert.ok(m, "모바일 16px 규칙");
  assert.match(m[1], /input:not\(\[type="checkbox"\]\)/);
  assert.match(m[1], /select/);
  assert.match(m[1], /textarea \{ font-size: 16px !important; \}/);
});

test("listCopyFail 문구가 7개 국어에 있다", () => {
  const c = {};
  vm.runInNewContext(read("js/01-i18n.js") + "\n" + read("js/03-i18n-features.js") + "\n;globalThis.UI=UI;", c);
  for (const lang of ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]) {
    assert.ok(typeof c.UI[lang].listCopyFail === "string" && c.UI[lang].listCopyFail.length > 3, lang);
  }
});

function run({ share, clip, exec }) {
  const toasts = [], events = [];
  const ctx = {
    navigator: { share, clipboard: clip },
    location: { origin: "https://x.test" },
    document: {
      createElement: () => ({ style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove() {} }),
      body: { appendChild() {} },
      execCommand: exec,
    },
    state: { lang: "en" },
    t: () => ({ listCopied: "OK", listCopyFail: "FAIL" }),
    toast: (m) => toasts.push(m),
    savedList: () => [{ krName: "토리든" }],
    itemName: () => "Torriden",
    isKo: () => false,
    track: () => {}, analyticsSend: (n) => events.push(n),
  };
  vm.runInNewContext(fnSrc(read("js/40-sale-compare-share.js"), "copyText") + "\n" +
    fnSrc(read("js/45-store-tools.js"), "shareStaffList") + "\n" +
    "function markSavedListShared(){ analyticsSend('share_saved_list'); }\nglobalThis.go = shareStaffList;", ctx);
  return ctx.go().then(() => ({ toasts, events }));
}

test("공유 시트가 없고 Clipboard API가 막히면 execCommand로 복사", async () => {
  const r = await run({ clip: { writeText: async () => { throw new Error("denied"); } }, exec: () => true });
  assert.deepEqual(r.toasts, ["OK"]);
  assert.deepEqual(r.events, ["share_saved_list"]);
});

test("clipboard 객체가 없는 인앱 브라우저도 폴백", async () => {
  const r = await run({ clip: undefined, exec: () => true });
  assert.deepEqual(r.toasts, ["OK"]);
});

test("둘 다 실패하면 캡처 안내, 공유로 세지 않는다", async () => {
  const r = await run({ clip: undefined, exec: () => false });
  assert.deepEqual(r.toasts, ["FAIL"]);
  assert.deepEqual(r.events, []);
});

test("공유 창을 닫으면(AbortError) 아무것도 안 한다", async () => {
  const r = await run({ share: async () => { const e = new Error(); e.name = "AbortError"; throw e; }, clip: undefined, exec: () => true });
  assert.deepEqual(r.toasts, []);
  assert.deepEqual(r.events, []);
});

test("공유 시트가 실패하면(NotAllowedError) 복사로 넘어간다", async () => {
  const r = await run({ share: async () => { const e = new Error(); e.name = "NotAllowedError"; throw e; }, clip: { writeText: async () => {} }, exec: () => false });
  assert.deepEqual(r.toasts, ["OK"]);
  assert.deepEqual(r.events, ["share_saved_list"]);
});

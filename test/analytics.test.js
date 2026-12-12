// v25 — Vercel Web Analytics 스크립트 · ?ref=reddit 유입 · 찜 목록 공유/쇼핑 리스트 카운트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, scriptFiles } from "./_app.js";
import handler from "../api/event.js";

const analyticsCode = fs.readFileSync(new URL("../js/00-analytics.js", import.meta.url), "utf8");

function memStore() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
    keys: () => [...m.keys()]
  };
}

function runAnalytics(search, session, local) {
  const calls = [];
  const ctx = {
    location: { search, pathname: "/" },
    sessionStorage: session,
    localStorage: local,
    navigator: {},
    Blob: class { constructor(parts) { this.parts = parts; } },
    URLSearchParams,
    fetch: (url, init) => { calls.push({ url, init }); return Promise.resolve({ ok: true, status: 202 }); },
    console
  };
  ctx.window = {};
  vm.runInNewContext(analyticsCode, ctx);
  return { ctx, calls };
}

function resStub() {
  const out = { statusCode: 0, body: null, headers: {} };
  out.setHeader = (k, v) => { out.headers[k] = v; };
  out.end = s => { out.body = JSON.parse(s); };
  return out;
}

test("index.html: Vercel Analytics 스크립트를 defer로 넣고, js/00-analytics.js를 가장 먼저 로드한다", () => {
  assert.match(html, /<script defer src="\/_vercel\/insights\/script\.js"><\/script>/);
  assert.equal(scriptFiles[0], "js/00-analytics.js");
});

test("?ref=reddit·utm_source: 유입 출처를 남기고 referral_visit을 한 번만 보낸다", () => {
  const session = memStore();
  const local = memStore();
  const first = runAnalytics("?ref=reddit&x=1", session, local);
  assert.equal(session.getItem("kbr_ref"), "reddit");
  assert.equal(local.getItem("kbr_ref_first"), "reddit");
  const queued = (first.ctx.window.vaq || []).map(a => a[1]);
  assert.equal(queued.length, 1);
  assert.equal(queued[0].name, "referral_visit");
  assert.equal(queued[0].ref, "reddit");
  assert.equal(first.calls.length, 1);
  assert.equal(first.calls[0].url, "/api/event");
  assert.match(first.calls[0].init.body, /"name":"referral_visit"/);

  // 같은 방문에서 한 번 더 열어도 중복으로 세지 않는다
  const second = runAnalytics("?ref=reddit", session, local);
  assert.equal((second.ctx.window.vaq || []).length, 0);

  // utm_source도 같은 출처로 읽는다
  const third = runAnalytics("?utm_source=instagram", memStore(), memStore());
  assert.equal(third.ctx.window.vaq[0][1].ref, "instagram");
});

test("유입 출처가 없거나 이상하면 아무것도 보내지 않는다", () => {
  const plain = runAnalytics("", memStore(), memStore());
  assert.equal(plain.calls.length, 0);
  const bad = runAnalytics("?ref=reddit%20<script>&utm_source=", memStore(), memStore());
  assert.equal(bad.calls.length, 0);
});

test("버튼 이벤트: 쇼핑 리스트 만들기·찜 목록 공유에서 각각 센다(공유 취소는 세지 않는다)", () => {
  const i = script.indexOf("function openStaffList()");
  const body = script.slice(i, script.indexOf("\n}", i));
  assert.match(body, /analyticsSend\("create_shopping_list"/);

  const j = script.indexOf("async function shareStaffList()");
  const share = script.slice(j, script.indexOf("\nfunction markSavedListShared", j));
  assert.match(share, /AbortError"\) return;/);
  assert.doesNotMatch(share.split("AbortError")[0], /analyticsSend\("share_saved_list"/);
  const mark = script.slice(script.indexOf("function markSavedListShared"), script.indexOf("\n}", script.indexOf("function markSavedListShared")));
  assert.match(mark, /analyticsSend\("share_saved_list"/);
});

test("api/event: 허용한 이벤트만 202로 받고, 그 밖은 400 · GET 집계는 Supabase 미설정이면 안내를 준다", async () => {
  const ok = resStub();
  await handler({ method: "POST", headers: {}, body: { name: "referral_visit", ref: "Reddit", path: "/?ref=reddit" } }, ok);
  assert.equal(ok.statusCode, 202);
  assert.equal(ok.body.ok, true);
  assert.equal(ok.body.stored, false);   // 테스트 환경에는 Supabase 키가 없다

  const bad = resStub();
  await handler({ method: "POST", headers: {}, body: { name: "hack" } }, bad);
  assert.equal(bad.statusCode, 400);

  const get = resStub();
  await handler({ method: "GET", headers: {}, query: {} }, get);
  assert.equal(get.statusCode, 200);
  assert.equal(get.body.ok, false);
  assert.match(get.body.hint, /migration_v4_events\.sql/);
});

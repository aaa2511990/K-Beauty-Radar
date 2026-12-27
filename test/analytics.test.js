// v25 — Vercel Web Analytics 스크립트 · ?ref=reddit 유입 · 찜 목록 공유/쇼핑 리스트 카운트
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { html, script, scriptFiles } from "./_app.js";
import handler, { summaryAuthorized } from "../api/event.js";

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

  // v32: 키 없는 집계 요청은 401
  const get = resStub();
  await handler({ method: "GET", headers: {}, query: { summary: "1" } }, get);
  assert.equal(get.statusCode, 401);
  assert.equal(get.body.error, "unauthorized");
  assert.ok(!("rows" in get.body) && !("totals" in get.body));
});

test("v32 api/event 집계: 서버 키가 없으면 항상 거부, 맞는 Bearer만 통과", async () => {
  assert.equal(summaryAuthorized({ headers: {} }, ""), false);
  assert.equal(summaryAuthorized({ headers: { authorization: "Bearer x" } }, ""), false, "키 미설정 = 거부");
  assert.equal(summaryAuthorized({ headers: { authorization: "Bearer wrong" } }, "test-key"), false);
  assert.equal(summaryAuthorized({ headers: { authorization: "test-key" } }, "test-key"), false, "Bearer 형식만");
  assert.equal(summaryAuthorized({ headers: { authorization: "Bearer test-key" } }, "test-key"), true);
  const prev = process.env.EVENT_SUMMARY_KEY;
  process.env.EVENT_SUMMARY_KEY = "test-key";
  try {
    const bad = resStub();
    await handler({ method: "GET", headers: { authorization: "Bearer nope" }, query: { summary: "1" } }, bad);
    assert.equal(bad.statusCode, 401);
    const ok = resStub();
    await handler({ method: "GET", headers: { authorization: "Bearer test-key" }, query: { summary: "1" } }, ok);
    assert.equal(ok.statusCode, 200);   // Supabase 미설정이라 ok:false 안내
    assert.match(ok.body.hint, /migration_v4_events\.sql/);
  } finally {
    if (prev === undefined) delete process.env.EVENT_SUMMARY_KEY; else process.env.EVENT_SUMMARY_KEY = prev;
  }
});

test("v33 집계 뷰 잠금: anon 조회 회수 + 키 해시 확인 RPC로만 읽는다", () => {
  const sql = fs.readFileSync(new URL("../supabase/migration_v7_event_counts_lock.sql", import.meta.url), "utf8");
  assert.match(sql, /revoke all on public\.kbr_event_counts from anon, authenticated, public;/);
  assert.match(sql, /security definer/);
  assert.match(sql, /set search_path = public, kbr_private, pg_temp/);
  assert.match(sql, /raise exception 'unauthorized'/);
  assert.match(sql, /revoke all on kbr_private\.summary_key from public, anon, authenticated;/);
  assert.ok(!/grant select on public\.kbr_event_counts/i.test(sql));
  const api = fs.readFileSync(new URL("../api/event.js", import.meta.url), "utf8");
  assert.match(api, /rpc\/kbr_event_summary/);
  assert.ok(!/kbr_event_counts\?/.test(api), "뷰를 REST로 직접 읽지 않는다");
  assert.ok(!/SERVICE_ROLE/i.test(api), "service_role 키를 쓰지 않는다");
});

test("v32 llms.txt·FAQ: 가격 비교 보류 및 개별 확인일을 밝힌다", () => {
  const llms = fs.readFileSync(new URL("../llms.txt", import.meta.url), "utf8");
  assert.ok(!/each product shows store offers/i.test(llms));
  assert.ok(!/lowest total per product/i.test(llms + html));
  assert.match(llms, /Cross-store comparisons are paused/);
  for (const source of [html, llms]) assert.match(source, /Individual price checks have their own dates/);
  assert.match(html, /Cross-store comparisons are paused/);
});

test("v28 전환 3종: 약사 카드 열기·근처 매장·판매처/제휴 클릭을 보내고, 서버·DB 허용 목록이 같다", async () => {
  // 클라이언트 허용 목록
  for (const n of ["pharmacist_card_open", "nearby_store", "outbound_click"]) {
    assert.match(analyticsCode, new RegExp(`"${n}"`));
  }
  // 약사 카드는 약국 상품(beauty가 아닌 것)에서만
  const i = script.indexOf("function openCardModal(");
  const open = script.slice(i, script.indexOf("\n}", i));
  assert.match(open, /if \(item\.kind !== "beauty"\) analyticsSend\("pharmacist_card_open"\)/);
  // 근처 매장 버튼 2곳, 외부 링크(제휴·구매) 3곳
  assert.equal((script.match(/analyticsSend\("nearby_store"\)/g) || []).length, 2);
  assert.equal((script.match(/analyticsSend\("outbound_click"\)/g) || []).length, 3);
  // 서버가 받아 준다
  for (const name of ["pharmacist_card_open", "nearby_store", "outbound_click"]) {
    const r = resStub();
    await handler({ method: "POST", headers: {}, body: { name } }, r);
    assert.equal(r.statusCode, 202, name);
  }
  // DB check 제약도 같은 이름을 허용한다
  const sql = fs.readFileSync(new URL("../supabase/migration_v5_conversion_events.sql", import.meta.url), "utf8");
  for (const n of ["referral_visit", "share_saved_list", "create_shopping_list", "pharmacist_card_open", "nearby_store", "outbound_click"]) {
    assert.match(sql, new RegExp(`'${n}'`));
  }
});

test("v28 위치 거부: '내 위치'가 아니라 명동 칩 기준으로 표시한다", () => {
  const i = script.indexOf("function locate()");
  const body = script.slice(i, script.indexOf("\n}", i));
  const fb = body.slice(body.indexOf("const fallback"), body.indexOf("if (!navigator.geolocation)"));
  assert.match(fb, /centerKind = "hot"/);
  assert.match(fb, /hotId = HOT_PLACES\[0\]\.id/);
  assert.doesNotMatch(fb, /centerKind = "self"/);
  assert.doesNotMatch(fb, /d\.myLocation/);
});

test("chatgpt.com 유입은 chatgpt로 저장하고 모의 이벤트에 한 번만 기록한다", () => {
  for (const query of ["?utm_source=chatgpt.com", "?ref=ChatGPT.COM"]) {
    const session = memStore();
    const local = memStore();
    const { calls } = runAnalytics(query, session, local);
    assert.equal(session.getItem("kbr_ref"), "chatgpt");
    assert.equal(local.getItem("kbr_ref_first"), "chatgpt");
    assert.equal(calls.length, 1);
    assert.equal(JSON.parse(calls[0].init.body).ref, "chatgpt");
    assert.equal(runAnalytics(query, session, local).calls.length, 0);
  }
  assert.equal(runAnalytics("?utm_source=chatgpt.com.example", memStore(), memStore()).calls.length, 0);
});

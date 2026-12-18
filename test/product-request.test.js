// v29 — 비공개 제품 요청함: 검색 0건일 때만 보이는 1줄 요청 · 7개 국어 · 검증 · API · Supabase 마이그레이션
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { requestTextCheck, cleanRequestLang, hashClientIp, REQUEST_MAX } from "../lib/product-request.js";
import { html, script, scriptFiles, pureBlock } from "./_app.js";
import handler from "../api/request-product.js";

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock +
  "\n;Object.assign(globalThis, { productRequestCheck, filterPharmItems, requestBoxVisible, REQUEST_MAX, filterBeauty });", ctx);

const rawWeekly = JSON.parse(fs.readFileSync(new URL("../data/weekly-hot.json", import.meta.url), "utf8"));
const beauty = ctx.filterBeauty(rawWeekly.beauty, { channel: "all" });   // 데이터가 읽히는지만 확인(아래 개수 검사)
const migrationSql = fs.readFileSync(new URL("../supabase/migration_v6_product_requests.sql", import.meta.url), "utf8");
const requestCode = fs.readFileSync(new URL("../js/50-request-box.js", import.meta.url), "utf8");

/** js/03-i18n-features.js의 UI_V29 객체 덩어리를 그대로 실행해 꺼낸다 */
function extract(name) {
  const s = script.indexOf(`const ${name} = `);
  assert.ok(s >= 0, `${name} not found`);
  const open = script.indexOf("{", s);
  let depth = 0, str = null;
  for (let i = open; i < script.length; i++) {
    const c = script[i];
    if (str) { if (c === "\\") i++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; continue; }
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") { depth--; if (depth === 0) return vm.runInNewContext(`(${script.slice(open, i + 1)})`); }
  }
  throw new Error("unbalanced " + name);
}

function resStub() {
  const out = { statusCode: 0, body: null, headers: {} };
  out.setHeader = (k, v) => { out.headers[k] = v; };
  out.end = s => { out.body = JSON.parse(s); };
  return out;
}

const ENV_KEYS = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "PRODUCT_REQUEST_IP_SALT"];
function withEnv(vars, fn) {
  const saved = {};
  for (const k of ENV_KEYS) { saved[k] = process.env[k]; delete process.env[k]; }
  Object.assign(process.env, vars);
  const log = console.log;
  console.log = () => {};
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      console.log = log;
      for (const k of ENV_KEYS) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
    });
}

/** fetch 대역: URL·본문을 기록하고, plan(url, body)가 돌려준 상태코드로 응답한다 */
function fetchStub(plan) {
  const calls = [];
  const fn = async (url, init) => {
    const body = init && typeof init.body === "string" ? JSON.parse(init.body) : null;
    calls.push({ url: String(url), method: init && init.method, body });
    const status = plan(String(url), body);
    return { ok: status >= 200 && status < 300, status };
  };
  return { fn, calls };
}

// ---------- 1. 문구: 7개 국어 전부 ----------
test("UI_V29: 요청함 문구가 7개 국어에 모두 있고 비어 있지 않다", () => {
  const ui = extract("UI_V29");
  const keys = ["reqTitle", "reqPh", "reqSend", "reqEmpty", "reqTooLong", "reqLink", "reqLimited", "reqThanks", "reqFail"];
  assert.deepEqual(Object.keys(ui).sort(), [...LANG_CODES].sort());
  for (const lang of LANG_CODES) {
    for (const k of keys) assert.ok(ui[lang][k] && ui[lang][k].trim(), `${lang}.${k}`);
  }
  // 병합 줄이 있어야 실제 화면(t())에 들어간다
  assert.match(script, /UI_V29\[code\] \|\| UI_V29\.en/);
});

// ---------- 2. 화면: 홈 안, 기본 숨김, 0건일 때만 ----------
test("index.html: 요청함은 홈 탭 안에 하나만, 기본은 hidden이고 입력은 100자까지", () => {
  const markup = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal((markup.match(/id="request-box"/g) || []).length, 1);
  const home = markup.slice(markup.indexOf('id="tab-home"'), markup.indexOf('id="tab-scan"'));
  assert.ok(home.includes('id="request-box"'), "요청함은 홈 탭 안에 있다");
  assert.ok(home.indexOf('id="request-box"') < home.indexOf('id="guide-pharm"'), "약국·화장품 목록보다 위(두 탭 공통)");
  assert.match(markup, /class="req-box hidden" id="request-box"/);
  assert.match(markup, /id="req-text" type="text" maxlength="100"/);
  assert.match(markup, /id="req-form"[^>]*autocomplete="off"/);
  assert.match(markup, /id="req-msg" aria-live="polite"/);
  // 로그인·이메일·연락처 입력칸은 없다
  const box = markup.slice(markup.indexOf('id="request-box"'), markup.indexOf("</section>", markup.indexOf('id="request-box"')));
  assert.doesNotMatch(box, /type="email"|name="email"|name="phone"/);
  // 새 파일을 45 다음, 60 앞에 로드한다
  assert.ok(scriptFiles.includes("js/50-request-box.js"));
  assert.ok(scriptFiles.indexOf("js/45-store-tools.js") < scriptFiles.indexOf("js/50-request-box.js"));
  assert.ok(scriptFiles.indexOf("js/50-request-box.js") < scriptFiles.indexOf("js/60-modal-reviews.js"));
});

test("요청함은 '검색어가 있고 약국·화장품 모두 0건'일 때만 보인다", () => {
  assert.equal(ctx.requestBoxVisible("", 0, 0), false, "검색어가 없으면 숨김");
  assert.equal(ctx.requestBoxVisible("   ", 0, 0), false);
  assert.equal(ctx.requestBoxVisible("리들샷", 1, 0), false, "약국에 있으면 숨김");
  assert.equal(ctx.requestBoxVisible("리들샷", 0, 3), false, "화장품에 있으면 숨김");
  assert.equal(ctx.requestBoxVisible("듣보잡", -1, 0), false, "화장품 데이터를 못 읽었으면 숨김");
  assert.equal(ctx.requestBoxVisible("듣보잡", 0, 0), true);
  // 실제 데이터: 있는 제품은 안 뜨고, 없는 제품만 뜬다
  const items = [{ id: "a", cat: "skin", title: { en: "Rejuran", ko: "리쥬란" }, krName: "리쥬란", desc: { en: "healing", ko: "재생" }, ing: ["PDRN"] }];
  assert.equal(ctx.filterPharmItems(items, { q: "리쥬란" }).length, 1);
  assert.equal(ctx.filterPharmItems(items, { q: "듣보잡" }).length, 0);
  assert.equal(ctx.filterPharmItems(items, { q: "pdrn" }).length, 1);
  assert.ok(beauty.length > 100, "주간 화장품 데이터가 읽힌다");
  const realBeauty = ctx.filterBeauty(rawWeekly.beauty, { q: "zzzz-no-such", channel: "all" });
  assert.equal(realBeauty.length, 0);
  // 목록 렌더가 요청함을 다시 계산한다(검색·필터를 바꿔도 바로 반영)
  const render = script.slice(script.indexOf("function renderItems()"), script.indexOf("\nfunction toggleSave"));
  assert.match(render, /renderRequestBox\(\)/);
  const rbIndex = script.indexOf("function renderBeauty()");
  assert.match(script.slice(rbIndex, script.indexOf("\nfunction ", rbIndex + 10)), /renderRequestBox\(\)/);
});

// ---------- 3. 검증 규칙(앱 = 서버) ----------
test("제품 이름 검증: 1~100자, 공백 정리, 링크 금지 — 앱과 서버가 같은 결과", () => {
  assert.equal(REQUEST_MAX, ctx.REQUEST_MAX);
  const cases = [
    "",
    "   ",
    "  리들  샷  ",
    "a".repeat(100),
    "a".repeat(101),
    "리쥬란 힐러",
    "https://example.com/product",
    "www.oliveyoung.com",
    "oliveyoung.co.kr",
    "shop.com",
    "메일 abc@example.com",
    "달바\t미스트",
    "PDRN 세럼"
  ];
  for (const raw of cases) {
    const a = ctx.productRequestCheck(raw);
    const b = requestTextCheck(raw);
    assert.equal(a.ok, b.ok, `ok: ${JSON.stringify(raw.slice(0, 20))}`);
    if (!a.ok) assert.equal(a.why, b.why, `why: ${JSON.stringify(raw.slice(0, 20))}`);
    if (a.ok) assert.equal(a.text, b.text);
  }
  // 규칙 자체
  assert.deepEqual({ ...ctx.productRequestCheck("  리들  샷 ") }, { ok: true, text: "리들 샷" });
  assert.equal(ctx.productRequestCheck("").why, "empty");
  assert.equal(ctx.productRequestCheck("a".repeat(101)).why, "too_long");
  assert.equal(ctx.productRequestCheck("https://x.com/a").why, "link");
  assert.equal(ctx.productRequestCheck("자세한 건 www.example.com").why, "link");
  // DB 제약도 같은 길이를 쓴다
  assert.match(migrationSql, /char_length\(btrim\(query_text\)\) between 1 and 100/);
});

// ---------- 4. API ----------
test("POST /api/request-product: 검증 → IP 해시 저장 → product_request_submit 이벤트", async () => {
  await withEnv({ SUPABASE_URL: "https://test.supabase.co", SUPABASE_ANON_KEY: "anon-key", PRODUCT_REQUEST_IP_SALT: "s" }, async () => {
    const { fn, calls } = fetchStub(() => 201);
    const saved = globalThis.fetch;
    globalThis.fetch = fn;
    try {
      const res = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.9" }, body: { text: "  듣보잡  세럼 ", lang: "ko" } }, res);
      assert.equal(res.statusCode, 201);
      assert.deepEqual(res.body, { ok: true, stored: true });

      assert.equal(calls[0].url, "https://test.supabase.co/rest/v1/product_requests");
      assert.equal(calls[0].method, "POST");
      assert.equal(calls[0].body.query_text, "듣보잡 세럼");
      assert.equal(calls[0].body.lang, "ko");
      assert.match(calls[0].body.ip_hash, /^[a-f0-9]{64}$/);
      assert.notEqual(calls[0].body.ip_hash, "203.0.113.9");
      assert.ok(!JSON.stringify(calls[0].body).includes("203.0.113.9"), "IP 원문은 어디에도 남기지 않는다");
      assert.equal(calls[0].body.ip_hash, hashClientIp("203.0.113.9", "s"), "같은 IP는 같은 해시(소금 고정)");

      assert.equal(calls[1].url, "https://test.supabase.co/rest/v1/kbr_events");
      assert.equal(calls[1].body.name, "product_request_submit");
    } finally { globalThis.fetch = saved; }
  });
});

test("POST /api/request-product: 빈 값·101자·링크는 400, 모르는 언어는 en", async () => {
  await withEnv({ SUPABASE_URL: "https://test.supabase.co", SUPABASE_ANON_KEY: "anon-key" }, async () => {
    const { fn, calls } = fetchStub(() => 201);
    const saved = globalThis.fetch;
    globalThis.fetch = fn;
    try {
      for (const [i, [text, why]] of [["", "empty"], ["a".repeat(101), "too_long"], ["https://x.com/a", "link"], ["www.x.com", "link"]].entries()) {
        const res = resStub();
        await handler({ method: "POST", headers: { "x-forwarded-for": `198.51.100.${i + 1}` }, body: { text } }, res);
        assert.equal(res.statusCode, 400, why);
        assert.equal(res.body.error, why);
      }
      assert.equal(calls.length, 0, "잘못된 값은 저장하지 않는다");

      const ok = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "198.51.100.50" }, body: { text: "리들샷", lang: "fr" } }, ok);
      assert.equal(ok.statusCode, 201);
      assert.equal(cleanRequestLang("fr"), "en");
      assert.equal(calls.filter(c => c.url.endsWith("/product_requests")).at(-1).body.lang, "en");
    } finally { globalThis.fetch = saved; }
  });
});

test("POST /api/request-product: DB 하루 상한(429)·제약 위반(400)·저장소 장애(503)·Supabase 미설정(202)", async () => {
  const saved = globalThis.fetch;
  try {
    await withEnv({ SUPABASE_URL: "https://test.supabase.co", SUPABASE_ANON_KEY: "anon-key" }, async () => {
      globalThis.fetch = fetchStub(() => 429).fn;
      const limited = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.11" }, body: { text: "리들샷" } }, limited);
      assert.equal(limited.statusCode, 429);
      assert.equal(limited.body.error, "rate_limited");

      globalThis.fetch = fetchStub(() => 400).fn;
      const bad = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.12" }, body: { text: "리들샷" } }, bad);
      assert.equal(bad.statusCode, 400);
      assert.equal(bad.body.error, "bad_request");

      globalThis.fetch = fetchStub(() => 500).fn;
      const down = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.13" }, body: { text: "리들샷" } }, down);
      assert.equal(down.statusCode, 503);
      assert.equal(down.body.error, "store_unavailable");

      globalThis.fetch = async () => { throw new Error("offline"); };
      const offline = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.14" }, body: { text: "리들샷" } }, offline);
      assert.equal(offline.statusCode, 503, "연결 실패를 성공이라고 하지 않는다");
    });

    await withEnv({}, async () => {
      globalThis.fetch = fetchStub(() => 201).fn;
      const res = resStub();
      await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.15" }, body: { text: "리들샷" } }, res);
      assert.equal(res.statusCode, 202);
      assert.deepEqual(res.body, { ok: true, stored: false });
    });

    // POST만 받는다 + 분당 상한
    const get = resStub();
    await handler({ method: "GET", headers: {} }, get);
    assert.equal(get.statusCode, 405);
    const many = [];
    await withEnv({}, async () => {
      globalThis.fetch = fetchStub(() => 201).fn;
      for (let i = 0; i < 6; i++) {
        const r = resStub();
        await handler({ method: "POST", headers: { "x-forwarded-for": "203.0.113.99" }, body: { text: "리들샷" } }, r);
        many.push(r.statusCode);
      }
    });
    assert.deepEqual(many.slice(0, 5), [202, 202, 202, 202, 202]);
    assert.equal(many[5], 429, "같은 IP가 1분에 5건을 넘기면 429");
  } finally { globalThis.fetch = saved; }
});

// ---------- 5. 앱 쪽 전송 ----------
test("앱: /api/request-product로 제품 이름 + 화면 언어만 보내고, 429·실패 문구가 있다", () => {
  assert.match(requestCode, /fetch\("\/api\/request-product"/);
  assert.match(requestCode, /JSON\.stringify\(\{ text: chk\.text, lang: state\.lang \|\| "en" \}\)/);
  assert.match(requestCode, /if \(res\.status === 429\) return reqMsg\(d\.reqLimited, "warn"\)/);
  assert.match(requestCode, /reqDayBump\(\)/);
  assert.match(requestCode, /const REQ_DAY_LIMIT = 3/);
  assert.match(requestCode, /localStorage\.setItem\(REQ_DAY_KEY/);
  // 서버 규칙과 같은 검증 함수를 쓴다
  assert.match(requestCode, /productRequestCheck\(input\.value\)/);
  // 이벤트 연결
  assert.match(script, /getElementById\("req-form"\)\.onsubmit = submitProductRequest/);
  // 화면 언어를 같이 보낸다(이메일·연락처는 보내지 않는다)
  assert.doesNotMatch(requestCode, /email|phone|contact/i);
});

// ---------- 6. 마이그레이션 ----------
test("migration_v6: product_requests 테이블·RLS(익명 INSERT만)·하루 상한 트리거·이벤트 이름", () => {
  assert.match(migrationSql, /create table if not exists public\.product_requests/);
  for (const col of ["id", "query_text", "lang", "ip_hash", "created_at"]) {
    assert.match(migrationSql, new RegExp(`\\b${col}\\b`), col);
  }
  assert.match(migrationSql, /alter table public\.product_requests enable row level security/);
  assert.match(migrationSql, /create policy product_requests_insert_only on public\.product_requests\s+for insert to anon/);
  assert.match(migrationSql, /revoke all on public\.product_requests from anon, authenticated/);
  assert.match(migrationSql, /grant insert \(query_text, lang, ip_hash\) on public\.product_requests to anon/);
  // 읽기·고치기·지우기 정책은 만들지 않는다
  assert.doesNotMatch(migrationSql, /for select|for update|for delete|grant select/i);
  assert.match(migrationSql, /lang in \('en','ja','zh-CN','zh-TW','vi','th','ko'\)/);
  assert.match(migrationSql, /ip_hash ~ '\^\[a-f0-9\]\{32,64\}\$'/);
  assert.match(migrationSql, /product_requests_no_link/);
  assert.match(migrationSql, /raise exception using errcode = 'PT429'/);
  assert.match(migrationSql, /interval '24 hours'/);
  assert.match(migrationSql, />= 5 then/);
  assert.match(migrationSql, /'product_request_submit'/);
  // API가 쓰는 이벤트 이름이 DB 허용 목록에 있다
  assert.ok(migrationSql.includes("'product_request_submit'"));
});

// ---------- 7. 화면 동작(가짜 DOM으로 직접 실행) ----------
function fakeDom(ids) {
  const els = new Map();
  for (const id of ids) {
    const cls = new Set();
    els.set(id, {
      id, textContent: "", placeholder: "", value: "", disabled: false,
      classList: {
        add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c),
        toggle: (c, on) => { const v = on === undefined ? !cls.has(c) : !!on; if (v) cls.add(c); else cls.delete(c); return v; }
      }
    });
  }
  return { els, document: { getElementById: id => els.get(id) || null } };
}

function boxCtx(query, weekly) {
  const dom = fakeDom(["request-box", "req-title", "req-text", "req-send", "req-msg"]);
  dom.els.get("request-box").classList.add("hidden");
  const store = new Map();
  const calls = [];
  const labels = {
    reqTitle: "찾는 제품이 없나요?", reqPh: "제품 이름", reqSend: "보내기", reqEmpty: "이름을 입력해 주세요.",
    reqTooLong: "100자까지", reqLink: "링크는 안 돼요", reqLimited: "오늘은 여기까지", reqThanks: "고마워요!", reqFail: "보내지 못했어요"
  };
  const c = {
    document: dom.document,
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    state: { lang: "ko", query, cat: "all", bcat: "all", pband: "all", skin: "all", priceOnly: false, effect: "all", sort: "popular", age: "all" },
    WEEKLY: { status: "ok", data: { beauty: rawWeekly.beauty } },
    orderedItems: () => [{ id: "rejuran", cat: "skin", title: { en: "Rejuran", ko: "리쥬란" }, krName: "리쥬란", desc: { en: "healing", ko: "재생" }, ing: ["PDRN"] }],
    filterPharmItems: ctx.filterPharmItems,
    filterBeauty: ctx.filterBeauty,
    requestBoxVisible: ctx.requestBoxVisible,
    productRequestCheck: ctx.productRequestCheck,
    todayISO: () => "2026-12-17",
    t: () => labels,
    fetch: async (url, init) => { calls.push({ url, init }); return { ok: true, status: 201, json: async () => ({ ok: true, stored: true }) }; },
    console
  };
  vm.runInNewContext(requestCode, c);
  return { c, dom, store, calls, labels };
}

test("화면 동작: 0건인 검색에서만 요청함이 열리고, 보내면 제품 이름·언어가 서버로 간다", async () => {
  // 결과가 있는 검색어 — 숨김
  const hit = boxCtx("리쥬란");
  hit.c.renderRequestBox();
  assert.equal(hit.dom.els.get("request-box").classList.contains("hidden"), true);
  assert.equal(hit.dom.els.get("req-title").textContent, "찾는 제품이 없나요?", "문구는 언어에 맞게 채운다");

  // 결과가 없는 검색어 — 보임
  const miss = boxCtx("듣보잡 세럼");
  miss.c.renderRequestBox();
  const box = miss.dom.els.get("request-box");
  assert.equal(box.classList.contains("hidden"), false);
  assert.equal(miss.dom.els.get("req-text").placeholder, "제품 이름");
  assert.equal(miss.dom.els.get("req-send").textContent, "보내기");

  // 잘못된 값은 서버로 보내지 않는다
  const input = miss.dom.els.get("req-text");
  const msg = miss.dom.els.get("req-msg");
  input.value = "   ";
  await miss.c.submitProductRequest({ preventDefault() {} });
  assert.equal(miss.calls.length, 0);
  assert.equal(msg.textContent, "이름을 입력해 주세요.");
  assert.equal(msg.classList.contains("warn"), true);

  input.value = "리쥬란 https://x.com";
  await miss.c.submitProductRequest({ preventDefault() {} });
  assert.equal(miss.calls.length, 0);
  assert.equal(msg.textContent, "링크는 안 돼요");

  // 정상 전송: 제품 이름(정리된 값) + 화면 언어만
  input.value = "  듣보잡   세럼 ";
  await miss.c.submitProductRequest({ preventDefault() {} });
  assert.equal(miss.calls.length, 1);
  assert.equal(miss.calls[0].url, "/api/request-product");
  assert.deepEqual(JSON.parse(miss.calls[0].init.body), { text: "듣보잡 세럼", lang: "ko" });
  assert.equal(input.value, "");
  assert.equal(msg.textContent, "고마워요!");
  assert.equal(msg.classList.contains("on"), true);
  assert.equal(JSON.parse(miss.store.get("kbr_req_day")).n, 1);

  // 이 기기 하루 3건을 넘으면 보내지 않는다(보낼 때마다 입력은 비워지므로 매번 채운다)
  for (let n = 0; n < 2; n++) {
    input.value = "듣보잡 세럼";
    await miss.c.submitProductRequest({ preventDefault() {} });
  }
  assert.equal(miss.calls.length, 3);
  assert.equal(JSON.parse(miss.store.get("kbr_req_day")).n, 3);
  input.value = "듣보잡 세럼";
  await miss.c.submitProductRequest({ preventDefault() {} });
  assert.equal(miss.calls.length, 3, "하루 상한을 넘으면 요청을 보내지 않는다");
  assert.equal(msg.textContent, "오늘은 여기까지");
});

test("화면 동작: 서버가 429면 횟수 문구, 실패면 다시 시도 문구를 보여 준다", async () => {
  const limited = boxCtx("듣보잡");
  limited.c.fetch = async () => ({ ok: false, status: 429 });
  limited.dom.els.get("req-text").value = "듣보잡";
  await limited.c.submitProductRequest({ preventDefault() {} });
  assert.equal(limited.dom.els.get("req-msg").textContent, "오늘은 여기까지");

  const broken = boxCtx("듣보잡");
  broken.c.fetch = async () => ({ ok: false, status: 503 });
  broken.dom.els.get("req-text").value = "듣보잡";
  await broken.c.submitProductRequest({ preventDefault() {} });
  assert.equal(broken.dom.els.get("req-msg").textContent, "보내지 못했어요");
  assert.equal(broken.dom.els.get("req-text").value, "듣보잡", "실패하면 입력을 지우지 않는다");
  assert.equal(broken.dom.els.get("req-send").disabled, false, "다시 보낼 수 있다");
});

test("화면 동작: 201 · stored:true일 때만 접수 — 202 stored:false·본문 깨짐은 입력·횟수를 그대로 두고 실패 문구", async () => {
  const cases = [
    ["202 stored:false(저장소 미설정)", { ok: true, status: 202, json: async () => ({ ok: true, stored: false }) }],
    ["201인데 stored 없음", { ok: true, status: 201, json: async () => ({ ok: true }) }],
    ["201인데 JSON 아님", { ok: true, status: 201, json: async () => { throw new Error("bad json"); } }],
    ["200", { ok: true, status: 200, json: async () => ({ ok: true, stored: true }) }]
  ];
  for (const [why, reply] of cases) {
    const b = boxCtx("듣보잡");
    b.c.fetch = async () => reply;
    b.dom.els.get("req-text").value = "듣보잡";
    await b.c.submitProductRequest({ preventDefault() {} });
    assert.equal(b.dom.els.get("req-msg").textContent, "보내지 못했어요", why);
    assert.equal(b.dom.els.get("req-text").value, "듣보잡", why + ": 입력을 지우지 않는다");
    assert.equal(b.store.has("kbr_req_day"), false, why + ": 하루 횟수를 차감하지 않는다");
    assert.equal(b.dom.els.get("req-send").disabled, false, why);
  }
});

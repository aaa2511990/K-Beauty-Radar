// v35 — 공개 익명 집계 GET /api/public-stats
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import handler, {
  PUBLIC_EVENTS,
  ALLOWED_REFS,
  OTHER_REF,
  buildPublicStats,
  publicRefKey,
  dateRangeKst,
  isTestRef
} from "../api/public-stats.js";

const ENV_KEYS = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "EVENT_SUMMARY_KEY"];
const TEST_ENV = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_ANON_KEY: "anon-test-key",
  EVENT_SUMMARY_KEY: "summary-secret-should-not-leak"
};
const CACHE_OK = "public, s-maxage=60, stale-while-revalidate=120";
// 2026-12-28 21:14:40 KST
const FIXED_NOW = Date.parse("2026-12-28T12:14:40Z");

function withEnv(vars, fn) {
  const saved = {};
  for (const k of ENV_KEYS) { saved[k] = process.env[k]; delete process.env[k]; }
  for (const k of Object.keys(vars)) process.env[k] = vars[k];
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const k of ENV_KEYS) {
        if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
      }
    });
}

function resStub() {
  const out = { statusCode: 0, body: null, text: "", headers: {} };
  out.setHeader = (k, v) => { out.headers[k] = v; };
  out.end = (s) => { out.text = String(s); out.body = JSON.parse(s); };
  return out;
}

function mockFetch(rows, calls) {
  return async (url, init) => {
    if (calls) calls.push({ url, init });
    return { ok: true, status: 200, json: async () => rows };
  };
}

function collectKeys(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => collectKeys(x, out));
  else if (v && typeof v === "object") {
    for (const k of Object.keys(v)) { out.push(k); collectKeys(v[k], out); }
  }
  return out;
}

const SAMPLE_ROWS = [
  { day: "2026-12-28", name: "referral_visit", ref: "instagram", n: 2 },
  { day: "2026-12-27", name: "referral_visit", ref: "instagram", n: 1 },
  { day: "2026-12-26", name: "referral_visit", ref: "threads", n: 2 },
  { day: "2026-12-25", name: "referral_visit", ref: "audit_test_20261225", n: 1 }, // 테스트 유입
  { day: "2026-12-24", name: "referral_visit", ref: "ig", n: 1 },
  { day: "2026-12-24", name: "pharmacist_card_open", ref: "instagram", n: 3 },
  { day: "2026-12-24", name: "pharmacist_card_open", ref: "(none)", n: 1 },
  { day: "2026-12-24", name: "outbound_click", ref: "instagram", n: 2 },
  { day: "2026-12-24", name: "nearby_store", ref: "instagram", n: 1 },
  { day: "2026-12-28", name: "pharmacist_card_open", ref: "(none)", n: 4 },
  { day: "2026-12-22", name: "referral_visit", ref: "yt_bomi", n: 1 },
  { day: "2026-12-21", name: "referral_visit", ref: "old_channel", n: 9 },        // 기간 밖
  { day: "2026-12-28", name: "share_saved_list", ref: "instagram", n: 5 },        // 공개 4종 아님
  { day: "2026-12-28", name: "referral_visit", ref: "(none)", n: 2 },
  { day: "2026-12-28", name: "referral_visit", ref: "test_abc", n: 2 },           // 테스트 유입
  { day: "2026-12-28", name: "referral_visit", ref: "audit_test_other", n: 3 },   // 테스트 유입
  null,
  { day: "not-a-date", name: "referral_visit", ref: "instagram", n: 5 },
  { day: "2026-12-28", name: "referral_visit", ref: "instagram", n: "oops" }
];

test("buildPublicStats: 4종만·기간 안만 더하고, 테스트 유입은 분리하며, daily는 오늘 포함 7일(KST) 오름차순", () => {
  const out = buildPublicStats(SAMPLE_ROWS, 7, FIXED_NOW);

  assert.equal(out.days, 7);
  assert.deepEqual(Object.keys(out.totals), PUBLIC_EVENTS);
  assert.deepEqual(out.totals, {
    referral_visit: 9,          // audit_test_20261225(1)·test_abc(2)·audit_test_other(3) 제외
    pharmacist_card_open: 8,
    outbound_click: 2,
    nearby_store: 1
  });

  // byRef: referral_visit 중 정규화된 채널 키만, 건수 내림차순(동점은 가나다/알파벳 순)
  assert.deepEqual(Object.keys(out.byRef), ["instagram", "threads", "ig", "yt_bomi"]);
  assert.deepEqual(out.byRef, { instagram: 3, threads: 2, ig: 1, yt_bomi: 1 });
  assert.ok(!("(none)" in out.byRef));
  assert.ok(!("audit_test_20261225" in out.byRef));
  assert.ok(!("test_abc" in out.byRef));
  assert.ok(!("old_channel" in out.byRef));

  // daily: 최근 7일(오늘 포함, KST), 오름차순, 0으로 채움
  assert.deepEqual(out.daily.map((d) => d.date), [
    "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28"
  ]);
  for (const d of out.daily) assert.deepEqual(Object.keys(d), ["date", ...PUBLIC_EVENTS]);
  assert.deepEqual(out.daily[0], { date: "2026-12-22", referral_visit: 1, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 });
  assert.deepEqual(out.daily[1], { date: "2026-12-23", referral_visit: 0, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 });
  assert.deepEqual(out.daily[2], { date: "2026-12-24", referral_visit: 1, pharmacist_card_open: 4, outbound_click: 2, nearby_store: 1 });
  assert.deepEqual(out.daily[3], { date: "2026-12-25", referral_visit: 0, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 });
  assert.deepEqual(out.daily[4], { date: "2026-12-26", referral_visit: 2, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 });
  assert.deepEqual(out.daily[5], { date: "2026-12-27", referral_visit: 1, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 });
  assert.deepEqual(out.daily[6], { date: "2026-12-28", referral_visit: 4, pharmacist_card_open: 4, outbound_click: 0, nearby_store: 0 });

  // totals는 항상 daily 합과 같다
  for (const name of PUBLIC_EVENTS) {
    assert.equal(out.totals[name], out.daily.reduce((sum, d) => sum + d[name], 0), name);
  }
});

test("buildPublicStats: byRef는 상위 20개까지만 내보내고 totals에는 전부 더한다", () => {
  const keys = [...ALLOWED_REFS].slice(0, 25);
  assert.ok(keys.length >= 25, "상위 20개 검증에 쓸 허용 채널 키가 25개 이상이어야 한다");
  const rows = [];
  for (let i = 0; i < 25; i++) {
    rows.push({ day: "2026-12-28", name: "referral_visit", ref: keys[i], n: 30 - i });
  }
  const out = buildPublicStats(rows, 7, FIXED_NOW);
  assert.equal(Object.keys(out.byRef).length, 20);
  assert.equal(Object.keys(out.byRef)[0], keys[0]);
  assert.equal(out.byRef[keys[0]], 30);
  assert.equal(out.byRef[keys[19]], 11);
  assert.ok(!(keys[20] in out.byRef));
  assert.equal(out.totals.referral_visit, 450); // 6+…+30
});

test("buildPublicStats: 정상 채널 키 7종(instagram·threads·threads_bomi18v2·yt_bomi18·yt_bomi18v2·ig·ig_profile)은 그대로 노출된다", () => {
  const rows = [
    { day: "2026-12-28", name: "referral_visit", ref: "instagram", n: 5 },
    { day: "2026-12-27", name: "referral_visit", ref: "threads", n: 4 },
    { day: "2026-12-26", name: "referral_visit", ref: "threads_bomi18v2", n: 2 },
    { day: "2026-12-25", name: "referral_visit", ref: "yt_bomi18", n: 2 },
    { day: "2026-12-24", name: "referral_visit", ref: "yt_bomi18v2", n: 2 },
    { day: "2026-12-23", name: "referral_visit", ref: "ig", n: 1 },
    { day: "2026-12-22", name: "referral_visit", ref: "ig_profile", n: 1 }
  ];
  const out = buildPublicStats(rows, 7, FIXED_NOW);
  assert.deepEqual(Object.keys(out.byRef), [
    "instagram", "threads", "threads_bomi18v2", "yt_bomi18", "yt_bomi18v2", "ig", "ig_profile"
  ]);
  assert.deepEqual(out.byRef, {
    instagram: 5, threads: 4, threads_bomi18v2: 2, yt_bomi18: 2, yt_bomi18v2: 2, ig: 1, ig_profile: 1
  });
  assert.ok(!(OTHER_REF in out.byRef), "모두 허용 채널이면 other 버킷은 생기지 않는다");
  assert.equal(out.totals.referral_visit, 17);
});

test("buildPublicStats: 개인정보·임의 문자열 ref는 응답 키에 절대 나오지 않고 other로 합산되며 totals는 보존된다", () => {
  const piiRefs = [
    ["01012345678", 2],
    ["010-1234-5678", 1],
    ["alice_kim", 3],
    ["user123456", 1],
    ["john.doe", 2],
    ["secret_token_99", 1]
  ];
  const rows = piiRefs.map(([ref, n]) => ({ day: "2026-12-28", name: "referral_visit", ref, n }));
  rows.push({ day: "2026-12-28", name: "referral_visit", ref: "instagram", n: 4 });
  rows.push({ day: "2026-12-28", name: "referral_visit", ref: "(none)", n: 5 }); // ref 없음은 예전처럼 byRef 제외
  rows.push({ day: "2026-12-28", name: "referral_visit", ref: "test_alice_kim", n: 7 }); // 테스트 유입 제외

  const out = buildPublicStats(rows, 7, FIXED_NOW);
  const piiTotal = piiRefs.reduce((s, [, n]) => s + n, 0); // 10

  // 허용 채널(instagram)과 합산 버킷(other)만 byRef에 있다
  assert.deepEqual(Object.keys(out.byRef).sort(), ["instagram", OTHER_REF].sort());
  assert.equal(out.byRef.instagram, 4);
  assert.equal(out.byRef[OTHER_REF], piiTotal);

  // 개인정보 형태 입력값은 키에도, 직렬화한 응답 어디에도 나타나지 않는다
  const json = JSON.stringify(out);
  for (const [ref] of piiRefs) {
    assert.ok(!(ref in out.byRef), `byRef에 노출: ${ref}`);
    assert.ok(!json.includes(ref), `응답에 노출: ${ref}`);
  }
  // 허용 목록 밖 키는 other 하나뿐이다
  for (const k of Object.keys(out.byRef)) {
    assert.ok(ALLOWED_REFS.has(k) || k === OTHER_REF, `허용 목록 밖 키: ${k}`);
  }

  // totals.referral_visit은 그대로: instagram 4 + other 10 + (none) 5 (테스트 7은 제외)
  assert.equal(out.totals.referral_visit, 4 + piiTotal + 5);
  assert.equal(out.daily[6].referral_visit, 4 + piiTotal + 5);

  // 공개 키 변환 도우미
  assert.equal(publicRefKey("instagram"), "instagram");
  assert.equal(publicRefKey("Instagram"), "instagram");
  assert.equal(publicRefKey("other"), OTHER_REF);
  assert.equal(publicRefKey("01012345678"), OTHER_REF);
  assert.equal(publicRefKey("john.doe"), OTHER_REF);
  assert.equal(publicRefKey("김철수"), OTHER_REF);
  assert.equal(publicRefKey("(none)"), null);
  assert.equal(publicRefKey(""), null);
  assert.equal(publicRefKey(null), null);
  assert.equal(publicRefKey(undefined), null);
});

test("날짜·테스트 판별 도우미: KST 경계와 audit_test_* · test_* 패턴", () => {
  assert.deepEqual(dateRangeKst(1, FIXED_NOW), ["2026-12-28"]);
  // UTC 15:00 = KST 다음 날 00:00
  assert.deepEqual(dateRangeKst(2, Date.parse("2026-12-28T15:00:00Z")), ["2026-12-28", "2026-12-29"]);
  assert.equal(isTestRef("audit_test_20261225"), true);
  assert.equal(isTestRef("audit_test"), true);
  assert.equal(isTestRef("test_abc"), true);
  assert.equal(isTestRef("test-abc"), true);
  assert.equal(isTestRef("test"), true);
  assert.equal(isTestRef("instagram"), false);
  assert.equal(isTestRef("testimonial"), false);
  assert.equal(isTestRef("(none)"), false);
});

test("GET /api/public-stats: Mock RPC로 200·캐시 헤더·익명 숫자 계약·키 비노출", async () => {
  const dates = dateRangeKst(7, Date.now());
  const rows = [
    { day: dates[6], name: "referral_visit", ref: "instagram", n: 2 },
    { day: dates[5], name: "pharmacist_card_open", ref: "(none)", n: 3 },
    { day: dates[6], name: "referral_visit", ref: "audit_test_20261225", n: 1 },
    { day: dates[6], name: "outbound_click", ref: "instagram", n: 1 }
  ];
  const calls = [];
  const saved = globalThis.fetch;
  globalThis.fetch = mockFetch(rows, calls);
  try {
    await withEnv(TEST_ENV, async () => {
      const res = resStub();
      await handler({ method: "GET", headers: {}, query: { days: "7" } }, res);

      assert.equal(res.statusCode, 200);
      assert.equal(res.headers["Cache-Control"], CACHE_OK);
      assert.match(res.headers["Content-Type"], /application\/json/);
      assert.equal(res.body.ok, true);
      assert.equal(res.body.days, 7);
      assert.ok(Number.isFinite(Date.parse(res.body.updatedAt)));
      assert.deepEqual(res.body.totals, {
        referral_visit: 2,          // 테스트 1건 제외
        pharmacist_card_open: 3,
        outbound_click: 1,
        nearby_store: 0
      });
      assert.deepEqual(res.body.byRef, { instagram: 2 });
      assert.equal(res.body.daily.length, 7);
      assert.equal(res.body.daily[6].date, dates[6]);
      assert.equal(res.body.daily[6].referral_visit, 2);
      assert.equal(res.body.daily[5].pharmacist_card_open, 3);

      // 서버가 기존 RPC를 같은 키로 호출했는지(요청은 서버 밖으로 나가지 않는다)
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, "https://example.supabase.co/rest/v1/rpc/kbr_event_summary");
      assert.equal(calls[0].init.method, "POST");
      assert.deepEqual(JSON.parse(calls[0].init.body), {
        p_key: TEST_ENV.EVENT_SUMMARY_KEY,
        p_since: dates[0]
      });

      // 응답은 허용한 필드만 — 비밀키·환경변수 이름·원본 행·경로·IP/UA 없음
      assert.deepEqual(Object.keys(res.body).sort(), ["byRef", "daily", "days", "ok", "totals", "updatedAt"]);
      const allowed = new Set(["ok", "days", "updatedAt", "totals", "byRef", "daily", "date", ...PUBLIC_EVENTS]);
      for (const k of collectKeys(res.body)) {
        assert.ok(allowed.has(k) || ALLOWED_REFS.has(k) || k === OTHER_REF, `예상치 못한 키: ${k}`);
      }
      for (const forbidden of [TEST_ENV.EVENT_SUMMARY_KEY, TEST_ENV.SUPABASE_ANON_KEY, "EVENT_SUMMARY_KEY", "SUPABASE", "p_key", "rows", "secret"]) {
        assert.ok(!res.text.includes(forbidden), `응답에 ${forbidden} 노출`);
      }
      for (const badKey of ["ip", "ua", "userAgent", "user_agent", "path", "url", "referer", "referrer", "row", "rows", "event", "cookie", "session", "key", "hint", "stack", "error"]) {
        assert.ok(!collectKeys(res.body).includes(badKey), `개인정보/내부 필드 노출: ${badKey}`);
      }
    });
  } finally {
    globalThis.fetch = saved;
  }
});

test("GET /api/public-stats: days는 1~30으로 클램프한다(기본 7)", async () => {
  const saved = globalThis.fetch;
  globalThis.fetch = mockFetch([]);
  try {
    await withEnv(TEST_ENV, async () => {
      const cases = [
        [{ days: "0" }, 1], [{ days: "-5" }, 1], [{ days: "1" }, 1], [{ days: "12" }, 12],
        [{ days: "30" }, 30], [{ days: "999" }, 30], [{ days: "abc" }, 7], [{ days: "" }, 7], [{}, 7]
      ];
      for (const [query, expected] of cases) {
        const res = resStub();
        await handler({ method: "GET", headers: {}, query }, res);
        assert.equal(res.statusCode, 200, JSON.stringify(query));
        assert.equal(res.body.days, expected, JSON.stringify(query));
        assert.equal(res.body.daily.length, expected, JSON.stringify(query));
      }
    });
  } finally {
    globalThis.fetch = saved;
  }
});

test("GET /api/public-stats: 개인정보 형태 ref는 응답 본문 어디에도 나오지 않고 other로만 합산된다", async () => {
  const dates = dateRangeKst(7, Date.now());
  const pii = ["01012345678", "010-1234-5678", "alice_kim", "user123456", "john.doe", "secret_token_99"];
  const rows = pii.map((ref, i) => ({ day: dates[6], name: "referral_visit", ref, n: i + 1 }));
  rows.push({ day: dates[6], name: "referral_visit", ref: "instagram", n: 2 });
  const saved = globalThis.fetch;
  globalThis.fetch = mockFetch(rows);
  try {
    await withEnv(TEST_ENV, async () => {
      const res = resStub();
      await handler({ method: "GET", headers: {}, query: { days: "7" } }, res);

      assert.equal(res.statusCode, 200);
      const expectedOther = pii.reduce((s, _, i) => s + (i + 1), 0); // 1+…+6 = 21
      assert.deepEqual(res.body.byRef, { [OTHER_REF]: expectedOther, instagram: 2 });
      assert.deepEqual(Object.keys(res.body.byRef).sort(), [OTHER_REF, "instagram"].sort());
      assert.equal(res.body.totals.referral_visit, expectedOther + 2);
      for (const ref of pii) {
        assert.ok(!(ref in res.body.byRef), `byRef에 노출: ${ref}`);
        assert.ok(!res.text.includes(ref), `응답 본문에 노출: ${ref}`);
      }
      for (const k of Object.keys(res.body.byRef)) {
        assert.ok(ALLOWED_REFS.has(k) || k === OTHER_REF, `허용 목록 밖 키: ${k}`);
      }
    });
  } finally {
    globalThis.fetch = saved;
  }
});

test("POST /api/public-stats는 405 method_not_allowed (Allow: GET), RPC 호출 없음", async () => {
  let called = false;
  const saved = globalThis.fetch;
  globalThis.fetch = async () => { called = true; return { ok: true, json: async () => [] }; };
  try {
    await withEnv(TEST_ENV, async () => {
      const res = resStub();
      await handler({ method: "POST", headers: {}, body: { name: "referral_visit" } }, res);
      assert.equal(res.statusCode, 405);
      assert.equal(res.headers.Allow, "GET");
      assert.equal(res.headers["Cache-Control"], "no-store");
      assert.deepEqual(res.body, { ok: false, error: "method_not_allowed" });
      assert.equal(called, false);
    });
  } finally {
    globalThis.fetch = saved;
  }
});

test("설정 없음·RPC 실패는 모두 503 stats_unavailable 하나로 답하고 원인·키·환경변수 이름을 숨긴다", async () => {
  const saved = globalThis.fetch;
  try {
    // 1) 서버 설정 없음 — fetch를 부르지 않는다
    let called = false;
    globalThis.fetch = async () => { called = true; return { ok: true, json: async () => [] }; };
    await withEnv({}, async () => {
      const res = resStub();
      await handler({ method: "GET", headers: {}, query: { days: "7" } }, res);
      assert.equal(res.statusCode, 503);
      assert.equal(res.headers["Cache-Control"], "no-store");
      assert.deepEqual(res.body, { ok: false, error: "stats_unavailable" });
      assert.equal(called, false);
      for (const word of ["SUPABASE", "EVENT_SUMMARY_KEY", "migration"]) assert.ok(!res.text.includes(word));
    });

    // 2) RPC 오류 본문이 새더라도 그대로 전달하지 않는다
    globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({ message: "permission denied for table kbr_private.summary_key" }) });
    await withEnv(TEST_ENV, async () => {
      const res = resStub();
      await handler({ method: "GET", headers: {}, query: {} }, res);
      assert.equal(res.statusCode, 503);
      assert.deepEqual(res.body, { ok: false, error: "stats_unavailable" });
      for (const word of ["permission", "kbr_private", "summary_key", TEST_ENV.EVENT_SUMMARY_KEY, "supabase"]) {
        assert.ok(!res.text.includes(word), word);
      }
    });

    // 3) 네트워크 예외·비배열 응답도 같은 답
    for (const fn of [
      async () => { throw new Error("getaddrinfo ENOTFOUND example.supabase.co"); },
      async () => ({ ok: true, status: 200, json: async () => ({ message: "unexpected" }) })
    ]) {
      globalThis.fetch = fn;
      await withEnv(TEST_ENV, async () => {
        const res = resStub();
        await handler({ method: "GET", headers: {}, query: {} }, res);
        assert.equal(res.statusCode, 503);
        assert.equal(res.headers["Cache-Control"], "no-store");
        assert.deepEqual(res.body, { ok: false, error: "stats_unavailable" });
        assert.ok(!/ENOTFOUND|example\.supabase|stack|Error:/i.test(res.text));
      });
    }
  } finally {
    globalThis.fetch = saved;
  }
});

test("소스 불변식: 잠근 뷰 직접 조회·service_role·로그 출력 없음, /api/event 보호 로직은 그대로", () => {
  const src = fs.readFileSync(new URL("../api/public-stats.js", import.meta.url), "utf8");
  assert.match(src, /rpc\/kbr_event_summary/);
  assert.match(src, /s-maxage=60/);
  assert.match(src, /stale-while-revalidate=120/);
  assert.ok(!/kbr_event_counts/.test(src), "잠근 집계 뷰를 REST로 직접 읽지 않는다");
  assert.ok(!/SERVICE_ROLE/i.test(src), "service_role 키를 쓰지 않는다");
  assert.ok(!/console\.log/.test(src), "원본 행·키를 로그로 남기지 않는다");
  assert.match(src, /ALLOWED_REFS/, "byRef는 허용 목록으로만 공개한다");
  assert.match(src, /OTHER_REF/, "허용 목록 밖 ref는 other로 합산한다");

  const eventSrc = fs.readFileSync(new URL("../api/event.js", import.meta.url), "utf8");
  assert.match(eventSrc, /summaryAuthorized/);
  assert.match(eventSrc, /WWW-Authenticate/);
  assert.match(eventSrc, /timingSafeEqual/);
});

import { sendJson, readBody, methodGuard, makeRateLimiter, clientIp } from "../lib/http.js";
import { requestTextCheck, cleanRequestLang, hashClientIp } from "../lib/product-request.js";

// v29 (2026-12-17): 비공개 제품 요청함
//  - POST /api/request-product  { text, lang }  → Supabase product_requests에 한 줄 INSERT (없으면 Vercel 로그에만)
//  - 검색 결과가 0건일 때만 앱이 이 칸을 보여 준다. 로그인·이메일 없음.
//  - 순서: 길이·링크 검증(1~100자) → IP 해시 → 하루 횟수(DB 트리거 + 여기 분당 상한) → 저장 → kbr_events에 product_request_submit
//  - 저장되는 것: 제품 이름 · 화면 언어 · IP 해시 · 시각. IP 원문은 저장하지 않는다.
//  - supabase/migration_v6_product_requests.sql을 실행해야 켜진다(테이블 없으면 stored:false).
const allow = makeRateLimiter({ limit: 5, windowMs: 60 * 1000 });

function supabaseCfg() {
  return {
    url: (process.env.SUPABASE_URL || "").replace(/\/+$/, ""),
    key: process.env.SUPABASE_ANON_KEY || ""
  };
}

async function sbFetch(path, init) {
  const { url, key } = supabaseCfg();
  if (!url || !key) return null;
  try {
    return await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(init && init.headers)
      }
    });
  } catch (_) { return null; }
}

export default async function handler(req, res) {
  if (!methodGuard(req, res, "POST")) return;
  if (!allow(clientIp(req))) return sendJson(res, 429, { ok: false, error: "rate_limited" });

  const body = readBody(req) || {};
  const chk = requestTextCheck(body.text);
  if (!chk.ok) return sendJson(res, 400, { ok: false, error: chk.why });

  const lang = cleanRequestLang(body.lang);
  const row = { query_text: chk.text, lang, ip_hash: hashClientIp(clientIp(req)) };

  const r = await sbFetch("product_requests", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(row)
  });

  // DB 트리거(product_requests_rate_limit)가 하루 상한을 넘기면 PT429 → PostgREST 429
  if (r && r.status === 429) return sendJson(res, 429, { ok: false, error: "rate_limited" });
  if (r && !r.ok) {
    // 400·422는 제약 위반(길이·링크) = 앱이 잘못 보낸 것. 그 밖은 저장소 쪽 문제라 다시 시도하게 한다.
    if (r.status === 400 || r.status === 422) return sendJson(res, 400, { ok: false, error: "bad_request" });
    return sendJson(res, 503, { ok: false, error: "store_unavailable" });
  }
  const stored = !!(r && r.ok);
  // Supabase 설정은 있는데 연결 자체가 실패한 경우(fetch 예외) — 저장됐는지 알 수 없으니 성공이라고 하지 않는다
  if (!r && supabaseCfg().url && supabaseCfg().key) {
    return sendJson(res, 503, { ok: false, error: "store_unavailable" });
  }

  if (stored) {
    // 몇 건 들어왔는지만 센다(제품 이름은 로그에 남기지 않는다)
    const ev = await sbFetch("kbr_events", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ name: "product_request_submit", ref: null, path: "/request-product" })
    });
    void ev;
  }

  // Supabase 미설정(로컬 개발)에서는 Vercel 로그로만 남긴다 — api/event.js와 같은 방식
  console.log("kbr_product_request", JSON.stringify({ lang, len: chk.text.length, stored }));
  return stored
    ? sendJson(res, 201, { ok: true, stored: true })
    : sendJson(res, 202, { ok: true, stored: false });
}

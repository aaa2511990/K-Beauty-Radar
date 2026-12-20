import { timingSafeEqual, createHash } from "node:crypto";
import { sendJson, readBody, methodGuard, makeRateLimiter, clientIp } from "../lib/http.js";

// v25: 유입·행동 카운트 (Vercel Hobby에는 Custom Events가 없어서 이 경로로 센다)
//  - POST /api/event  { name, ref?, path? }  → Supabase kbr_events에 한 줄 INSERT (없으면 Vercel 로그에만)
//  - GET  /api/event?summary=1&days=7        → 집계(이벤트·유입 출처·날짜별 건수). v33부터 RPC kbr_event_summary로 읽는다(뷰 공개 조회 회수)
//    v32: 집계는 `Authorization: Bearer <EVENT_SUMMARY_KEY>`가 맞을 때만. 키가 없거나 틀리거나 서버에 키가 설정되지 않았으면 401
// 개인정보는 받지 않는다: 이벤트 이름 · 유입 출처(ref) · 경로 · 시각만. 쿠키·IP 저장 없음.
const EVENTS = new Set(["referral_visit", "share_saved_list", "create_shopping_list", "pharmacist_card_open", "nearby_store", "outbound_click"]);
const allow = makeRateLimiter({ limit: 60, windowMs: 60 * 1000 });

function cleanRef(v) {
  const s = String(v == null ? "" : v).toLowerCase().trim();
  return /^[a-z0-9_-]{1,24}$/.test(s) ? s : "";
}

function cleanPath(v) {
  const s = String(v == null ? "" : v).split("?")[0].replace(/[^\w./-]/g, "").slice(0, 80);
  return s || "/";
}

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

/** kbr_events에 남긴다(migration_v4_events.sql을 실행해 두어야 true). 실패해도 요청은 성공으로 둔다. */
async function insertEvent(row) {
  const r = await sbFetch("kbr_events", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) });
  return !!(r && r.ok);
}

/** 날짜별·이벤트별·출처별 건수(날짜는 한국 시간). v33: 뷰 직접 조회 대신 키 확인 RPC(migration_v7). 실패하면 null. */
async function readSummary(days, summaryKey) {
  const since = new Date(Date.now() + 9 * 3600 * 1000 - days * 86400000).toISOString().slice(0, 10);  // KST 기준
  const r = await sbFetch("rpc/kbr_event_summary", { method: "POST", body: JSON.stringify({ p_key: summaryKey, p_since: since }) });
  if (!r || !r.ok) return null;
  try { return await r.json(); } catch (_) { return null; }
}

/** 집계 열람 키 확인(환경변수 EVENT_SUMMARY_KEY). 서버에 키가 없으면 항상 거부한다(fail-closed). */
export function summaryAuthorized(req, envKey = process.env.EVENT_SUMMARY_KEY || "") {
  if (!envKey) return false;
  const h = String((req.headers && (req.headers.authorization || req.headers.Authorization)) || "");
  const m = /^Bearer\s+(.+)$/i.exec(h.trim());
  if (!m) return false;
  const a = createHash("sha256").update(m[1]).digest();
  const b = createHash("sha256").update(envKey).digest();
  return timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!summaryAuthorized(req)) {
      res.setHeader("WWW-Authenticate", "Bearer");
      return sendJson(res, 401, { ok: false, error: "unauthorized" });
    }
    const q = req.query || {};
    const days = Math.min(Math.max(parseInt(String(q.days || "7"), 10) || 7, 1), 30);
    const rows = await readSummary(days, process.env.EVENT_SUMMARY_KEY || "");
    if (!rows) {
      return sendJson(res, 200, {
        ok: false,
        error: "summary_unavailable",
        hint: "SUPABASE_URL·SUPABASE_ANON_KEY 설정, supabase/migration_v4_events.sql·migration_v7_event_counts_lock.sql 실행과 집계 키 해시 등록을 확인하세요."
      });
    }
    const totals = {};
    for (const r of rows) totals[r.name] = (totals[r.name] || 0) + Number(r.n || 0);
    return sendJson(res, 200, { ok: true, days, totals, rows });
  }
  if (!methodGuard(req, res, "POST")) return;
  if (!allow(clientIp(req))) return sendJson(res, 429, { ok: false, error: "rate_limited" });

  const body = readBody(req) || {};
  const name = String(body.name || "");
  if (!EVENTS.has(name)) return sendJson(res, 400, { ok: false, error: "bad_event" });
  const row = { name, ref: cleanRef(body.ref) || null, path: cleanPath(body.path) };

  const stored = await insertEvent(row);
  // Supabase에 못 넣어도 Vercel 로그(Observability → Logs에서 "kbr_event" 검색)로는 셀 수 있다.
  console.log("kbr_event", JSON.stringify({ ...row, stored }));
  return sendJson(res, 202, { ok: true, stored });
}

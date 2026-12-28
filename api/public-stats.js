// v35.1 (2026-12-28): 공개 익명 집계 — 홍보 성과 대시보드(미니앱)가 버튼 한 번으로 실시간 조회
// GET /api/public-stats?days=7   (days: 1~30 클램프, 기본 7)
//
// 반환은 개인정보 없는 익명 숫자 합계뿐이다.
//   {
//     ok: true,
//     days,                                 // 1~30
//     updatedAt,                            // ISO 시각
//     totals: { referral_visit, pharmacist_card_open, outbound_click, nearby_store },
//     byRef: { instagram: 3, ..., other: 1 }, // referral_visit의 ?ref= 채널별 건수, 상위 20개
//     daily: [ { date, referral_visit, pharmacist_card_open, outbound_click, nearby_store } ]
//   }                                       // daily: 최근 days일(오늘 포함, KST), 오름차순. totals = daily 합
//
// - 개별 이벤트 행 · 경로(path) · 원시 레퍼러 URL · IP · UA · 비밀키 · 에러 스택 · 환경변수 이름은
//   응답에 절대 넣지 않는다. 반환하는 문자열은 날짜(date)·시각(updatedAt)·공개 채널 키(byRef)뿐이다.
// - byRef는 명시적 허용 목록(ALLOWED_REFS)의 공식 채널 키만 그대로 내보낸다. 목록 밖의 임의 값
//   (전화번호·이름·닉네임 같은 개인정보 형태 입력 포함)은 원문을 절대 내보내지 않고 "other"로 합산한다.
//   ref가 없는 방문(null·"(none)")은 예전처럼 byRef에서 뺀다(합계에는 포함).
// - 집계는 기존 /api/event?summary=1 과 같은 Supabase RPC(kbr_event_summary)를 서버 안에서만 호출해 읽는다.
//   EVENT_SUMMARY_KEY는 RPC 인증에만 쓰고 응답·로그에 쓰지 않는다.
// - 테스트 유입(ref가 audit_test_* · test_* · test-*)은 합계·채널별·일별에서 제외한다(분리).
// - 기존 /api/event(POST 기록, GET 요약 + EVENT_SUMMARY_KEY 보호)는 수정하지 않는다.
import { methodGuard } from "../lib/http.js";

/** 공개 집계에 내보내는 이벤트 4종(순서 고정). */
export const PUBLIC_EVENTS = ["referral_visit", "pharmacist_card_open", "outbound_click", "nearby_store"];

const TOP_REFS = 20;
const KST_OFFSET_MS = 9 * 3600 * 1000;
const TEST_REF_RE = /^(?:audit_test|test)(?:[_-]|$)/; // 2026-12-25 점검용 audit_test_20261225 등
const CACHE_OK = "public, s-maxage=60, stale-while-revalidate=120";

/** 허용 목록 밖의 ref를 모아 두는 공개 키. */
export const OTHER_REF = "other";

/**
 * byRef에 그대로 공개해도 되는 공식 채널 키(명시적 허용 목록).
 * 2026-12-28 라이브 응답·저장소 문서·프로모션 스냅샷(promo-dashboard/data/cache.json 등)에서
 * 확인된 공식 채널 키만 둔다. 여기 없는 값은 모두 OTHER_REF("other")로 합산한다.
 */
export const ALLOWED_REFS = new Set([
  // 인스타그램·스레드
  "instagram", "ig", "ig_profile",
  "threads", "threads_bomi", "threads_bomi2", "threads_bomi18", "threads_bomi18v2",
  "ig_bomi_v3_ep2", "th_bomi_v3_ep2",
  // 유튜브
  "youtube", "youtube_profile", "youtube_short02", "youtube_short03", "youtube_short04",
  "yt", "yt_bomi", "yt_bomi18", "yt_bomi18v2", "yt_awards_v6", "yt_bomi_profile",
  "yt_bomi_v3_ep2", "yt_ep03",
  // 그 밖의 공식 채널·운영 태그
  "reddit", "disquiet", "influencer", "direct", "none", "weekly-check", "weekly_check"
]);

function kstDateString(ms) {
  return new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 10);
}

function shiftDate(dateStr, deltaDays) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + deltaDays * 86400000).toISOString().slice(0, 10);
}

/** 최근 `days`일 날짜 목록(KST, 오름차순, 마지막이 오늘). */
export function dateRangeKst(days, nowMs = Date.now()) {
  const end = kstDateString(nowMs);
  const out = [];
  for (let i = days - 1; i >= 0; i--) out.push(shiftDate(end, -i));
  return out;
}

/** 테스트 유입으로 분리할 ref인가. */
export function isTestRef(ref) {
  return TEST_REF_RE.test(String(ref == null ? "" : ref).trim().toLowerCase());
}

/**
 * referral_visit의 ref를 공개 byRef 키로 바꾼다.
 * - ref 없음(null·빈 값·"(none)") → null (byRef에서 제외, totals에는 포함)
 * - ALLOWED_REFS의 공식 채널 키 → 그대로(소문자 정규화)
 * - 그 밖의 임의 값(전화번호·이름·닉네임 등) → "other"로 합산. 원문은 절대 내보내지 않는다.
 */
export function publicRefKey(ref) {
  const raw = String(ref == null ? "" : ref).trim().toLowerCase();
  if (!raw || raw === "(none)") return null;
  if (raw === OTHER_REF || ALLOWED_REFS.has(raw)) return raw;
  return OTHER_REF;
}

function zeroTotals() {
  return { referral_visit: 0, pharmacist_card_open: 0, outbound_click: 0, nearby_store: 0 };
}

function clampDays(raw) {
  const n = parseInt(String(raw == null ? "" : raw), 10);
  if (!Number.isFinite(n)) return 7;
  return Math.min(Math.max(n, 1), 30);
}

/**
 * RPC kbr_event_summary 결과(day, name, ref, n 행)를 공개 응답 모양으로 바꾼다.
 * 허용한 4종·요청 기간 안의 행만 더하고, 테스트 유입은 뺀다. 원본 행은 돌려주지 않는다.
 * byRef에는 ALLOWED_REFS의 공식 채널 키와 OTHER_REF("other")만 들어간다.
 */
export function buildPublicStats(rows, days, nowMs = Date.now()) {
  const dates = dateRangeKst(days, nowMs);
  const byDate = new Map(dates.map((date) => [date, { date, ...zeroTotals() }]));
  const totals = zeroTotals();
  const refCounts = new Map();

  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || typeof row !== "object") continue;
    const name = String(row.name || "");
    if (!PUBLIC_EVENTS.includes(name)) continue;
    const cell = byDate.get(String(row.day || ""));
    if (!cell) continue;                              // 요청 기간 밖
    const ref = row.ref == null ? "(none)" : String(row.ref);
    if (isTestRef(ref)) continue;                     // 테스트 유입은 분리
    const n = Math.trunc(Number(row.n));
    if (!Number.isFinite(n) || n <= 0) continue;

    cell[name] += n;
    totals[name] += n;
    if (name === "referral_visit") {
      const key = publicRefKey(ref);                  // 허용 목록 밖은 "other"로 합산(원문 비노출)
      if (key) refCounts.set(key, (refCounts.get(key) || 0) + n);
    }
  }

  const topRefs = [...refCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_REFS);

  return {
    days,
    totals,
    byRef: Object.fromEntries(topRefs),
    daily: dates.map((date) => byDate.get(date))
  };
}

/** 기존 /api/event?summary=1 과 같은 RPC를 서버에서만 호출한다. 실패하면 null(원인은 밖으로 내보내지 않는다). */
async function readSummaryRows(since, env) {
  const url = String(env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_ANON_KEY || "";
  const summaryKey = env.EVENT_SUMMARY_KEY || "";
  if (!url || !key || !summaryKey) return null;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/kbr_event_summary`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_key: summaryKey, p_since: since })
    });
    if (!r || !r.ok) return null;
    const rows = await r.json();
    return Array.isArray(rows) ? rows : null;
  } catch (_) {
    return null;
  }
}

function send(res, status, body, cacheControl) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cacheControl);
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (!methodGuard(req, res, "GET")) return;

  const q = req.query || {};
  const days = clampDays(q.days);
  const nowMs = Date.now();
  const dates = dateRangeKst(days, nowMs);
  const rows = await readSummaryRows(dates[0], process.env);

  if (!rows) {
    // Supabase 미설정·RPC 실패·키 오류 모두 같은 답을 준다(환경변수 이름·원인·스택 노출 금지, 캐시 금지).
    return send(res, 503, { ok: false, error: "stats_unavailable" }, "no-store");
  }

  const stats = buildPublicStats(rows, days, nowMs);
  return send(res, 200, {
    ok: true,
    days: stats.days,
    updatedAt: new Date(nowMs).toISOString(),
    totals: stats.totals,
    byRef: stats.byRef,
    daily: stats.daily
  }, CACHE_OK);
}

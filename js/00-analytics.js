// ===== v25 분석·유입 추적 =====
//  - Vercel Web Analytics: 페이지뷰·리퍼러(어디서 왔는지)는 이 스크립트가 자동으로 센다.
//    index.html의 <script defer src="/_vercel/insights/script.js">보다 먼저 실행돼 window.va 큐를 만든다.
//  - 무료 Hobby 플랜에는 Custom Events가 없다(2026-12-13 Vercel 화면에서 확인: "Upgrade to a Pro team").
//    그래서 ?ref=reddit 유입 · 찜 목록 공유 · 쇼핑 리스트 만들기는 /api/event → Supabase kbr_events에 따로 센다.
//  - 개인정보는 보내지 않는다: 이벤트 이름 · 유입 출처(ref) · 경로 · 시각만.
//  - 이 파일은 가장 먼저 로드되므로(js/00) 뒤 파일의 함수를 부르면 안 된다. 필요한 순수 함수는 여기 안에 둔다.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

const REF_SESSION_KEY = "kbr_ref";            // 이번 방문의 유입 출처(탭이 닫히면 사라짐)
const REF_FIRST_KEY = "kbr_ref_first";        // 마지막으로 남은 유입 출처(기기에 남김, 확인용)
const REF_VISIT_KEY = "kbr_ref_visit_sent";   // referral_visit을 이미 보냈는지(같은 방문에 한 번만)
// v28: 전환 3종 — 약사 카드 열기 · 근처 매장 찾기 · 판매처/제휴 링크로 나가기
const ANALYTICS_NAMES = ["referral_visit", "share_saved_list", "create_shopping_list", "pharmacist_card_open", "nearby_store", "outbound_click"];

/** 유입 출처는 짧은 영문·숫자만 남긴다(주소에 실려 오는 값이라 그대로 쓰지 않는다). */
function cleanRef(v) {
  const s = String(v == null ? "" : v).toLowerCase().trim();
  if (s === "chatgpt.com") return "chatgpt";
  return /^[a-z0-9_-]{1,24}$/.test(s) ? s : "";
}

/** ?ref=reddit (또는 utm_source=reddit) → "reddit". 없거나 이상하면 "". */
function refFromSearch(search) {
  try {
    const q = new URLSearchParams(String(search || ""));
    return cleanRef(q.get("ref")) || cleanRef(q.get("utm_source"));
  } catch (_) { return ""; }
}

/** 이 방문의 유입 출처. 없으면 "". */
function referralRef() {
  try { return sessionStorage.getItem(REF_SESSION_KEY) || ""; } catch (_) { return ""; }
}

function analyticsPath() {
  try { return String(location.pathname || "/").slice(0, 80); } catch (_) { return "/"; }
}

/**
 * 이벤트 하나를 보낸다(실패해도 화면은 그대로).
 *  - window.va('event')는 Pro로 올리면 Vercel Analytics에 바로 잡힌다(Hobby에서는 무시됨).
 *  - /api/event는 Hobby에서도 셀 수 있게 Supabase kbr_events에 남긴다.
 */
function analyticsSend(name, props) {
  if (ANALYTICS_NAMES.indexOf(name) < 0) return;
  const ref = referralRef();
  const extra = props && typeof props === "object" ? props : {};
  try { window.va("event", Object.assign({ name }, ref ? { ref } : {}, extra)); } catch (_) { /* 무시 */ }
  let body = "";
  try { body = JSON.stringify(Object.assign({ name }, ref ? { ref } : {}, { path: analyticsPath() }, extra)); } catch (_) { return; }
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/event", new Blob([body], { type: "application/json" }));
      return;
    }
  } catch (_) { /* 아래 fetch로 */ }
  try {
    fetch("/api/event", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body })
      .catch(() => { /* 조용히 */ });
  } catch (_) { /* 조용히 */ }
}

/** 첫 진입에서 유입 출처를 기억하고 referral_visit을 한 번 보낸다. */
(function trackReferralVisit() {
  if (typeof location === "undefined") return;
  try {
    const ref = refFromSearch(location.search);
    if (!ref) return;
    try { sessionStorage.setItem(REF_SESSION_KEY, ref); } catch (_) { /* 무시 */ }
    try { localStorage.setItem(REF_FIRST_KEY, ref); } catch (_) { /* 무시 */ }
    let sent = "";
    try { sent = sessionStorage.getItem(REF_VISIT_KEY) || ""; } catch (_) { /* 무시 */ }
    if (sent) return;
    try { sessionStorage.setItem(REF_VISIT_KEY, "1"); } catch (_) { /* 무시 */ }
    analyticsSend("referral_visit", { ref });
  } catch (_) { /* 추적 실패는 앱을 막지 않는다 */ }
})();

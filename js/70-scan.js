// KBeauty Radar — 성분 분석·사진 스캔(OCR)·무료 횟수
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// ---- 성분 분석 (서버 결과를 화이트리스트 렌더) ----
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function postJson(url, body, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    let data = null;
    try { data = await res.json(); } catch (_) { /* HTML 오류 페이지 등 */ }
    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

// 결과 객체 → HTML. 서버가 준 필드 중 알려진 것만 꺼내 쓰고 전부 이스케이프한다.
function renderReport(result) {
  const d = t();
  const parts = [];
  const warnings = Array.isArray(result.warnings) ? result.warnings : [];
  const actives = Array.isArray(result.actives) ? result.actives : [];
  const ingredients = Array.isArray(result.ingredients) ? result.ingredients : [];

  for (const w of warnings) {
    const level = w.level === "warn" ? "warn" : "caution";
    const names = Array.isArray(w.names) && w.names.length ? ` — ${w.names.map(esc).join(", ")}` : "";
    parts.push(`
      <div class="ing-result-item ${level}">
        <span class="level-badge">⚠️ ${esc(level === "warn" ? d.levelWarn : d.levelCaution)}</span>
        <strong>${esc(w.label)}</strong>${names}
        <div style="font-size:13px; margin-top:4px;">${esc(w.reason)}</div>
        <div style="font-size:13px; margin-top:4px; font-weight:700;">👩‍⚕️ ${esc(d.askPharm)}</div>
      </div>`);
  }
  if (!warnings.length) {
    parts.push(`<div class="ing-result-item">✅ ${esc(d.noFlags)}</div>`);
  }
  if (actives.length) {
    parts.push(`<div class="result-h">${esc(d.activesLabel)}</div>`);
    for (const a of actives) {
      parts.push(`<div class="ing-result-item"><strong>${esc(a.name)}</strong><div style="font-size:13px; margin-top:4px;">${esc(a.note)}</div></div>`);
    }
  }
  if (ingredients.length) {
    parts.push(`<div class="result-h">${esc(d.listLabel)} (${ingredients.length})</div>`);
    parts.push(`<ul class="ing-list">${ingredients.map(i =>
      `<li class="${i.flagged ? "flag" : ""}"><span>${i.flagged ? "⚠️ " : ""}${esc(i.translated)}</span><span class="ko">${esc(i.ko)}</span></li>`
    ).join("")}</ul>`);
  }
  if (result.rawKo) {
    parts.push(`<details><summary class="result-h" style="cursor:pointer;">${esc(d.rawLabel)}</summary><div class="raw-ko" lang="ko">${esc(result.rawKo)}</div></details>`);
  }
  // 면책 문구는 스캔 패널 상단에 상시 노출(.disclaimer-fixed)되므로 결과 안에는 반복하지 않는다.
  return parts.join("");
}

function setStatus(el, msg, isError) {
  el.innerHTML = msg ? `<div class="status-box ${isError ? "error" : ""}">${esc(msg)}</div>` : "";
}

function errorMessage(status, data) {
  const d = t();
  const code = data && data.error;
  if (status === 0) return d.netFail;
  if (status === 429 || code === "rate_limited") return d.tooMany;
  if (code === "unreadable" || code === "bad_image") return d.readFail;
  return d.serverFail;
}

let analyzeSeq = 0;
async function analyzeIngredients() {
  const text = document.getElementById("ing-input").value;
  const out = document.getElementById("ing-results");
  if (!text.trim()) {
    setStatus(out, t().emptyInput, false);
    return;
  }
  const seq = ++analyzeSeq;
  let resp;
  try {
    resp = await postJson("/api/analyze", { text, lang: state.lang || "en" }, 15000);
  } catch (_) {
    resp = { status: 0, data: null };
  }
  if (seq !== analyzeSeq) return; // 더 최근 요청이 있으면 무시
  if (resp.status === 200 && resp.data && resp.data.ok) {
    out.innerHTML = renderReport(resp.data);
  } else {
    setStatus(out, errorMessage(resp.status, resp.data), true);
  }
}

// 긴 변 1280px, JPEG q0.8로 줄여서 data URL로 만든다.
function resizeImage(file, maxSide = 1280, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
    img.src = url;
  });
}

// ---- OCR 무료 1일 3회 (기기 로컬 날짜 기준, 성공한 스캔만 차감) ----
const FREE_SCANS = 3;
function localDate() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
function getQuota() {
  let q = null;
  try { q = JSON.parse(localStorage.getItem("kbr_scan_quota") || "null"); } catch (_) { q = null; }
  const today = localDate();
  if (!q || q.date !== today || !Number.isFinite(q.used)) q = { date: today, used: 0 };
  return q;
}
function scansLeft() { return Math.max(0, FREE_SCANS - getQuota().used); }
function useScan() {
  const q = getQuota();
  q.used += 1;
  localStorage.setItem("kbr_scan_quota", JSON.stringify(q));
}
function renderQuota() {
  const d = t();
  const left = scansLeft();
  document.getElementById("upload-box").classList.toggle("hidden", left === 0);
  document.getElementById("quota-out").classList.toggle("hidden", left !== 0);
  document.getElementById("ui-quota-out").textContent = d.quotaOut;
  document.getElementById("quota-left").textContent = left > 0 ? d.quotaLeft.replace("{n}", left) : "";
}

let scanSeq = 0;
async function scanLabel(file) {
  const status = document.getElementById("scan-status");
  const out = document.getElementById("scan-results");
  if (scansLeft() === 0) { renderQuota(); return; }
  const seq = ++scanSeq;
  out.innerHTML = "";
  setStatus(status, t().scanning, false);
  let resp;
  try {
    const image = await resizeImage(file);
    resp = await postJson("/api/scan", { image, lang: state.lang || "en" }, 60000);
  } catch (err) {
    resp = err && err.message === "decode" ? { status: 422, data: { error: "bad_image" } } : { status: 0, data: null };
  }
  if (seq !== scanSeq) return;
  if (resp.status === 200 && resp.data && resp.data.ok) {
    useScan();
    track("scan", "ok");
    setStatus(status, "", false);
    out.innerHTML = renderReport(resp.data);
  } else {
    // 실패(unreadable/upstream/네트워크)는 차감하지 않는다. 폴백: 직접 입력 경로로 안내
    track("scan", "fail");
    setStatus(status, errorMessage(resp.status, resp.data), true);
    document.getElementById("ing-input").focus();
  }
  renderQuota();
}

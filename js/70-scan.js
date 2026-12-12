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
  // v21: 키가 없는 서버면 무료 OCR 모드 — 기기에서 읽으니 하루 3회 제한이 없다
  if (scanMode === null && typeof getConfig === "function") {
    scanMode = "checking";
    getConfig().then(cfg => { scanMode = cfg && cfg.scanAi === false ? "free" : "ai"; renderQuota(); });
  }
  if (scanMode === "free") {
    document.getElementById("upload-box").classList.remove("hidden");
    document.getElementById("quota-out").classList.add("hidden");
    document.getElementById("quota-left").textContent = d.ocrFreeMode;
    return;
  }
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
  if (scanMode === "free") return freeOcrScan(file);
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
  } else if (shouldUseFreeOcr(resp.status, resp.data)) {
    // v21: 서버에 AI 키가 없거나(503 no_key) AI가 응답하지 않으면 무료 OCR로 바로 다시 읽는다
    scanMode = "free";
    renderQuota();
    return freeOcrScan(file);
  } else {
    // 실패(unreadable/upstream/네트워크)는 차감하지 않는다. 폴백: 직접 입력 경로로 안내
    track("scan", "fail");
    setStatus(status, errorMessage(resp.status, resp.data), true);
    document.getElementById("ing-input").focus();
  }
  renderQuota();
}

// ---- v21: 무료 OCR 폴백 (ANTHROPIC_API_KEY가 없을 때) ----
// Tesseract.js(Apache-2.0)를 필요할 때만 jsDelivr에서 불러와 기기 안에서 kor+eng로 읽는다(사진은 서버로 보내지 않는다).
// 읽은 글자 → ① 133종 + 약국템 이름 매칭(matchProductsFromText) ② 서버 성분 사전 분석(/api/analyze, AI 호출 없음)
let scanMode = null;   // null(아직 모름) | "checking" | "ai" | "free"
const TESSERACT_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js";
let tesseractLoading = null;
function shouldUseFreeOcr(status, data) {
  const code = data && data.error;
  return code === "no_key" || status === 503 || code === "upstream";
}
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (tesseractLoading) return tesseractLoading;
  tesseractLoading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = TESSERACT_URL;
    s.async = true;
    s.crossOrigin = "anonymous";
    s.onload = () => (window.Tesseract ? resolve() : reject(new Error("load")));
    s.onerror = () => { tesseractLoading = null; reject(new Error("load")); };
    document.head.appendChild(s);
  });
  return tesseractLoading;
}
async function ocrText(dataUrl) {
  await loadTesseract();
  const worker = await window.Tesseract.createWorker(["kor", "eng"]);
  try {
    const { data } = await worker.recognize(dataUrl);
    return (data && data.text) || "";
  } finally {
    worker.terminate();
  }
}
function ocrMatchesHtml(matches) {
  const d = t();
  const lang = state.lang || "en";
  if (!matches.length) return "";
  const rows = matches.map(m => {
    const it = m.kind === "beauty" ? findBeauty(m.id) : ITEMS.find(x => x.id === m.id);
    if (!it) return "";
    const name = (it.title && (it.title[lang] || it.title.en)) || it.krName;
    return `<li><button class="ocr-hit" type="button" data-ocr-open="${esc(m.id)}">
      ${productThumbHtml(m.kind === "beauty" ? it : { ...it, kind: "item" }, 44)}
      <span class="ocr-hit-text"><span class="ocr-hit-name">${esc(name)}</span>${it.krName && it.krName !== name ? `<span class="ocr-hit-kr" lang="ko">${esc(it.krName)}</span>` : ""}</span>
      <span class="ocr-hit-go">${esc(d.ocrOpen)} ›</span></button></li>`;
  }).join("");
  return `<div class="result-h">${esc(d.ocrMatchHead)}</div><ul class="ocr-hits">${rows}</ul>`;
}
async function freeOcrScan(file) {
  const d = t();
  const status = document.getElementById("scan-status");
  const out = document.getElementById("scan-results");
  const seq = ++scanSeq;
  out.innerHTML = "";
  setStatus(status, d.ocrLoading, false);
  let text = "";
  try {
    const image = await resizeImage(file, 1600, 0.9);   // OCR은 조금 더 크게
    text = await ocrText(image);
  } catch (err) {
    if (seq !== scanSeq) return;
    track("scan", "ocr_fail");
    setStatus(status, err && err.message === "decode" ? d.readFail : d.ocrLoadFail, true);
    document.getElementById("ing-input").focus();
    return;
  }
  if (seq !== scanSeq) return;
  const clean = text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (ocrNorm(clean).length < 4) {
    track("scan", "ocr_fail");
    setStatus(status, d.ocrFail, true);
    document.getElementById("ing-input").focus();
    return;
  }
  const matches = matchProductsFromText(clean, WEEKLY.status === "ok" ? WEEKLY.data.beauty : [], ITEMS);
  // 읽은 글자는 직접 입력 칸에도 넣어 둔다 — 고쳐서 다시 분석할 수 있게
  const box = document.getElementById("ing-input");
  if (box) box.value = clean;
  let report = null;
  try {
    const resp = await postJson("/api/analyze", { text: clean, lang: state.lang || "en" }, 15000);
    if (resp.status === 200 && resp.data && resp.data.ok) report = resp.data;
  } catch (_) { /* 성분 분석이 안 돼도 상품 후보와 읽은 글자는 보여 준다 */ }
  if (seq !== scanSeq) return;
  track("scan", "ocr_ok");
  setStatus(status, "", false);
  out.innerHTML = `<div class="ocr-note">ℹ️ ${esc(d.ocrNote)}</div>` + ocrMatchesHtml(matches) +
    renderReport(Object.assign({ warnings: [], actives: [], ingredients: [] }, report || {}, { rawKo: clean }));
  out.querySelectorAll("[data-ocr-open]").forEach(b => b.onclick = () => openCardModal(b.dataset.ocrOpen));
}

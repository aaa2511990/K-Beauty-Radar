// v13 매장 도구: 바코드 스캔 · 직원에게 보여주는 쇼핑 리스트(+매장 필수 문장·공유) · 택스리펀 계산기 · 내 피부 타입
// 순수 계산은 05-pure.js(normBarcode·matchBarcode·taxRefundInfo·skinWarnings·skinFirst·savedOliveyoungTotal)에 있다.

// ---- 저장값 (깨져 있어도 앱이 멈추지 않게) ----
function readStoredObject(key) {
  try { const v = JSON.parse(localStorage.getItem(key) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  catch (e) { return {}; }
}
function mySkin() { const v = localStorage.getItem("kbr_myskin"); return SKIN_TYPES.includes(v) ? v : ""; }
function storeAllItems() { return [...(WEEKLY.data ? WEEKLY.data.beauty : []), ...ITEMS]; }
function itemName(item, lang) { return (item.title && (item.title[lang] || item.title.en)) || item.krName || item.id; }

// ======================= 1) 바코드 스캔 =======================
// 연결 순서: ① weekly-hot.json의 barcodes ② 이 폰에서 사용자가 한 번 연결해 둔 값(kbr_barcodes).
// 카메라: 안드로이드 크롬 등은 브라우저 내장 BarcodeDetector, 없으면(아이폰 사파리 등) assets/vendor의 ZXing을 그때 불러온다.
const BC_LEARNED_KEY = "kbr_barcodes";
const ZXING_SRC = "./assets/vendor/zxing-library-0.21.3.min.js";
const bc = { stream: null, timer: 0, reader: null, run: 0 };
let zxingLoading = null;

function bcLearned() { return readStoredObject(BC_LEARNED_KEY); }
function bcLearn(code, id) {
  const all = bcLearned();
  all[code] = id;
  const keys = Object.keys(all);
  if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(k => delete all[k]);   // 오래된 것부터 정리
  try { localStorage.setItem(BC_LEARNED_KEY, JSON.stringify(all)); } catch (e) { /* 저장 공간 없음: 이번만 연다 */ }
}
function bcChipHtml() { return `<button class="chip sugg" type="button" id="btn-bc-open">${esc(t().bcChip)}</button>`; }

function loadZxing() {
  if (window.ZXing) return Promise.resolve();
  if (zxingLoading) return zxingLoading;
  zxingLoading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = ZXING_SRC;
    s.onload = () => window.ZXing ? resolve() : reject(new Error("zxing"));
    s.onerror = () => { zxingLoading = null; reject(new Error("zxing")); };
    document.head.appendChild(s);
  });
  return zxingLoading;
}

function bcSetStatus(text) { document.getElementById("bc-status").textContent = text || ""; }

function openBarcode() {
  const d = t();
  document.getElementById("bc-title").textContent = d.bcTitle;
  document.getElementById("bc-hint").textContent = d.bcHint;
  document.getElementById("bc-manual").placeholder = d.bcManualPh;
  document.getElementById("bc-manual").value = "";
  document.getElementById("bc-manual-btn").textContent = d.bcManualBtn;
  document.getElementById("bc-result").innerHTML = "";
  document.getElementById("bc-modal").classList.add("open");
  bcStart();
  track("barcode", "open");
}

function closeBarcode() {
  bcStop();
  document.getElementById("bc-modal").classList.remove("open");
}

async function bcStart() {
  const d = t();
  bcStop();
  const run = ++bc.run;   // 닫았다 다시 연 경우 이전 시도의 결과는 버린다
  const video = document.getElementById("bc-video");
  const wrap = document.getElementById("bc-video-wrap");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { bcSetStatus(d.bcNoCam); return; }
  bcSetStatus(d.bcLoading);
  try {
    let formats = [];
    if ("BarcodeDetector" in window) {
      formats = ["ean_13", "ean_8", "upc_a", "upc_e"];
      try { const sup = await window.BarcodeDetector.getSupportedFormats(); formats = formats.filter(f => sup.includes(f)); } catch (e) { /* 목록을 못 받으면 그대로 시도 */ }
    }
    if (formats.length) {
      const detector = new window.BarcodeDetector({ formats });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (run !== bc.run) { stream.getTracks().forEach(tr => tr.stop()); return; }
      bc.stream = stream;
      video.srcObject = stream;
      wrap.classList.remove("hidden");
      await video.play().catch(() => {});
      bcSetStatus("");
      const tick = async () => {
        if (run !== bc.run) return;
        try {
          const codes = video.readyState >= 2 ? await detector.detect(video) : [];
          const hit = codes.find(c => normBarcode(c.rawValue));
          if (hit && run === bc.run) { bcFound(hit.rawValue, true); return; }
        } catch (e) { /* 한 프레임 실패는 무시 */ }
        bc.timer = setTimeout(tick, 250);
      };
      tick();
      return;
    }
    await loadZxing();
    if (run !== bc.run) return;
    const Z = window.ZXing;
    const hints = new Map();
    hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
    bc.reader = new Z.BrowserMultiFormatReader(hints);
    wrap.classList.remove("hidden");
    await bc.reader.decodeFromConstraints({ video: { facingMode: "environment" } }, video, (result) => {
      if (result && run === bc.run && normBarcode(result.getText())) bcFound(result.getText(), true);
    });
    if (run === bc.run) bcSetStatus("");
  } catch (e) {
    if (run !== bc.run) return;
    bcStop();
    bcSetStatus(e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? d.bcDenied : d.bcNoCam);
  }
}

function bcStop() {
  bc.run++;
  clearTimeout(bc.timer);
  if (bc.reader) { try { bc.reader.reset(); } catch (e) { /* 이미 멈춤 */ } bc.reader = null; }
  if (bc.stream) { bc.stream.getTracks().forEach(tr => tr.stop()); bc.stream = null; }
  const video = document.getElementById("bc-video");
  if (video) video.srcObject = null;
  const wrap = document.getElementById("bc-video-wrap");
  if (wrap) wrap.classList.add("hidden");
}

/** 읽은(또는 입력한) 바코드 처리. fromCamera면 체크숫자는 이미 디코더가 확인했다. */
function bcFound(raw, fromCamera) {
  const d = t();
  const code = barcodeKey(raw);
  if (!code || (!fromCamera && !gtinCheckOk(code))) { bcSetStatus(d.bcInvalid); return; }
  bcStop();
  if (navigator.vibrate) navigator.vibrate(60);
  const hit = matchBarcode(code, storeAllItems(), bcLearned());
  if (hit) {
    closeBarcode();
    track("barcode", hit.source);
    openCardModal(hit.id);
    return;
  }
  track("barcode", "nomatch");
  bcSetStatus("");
  bcShowLink(code);
}

function bcShowLink(code) {
  const d = t();
  const box = document.getElementById("bc-result");
  box.innerHTML = `<div class="status-box">
      <div><strong>${esc(d.bcNoMatch.replace("{code}", code))}</strong></div>
      ${isKoreanBarcode(code) ? `<div class="b-sub">${esc(d.bcKorean)}</div>` : ""}
      <div class="b-sub" style="margin-top:8px;">${esc(d.bcLinkTitle)}</div>
      <input class="search-input" id="bc-link-q" placeholder="${esc(d.bcLinkPh)}" style="margin-top:8px;" autocomplete="off">
      <ul class="bc-link-list" id="bc-link-list"></ul>
      <button class="btn btn-ghost" id="btn-bc-rescan" type="button" style="width:100%; margin-top:8px;">${esc(d.bcRescan)}</button>
    </div>`;
  const input = document.getElementById("bc-link-q");
  const list = document.getElementById("bc-link-list");
  const lang = state.lang || "en";
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { list.innerHTML = ""; return; }
    const rows = storeAllItems().filter(it => [itemName(it, lang), it.title && it.title.en, it.krName, it.brand].join(" ").toLowerCase().includes(q)).slice(0, 6);
    list.innerHTML = rows.length ? rows.map(it => `<li><span>${esc(itemName(it, lang))}${it.krName && it.krName !== itemName(it, lang) ? `<span class="b-sub" lang="ko"> · ${esc(it.krName)}</span>` : ""}</span>
        <button class="btn btn-primary" type="button" data-bc-link="${esc(it.id)}">${esc(d.bcLinkBtn)}</button></li>`).join("")
      : `<li class="b-sub">${esc(d.bcNoResult)}</li>`;
    list.querySelectorAll("[data-bc-link]").forEach(b => b.onclick = () => {
      bcLearn(code, b.dataset.bcLink);
      closeBarcode();
      track("barcode", "learn");
      openCardModal(b.dataset.bcLink);
    });
  };
  input.oninput = draw;
  document.getElementById("btn-bc-rescan").onclick = () => { box.innerHTML = ""; bcStart(); };
  input.focus();
}

// ======================= 2) 직원에게 보여주는 쇼핑 리스트 =======================
const FOUND_KEY = "kbr_found";
function foundIds() { return readStoredArray(FOUND_KEY); }
function setFound(ids) { try { localStorage.setItem(FOUND_KEY, JSON.stringify(ids)); } catch (e) { /* 무시 */ } }

function openStaffList() {
  const d = t();
  const items = savedList();
  if (!items.length) return;
  // 찜에서 빠진 상품의 체크는 정리한다
  setFound(foundIds().filter(id => items.some(x => x.id === id)));
  document.getElementById("list-sub").textContent = d.listSub;
  document.getElementById("list-phrase-title").textContent = d.phraseTitle;
  document.getElementById("btn-list-share").textContent = "↗ " + d.listShare;
  document.getElementById("list-phrase-show").classList.add("hidden");
  document.getElementById("list-phrases").innerHTML = Object.keys(STAFF_PHRASES_KO).map(k =>
    `<button class="chip" type="button" data-phrase="${k}">${esc((d.phrases && d.phrases[k]) || STAFF_PHRASES_KO[k])}</button>`).join("");
  document.querySelectorAll("#list-phrases [data-phrase]").forEach(b => b.onclick = () => showPhrase(b.dataset.phrase));
  renderStaffList();
  document.getElementById("list-modal").classList.add("open");
  track("stafflist", String(items.length));
  analyticsSend("create_shopping_list", { count: items.length });   // v25: 쇼핑 리스트 만들기 수
}

function renderStaffList() {
  const d = t();
  const lang = state.lang || "en";
  const items = savedList();
  const found = new Set(foundIds());
  const box = document.getElementById("list-items");
  box.innerHTML = items.map(item => {
    const name = itemName(item, lang);
    const price = savedPriceText(item, lang);
    const sub = [!isKo(lang) && name !== item.krName ? name : "", price].filter(Boolean).join(" · ");
    return `<li><button class="staff-row ${found.has(item.id) ? "done" : ""}" type="button" data-found="${esc(item.id)}" aria-pressed="${found.has(item.id)}">
      <span class="staff-check" aria-hidden="true">${found.has(item.id) ? "✓" : ""}</span>
      <span class="staff-text"><span class="staff-kr" lang="ko">${esc(item.krName || name)}</span>${sub ? `<span class="staff-sub">${esc(sub)}</span>` : ""}</span>
    </button></li>`;
  }).join("");
  document.getElementById("list-count").textContent = d.listFound.replace("{n}", String(items.filter(x => found.has(x.id)).length)).replace("{total}", String(items.length));
  box.querySelectorAll("[data-found]").forEach(b => b.onclick = () => {
    const cur = new Set(foundIds());
    if (cur.has(b.dataset.found)) cur.delete(b.dataset.found); else cur.add(b.dataset.found);
    setFound([...cur]);
    renderStaffList();
  });
}

/** 매장 필수 문장: 한국어를 크게, 내 언어 뜻을 작게. 다시 누르면 닫힌다. */
function showPhrase(key) {
  const d = t();
  const el = document.getElementById("list-phrase-show");
  if (!el.classList.contains("hidden") && el.dataset.key === key) { el.classList.add("hidden"); return; }
  el.dataset.key = key;
  el.innerHTML = `<div class="staff-phrase-kr" lang="ko">${esc(STAFF_PHRASES_KO[key])}</div>${isKo(state.lang) ? "" : `<div class="staff-sub">${esc(d.phrases[key])}</div>`}`;
  el.classList.remove("hidden");
}

/** 리스트를 메시지로 보내기(동행·숙소 직원·나중에 다시 보기). 공유가 안 되면 복사. */
async function shareStaffList() {
  const d = t();
  const lang = state.lang || "en";
  const lines = savedList().map(item => {
    const name = itemName(item, lang);
    return "• " + (item.krName || name) + (!isKo(lang) && name !== item.krName ? ` (${name})` : "");
  });
  const text = ["이 상품들을 찾고 있어요. 어디에 있나요?", ...lines, "", "KBeauty Radar · " + location.origin].join("\n");
  try {
    if (navigator.share) { await navigator.share({ title: "KBeauty Radar", text }); return markSavedListShared(); }
    await navigator.clipboard.writeText(text);
    toast(d.listCopied);
  } catch (e) {
    if (e && e.name === "AbortError") return;   // 사용자가 공유 창을 닫음
    try { await navigator.clipboard.writeText(text); toast(d.listCopied); } catch (e2) { return; }  // 복사도 안 되면 조용히
  }
  markSavedListShared();
}

/** v25: 찜 목록 공유가 실제로 끝났을 때(공유 시트·복사) 한 번 센다. */
function markSavedListShared() {
  track("stafflist", "share");
  analyticsSend("share_saved_list", { count: savedList().length });
}

// ======================= 3) 택스리펀 계산기 (찜 탭) =======================
let taxTyped = "";   // 사용자가 직접 넣은 값(없으면 찜한 올영 합계를 쓴다)

function taxResultText(total) {
  const d = t();
  const r = taxRefundInfo(total);
  if (r.status === "under") return d.taxUnder.replace("{won}", won(r.short));
  if (r.status === "instant") return d.taxInstant.replace("{low}", won(r.low)).replace("{high}", won(r.high));
  if (r.status === "airport") return d.taxAirport.replace("{low}", won(r.low)).replace("{high}", won(r.high));
  return "";
}

/** 찜 목록 아래 도구: 리스트 버튼 + 택스리펀 계산기(한국어 화면은 계산기 없음). renderSaved가 부른다. */
function renderSavedTools(items) {
  const d = t();
  const box = document.getElementById("saved-tools");
  if (!box) return;
  const showTax = !isKo(state.lang || "en");
  const sum = savedOliveyoungTotal(items);
  if (!items.length && !showTax) { box.innerHTML = ""; return; }
  const value = taxTyped || (sum ? String(sum) : "");
  box.innerHTML = `
    ${items.length ? `<button class="btn btn-primary save-wide" type="button" id="btn-staff-list">${esc(d.listBtn)}</button>` : ""}
    ${showTax ? `<section class="tax-calc">
      <h3>${esc(d.taxTitle)}</h3>
      <input class="search-input" id="tax-input" type="number" inputmode="numeric" min="0" step="100" placeholder="${esc(d.taxPh)}" value="${esc(value)}" aria-label="${esc(d.taxPh)}">
      ${sum ? `<button class="link-btn" type="button" id="btn-tax-saved">${esc(d.taxSaved.replace("{won}", won(sum)))}</button>` : ""}
      <p class="tax-result" id="tax-result" aria-live="polite">${esc(taxResultText(value))}</p>
      <p class="b-sub">${esc(d.taxFoot)}</p>
    </section>` : ""}`;
  const listBtn = document.getElementById("btn-staff-list");
  if (listBtn) listBtn.onclick = openStaffList;
  const input = document.getElementById("tax-input");
  if (input) input.oninput = () => {
    taxTyped = input.value;
    document.getElementById("tax-result").textContent = taxResultText(input.value);
  };
  const savedBtn = document.getElementById("btn-tax-saved");
  if (savedBtn) savedBtn.onclick = () => {
    taxTyped = "";
    input.value = String(sum);
    document.getElementById("tax-result").textContent = taxResultText(sum);
  };
}

// ======================= 4) 내 피부 타입 (한 번만 묻는다) =======================
let mySkinAsking = false;   // ‘바꾸기’를 눌러 다시 고르는 중

function setMySkin(skin) {
  try {
    if (SKIN_TYPES.includes(skin)) localStorage.setItem("kbr_myskin", skin);
    else { localStorage.removeItem("kbr_myskin"); localStorage.setItem("kbr_myskin_skip", "1"); }   // 건너뛰기 = 끄기
  } catch (e) { /* 무시 */ }
  mySkinAsking = false;
  track("myskin", skin || "skip");
  renderBeauty();
}

/** 화장품 목록 위: 처음엔 피부 타입을 묻고, 고른 뒤에는 한 줄로 알려 준다. renderBeauty가 부른다. */
function renderMySkinBox() {
  const el = document.getElementById("myskin-box");
  if (!el) return;
  const d = t();
  const skin = mySkin();
  if (WEEKLY.status !== "ok") { el.innerHTML = ""; return; }
  if (skin && !mySkinAsking) {
    el.innerHTML = `<div class="myskin-on">${esc(d.mySkinOn.replace("{skin}", d.skin[skin] || skin))}
      <button class="link-btn" type="button" id="btn-myskin-change">${esc(d.mySkinChange)}</button></div>`;
    document.getElementById("btn-myskin-change").onclick = () => { mySkinAsking = true; renderMySkinBox(); };
    return;
  }
  if (!skin && !mySkinAsking && localStorage.getItem("kbr_myskin_skip") === "1") { el.innerHTML = ""; return; }
  el.innerHTML = `<div class="myskin-ask">
    <div>${esc(d.mySkinAsk)}</div>
    <div class="chips">${SKIN_TYPES.map(k => `<button class="chip ${skin === k ? "active" : ""}" type="button" data-myskin="${k}" aria-pressed="${skin === k}">${esc(d.skin[k] || k)}</button>`).join("")}
      <button class="chip" type="button" data-myskin="">${esc(d.mySkinSkip)}</button></div>
  </div>`;
  el.querySelectorAll("[data-myskin]").forEach(b => b.onclick = () => setMySkin(b.dataset.myskin));
}

/** 목록 정렬: 인기순이고 피부 필터를 따로 고르지 않았을 때만 내 피부 제품을 앞으로 */
function applyMySkinOrder(list) {
  const skin = mySkin();
  return skin && state.sort === "popular" && state.skin === "all" ? skinFirst(list, skin) : list;
}
/** 목록 행의 ‘내 피부에 맞음’ 표시(피부 필터를 고른 상태면 모두 맞으므로 안 붙인다) */
function mySkinFitHtml(item) {
  const skin = mySkin();
  return skin && state.skin === "all" && skinMatches(item, skin) ? `<span class="b-eff b-fit">✓ ${esc(t().mySkinFit)}</span>` : "";
}

/** 상품 카드 팝업: 내 피부 기준으로 확인할 성분. openCardModal이 부른다. */
function renderModalSkin(item) {
  const el = document.getElementById("modal-skin");
  if (!el) return;
  const d = t();
  const skin = mySkin();
  if (!skin || !item || item.kind !== "beauty") { el.classList.add("hidden"); el.innerHTML = ""; return; }
  const warns = skinWarnings(item, skin);
  const label = d.skin[skin] || skin;
  if (warns.length) {
    el.className = "skin-warn";
    el.innerHTML = `<strong>⚠️ ${esc(d.mySkinWarnTitle.replace("{skin}", label))}</strong>
      <ul>${warns.map(k => `<li>${esc(d.warn[k])}</li>`).join("")}</ul>
      <div class="b-sub">${esc(d.mySkinNote)}</div>`;
  } else if (skinMatches(item, skin)) {
    el.className = "skin-fit";
    el.textContent = `✓ ${d.mySkinFit} (${label})`;
  } else {
    el.className = "hidden";
    el.innerHTML = "";
  }
}

// ---- 이벤트 ----
document.getElementById("btn-close-bc").onclick = closeBarcode;
document.getElementById("bc-modal").onclick = (e) => { if (e.target.id === "bc-modal") closeBarcode(); };
document.getElementById("bc-manual-form").onsubmit = (e) => {
  e.preventDefault();
  bcFound(document.getElementById("bc-manual").value, false);
};
document.getElementById("btn-close-list").onclick = () => document.getElementById("list-modal").classList.remove("open");
document.getElementById("list-modal").onclick = (e) => { if (e.target.id === "list-modal") e.target.classList.remove("open"); };
document.getElementById("btn-list-share").onclick = shareStaffList;
// 다른 앱으로 넘어가면 카메라를 끄고, 돌아오면 다시 켠다
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (bc.stream || bc.reader) bcStop(); return; }
  const open = document.getElementById("bc-modal").classList.contains("open");
  if (open && !bc.stream && !bc.reader && !document.getElementById("bc-result").innerHTML) bcStart();
});

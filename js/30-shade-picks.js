// KBeauty Radar — 셰이드·퍼스널컬러 파인더, 남자/선물 픽
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// ---- v7: 🎨 글로벌 셰이드·퍼스널컬러 파인더 (data/shades.json) ----
const SHADES = { status: "loading", data: null };
async function loadShades() {
  SHADES.status = "loading";
  renderShade();
  try {
    const res = await fetch("./data/shades.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(String(res.status));
    const data = sanitizeShades(await res.json());
    if (!data) throw new Error("invalid");
    SHADES.data = data;
    SHADES.status = "ok";
  } catch (_) {
    SHADES.status = "fail";
    SHADES.data = null;
  }
  renderShade();
}

// ---- v7: 👨 남자·🎁 선물 픽 (data/gift-picks.json = 큐레이션) ----
const PICKS = { status: "loading", data: null };
async function loadPicks() {
  PICKS.status = "loading";
  try {
    const res = await fetch("./data/gift-picks.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(String(res.status));
    PICKS.data = sanitizePicks(await res.json());
    PICKS.status = PICKS.data ? "ok" : "fail";
  } catch (_) {
    PICKS.status = "fail";
    PICKS.data = null;
  }
  renderPicks();
}

function setTone(patch) {
  state.shade = { ...state.shade, ...patch };
  try { localStorage.setItem("kbr_shade", JSON.stringify(state.shade)); } catch (_) { /* 저장 실패는 무시 */ }
  renderShade();
  if (patch.depth || patch.undertone) track("shade", `${state.shade.depth}-${state.shade.undertone}`);
}

function renderShade() {
  const d = t();
  const lang = state.lang || "en";
  document.getElementById("shade-title").textContent = d.shadeTitle;
  document.getElementById("shade-sub").textContent = d.shadeSub;
  document.getElementById("shade-depth-label").textContent = d.shadeDepth;
  document.getElementById("shade-under-label").textContent = d.shadeUnder;
  document.getElementById("shade-known-label").textContent = d.shadeKnown;
  const resetBtn = document.getElementById("btn-shade-reset");
  resetBtn.textContent = d.shadeReset;
  resetBtn.onclick = () => setTone({ depth: "medium", undertone: "neutral", anchor: "" });

  const depthsEl = document.getElementById("shade-depths");
  const undersEl = document.getElementById("shade-unders");
  const sel = document.getElementById("shade-anchor");
  const body = document.getElementById("shade-body");
  if (SHADES.status !== "ok") {
    depthsEl.innerHTML = undersEl.innerHTML = "";
    sel.innerHTML = `<option value="">${esc(d.shadeAny)}</option>`;
    body.innerHTML = SHADES.status === "fail"
      ? `<div class="status-box error">${esc(d.shadeFail)}
          <button class="btn btn-ghost" type="button" id="btn-shade-retry" style="margin-top:8px;width:100%;">${esc(d.retry)}</button></div>`
      : `<div class="status-box">${esc(d.shadeLoading)}</div>`;
    const retry = document.getElementById("btn-shade-retry");
    if (retry) retry.onclick = loadShades;
    return;
  }
  const sd = SHADES.data;
  depthsEl.innerHTML = sd.depths.map(dp => `
    <button class="shade-pick ${dp.id === state.shade.depth ? "active" : ""}" type="button" data-depth="${esc(dp.id)}" aria-pressed="${dp.id === state.shade.depth}">
      <span class="sp-t">${esc(dp.label[lang] || dp.label.en)}</span>
      <span class="sp-s">${esc(dp.hint[lang] || dp.hint.en)}</span>
    </button>`).join("");
  depthsEl.querySelectorAll("[data-depth]").forEach(b => b.onclick = () => setTone({ depth: b.dataset.depth }));
  undersEl.innerHTML = sd.undertones.map(u => `
    <button class="shade-pick ${u.id === state.shade.undertone ? "active" : ""}" type="button" data-under="${esc(u.id)}" aria-pressed="${u.id === state.shade.undertone}">
      <span class="sp-t">${esc(u.label[lang] || u.label.en)}</span>
      <span class="sp-s">${esc(u.desc[lang] || u.desc.en)}</span>
    </button>`).join("");
  undersEl.querySelectorAll("[data-under]").forEach(b => b.onclick = () => setTone({ undertone: b.dataset.under }));

  sel.innerHTML = `<option value="">${esc(d.shadeAny)}</option>` + ["mac", "fenty"].map(sys => `<optgroup label="${sys === "mac" ? "MAC" : "Fenty"}">` +
    sd.anchors.filter(a => a.system === sys).map(a => {
      const v = `${sys}:${a.code}`;
      return `<option value="${esc(v)}" ${state.shade.anchor === v ? "selected" : ""}>${sys === "mac" ? "MAC" : "Fenty"} ${esc(a.code)}</option>`;
    }).join("") + `</optgroup>`).join("");
  sel.onchange = () => {
    const v = sel.value;
    if (!v) { setTone({ anchor: "" }); return; }
    const [sys, code] = v.split(":");
    const tone = toneFromAnchor(sys, code, sd.anchors);
    if (!tone) { setTone({ anchor: "" }); return; }
    setTone({ depth: tone.depth, undertone: tone.undertone, anchor: v });
  };

  const seasonObj = sd.seasons.find(s => s.id === seasonOf(state.shade.depth, state.shade.undertone));
  const matches = matchCushions(sd.lines, state.shade.depth, state.shade.undertone);
  body.innerHTML = `
    <div class="season-card">
      <span class="b-sub">${esc(d.shadeSeason)}</span>
      <div class="se-t">${esc(seasonObj ? (seasonObj.label[lang] || seasonObj.label.en) : "")}</div>
      <div class="se-d">${esc(seasonObj ? (seasonObj.desc[lang] || seasonObj.desc.en) : "")}</div>
      <div class="se-tip">💄 ${esc(seasonObj ? (seasonObj.tip[lang] || seasonObj.tip.en) : "")}</div>
    </div>
    <h2 style="margin:16px 0 4px; font-size:16px;">${esc(d.shadeLines)}</h2>
    ${matches.map(m => {
      const line = sd.lines.find(l => l.id === m.lineId);
      return `<div class="line-card">
        <div class="line-top">
          <div>
            <span class="line-brand">${esc(line.brand)}</span>
            <div class="line-code">${esc(m.code)}</div>
            <div class="line-name">${esc(m.name)}${lang === "ko" && line.nameKo ? " · " + esc(line.nameKo) : ""}</div>
          </div>
          <div style="text-align:right;">
            <span class="b-total">${esc(won(line.price))}</span>
            <span class="b-sub">${esc(d.shadeListPrice.replace("{won}", won(line.listPrice)))}</span>
          </div>
        </div>
        <div class="line-price">${esc(lang === "ko" && line.nameKo ? line.nameKo : line.name)} · ${esc(d.checkedOn.replace("{date}", line.checkedAt))}</div>
        <a href="${esc(line.url)}" target="_blank" rel="noopener">${esc(d.pickBuy)} ↗</a>
      </div>`;
    }).join("")}
    <div class="shade-note">* ${esc(d.shadeApprox)}</div>
    <h2 style="margin:18px 0 4px; font-size:16px;">${esc(d.shadeTips)}</h2>
    <ul class="shade-tips">${sd.tips.map(tp => `<li>${esc(tp.text[lang] || tp.text.en)}</li>`).join("")}</ul>
    <h2 style="margin:18px 0 4px; font-size:16px;">${esc(d.shadeStores)}</h2>
    <div class="b-sub">${esc(d.shadeStoresSub)}</div>
    ${sd.stores.map(st => `<div class="store-row">
      <div class="st-t">${esc(st.name[lang] || st.name.en)}</div>
      <div class="st-a">${esc(st.area[lang] || st.area.en)}</div>
      ${st.hours ? `<div class="st-a">🕒 ${esc(d.shadeHours)} · ${esc(st.hours)}</div>` : ""}
      <a href="${esc(st.url)}" target="_blank" rel="noopener">📍 ${esc(d.shadeMap)}</a>
    </div>`).join("")}
    <div class="shade-note">${esc(sd.storeNote[lang] || sd.storeNote.en)}</div>`;
}

function setPick(k) {
  state.pick = ["men", "g20", "g30"].includes(k) ? k : "all";
  try { localStorage.setItem("kbr_pick", state.pick); } catch (_) { /* 무시 */ }
  state.moreOpen = false;
  renderBeauty();
  if (state.pick !== "all") track("pick", state.pick);
}

function renderTaxLine() {
  const d = t();
  const lang = state.lang || "en";
  const line = document.getElementById("tax-line");
  const show = lang !== "ko" && state.guideTab !== "daiso";
  line.classList.toggle("hidden", !show);
  if (!show) return;
  document.getElementById("tax-badge").textContent = d.taxBadge;
  document.getElementById("tax-text").textContent = d.taxModal;   // 한 줄 요약
  document.getElementById("tax-more").textContent = d.taxNote;    // 펼치면 자세한 조건
}

// 한국어에서는 제목과 krName이 같으므로 중복 표기하지 않는다
function pickKrName(name, krName, lang) {
  if (!krName || lang === "ko" || krName === name) return "";
  return krName;
}

function renderPicks() {
  const d = t();
  const lang = state.lang || "en";
  const chips = document.getElementById("beauty-picks");
  // v20: 픽은 필터가 아니라 채널 탭(🎁 남자·선물). 시트 안 예전 픽 드롭다운은 늘 숨긴다(컨테이너는 호환용으로 유지)
  document.getElementById("fdrop-pick").classList.add("hidden");
  const defs = [["all", d.pickAll], ["men", d.pickMen], ["g20", d.pickGift20], ["g30", d.pickGift30]];
  chips.innerHTML = defs.map(([k, label]) => `<button class="chip ${state.pick === k ? "active" : ""}" type="button" data-pick="${k}" aria-pressed="${state.pick === k}">${esc(label)}</button>`).join("");
  chips.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => setPick(b.dataset.pick));
  const active = state.guideTab === "picks";
  // 픽 탭 안의 1줄 칩: 남자 | 선물 ₩1~3만 | 선물 ₩3만+
  const tabs = document.getElementById("pick-tabs");
  tabs.classList.toggle("hidden", !active);
  tabs.innerHTML = active ? defs.slice(1).map(([k, label]) => `<button class="chip ${state.pick === k ? "active" : ""}" type="button" role="tab" data-pick="${k}" aria-selected="${state.pick === k}">${esc(label)}</button>`).join("") : "";
  tabs.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => setPick(b.dataset.pick));
  // 픽 탭에서는 일반 목록·내 피부 타입 질문을 숨긴다
  ["myskin-box", "beauty-status"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", active);
  });
  document.getElementById("beauty-head").classList.toggle("hidden", active);
  document.getElementById("beauty-list").classList.toggle("hidden", active);
  if (active) {
    document.getElementById("beauty-more").classList.add("hidden");
    document.getElementById("btn-beauty-more").classList.add("hidden");
  }
  const view = document.getElementById("pick-view");
  view.classList.toggle("hidden", !active);
  if (!active) { view.innerHTML = ""; return; }
  if (PICKS.status === "loading") { view.innerHTML = `<div class="status-box">${esc(d.weeklyLoading)}</div>`; return; }
  if (PICKS.status !== "ok") { view.innerHTML = `<div class="status-box">${esc(d.pickEmpty)}</div>`; return; }
  if (state.pick === "all") state.pick = "men";
  const isMen = state.pick === "men";
  const list = sortPicksByReviews(isMen ? PICKS.data.men : PICKS.data.gifts.filter(g => g.band === state.pick), findBeauty);
  const rows = list.map(p => {
    const why = esc(p.why[lang] || p.why.en);
    const beauty = findBeauty(p.id);
    const extName = p.name ? (p.name[lang] || p.name.en) : "";
    const extKr = p.name ? pickKrName(extName, p.krName, lang) : "";
    if (beauty) {
      const name = beauty.title[lang] || beauty.title.en;
      const kr = pickKrName(name, beauty.krName, lang);
      const pmin = compareOffers(beauty.offers).min;
      const priceTxt = pmin !== null ? won(pmin) : (beauty.fixedPrice ? won(beauty.fixedPrice) : "");
      return `<div class="pick-row">
        <div class="pick-top">
          <button class="b-main" type="button" data-pb="${esc(beauty.id)}">
            <span class="pick-title">${esc(name)}</span>
            ${kr ? `<span class="pick-kr">${esc(kr)}</span>` : ""}
          </button>
          ${priceTxt ? `<span class="b-total">${esc(priceTxt)}</span>` : ""}
        </div>
        ${beauty.rating && beauty.rating.src === "oliveyoung" ? `<div class="pick-meta pick-rev">★ ${esc(beauty.rating.score.toFixed(1))} · ${esc(d.pickRevCount.replace("{n}", fmtReviews(beauty.rating.reviews, lang)))}</div>` : ""}
        <div class="pick-meta">💡 ${esc(d.pickWhy)}</div>
        <div class="pick-why">${why}</div>
      </div>`;
    }
    if (!p.name) return ""; // 카탈로그 데이터가 아직 없으면 건너뛴다
    return `<div class="pick-row">
      <div class="pick-top">
        <div>
          <span class="pick-title">${esc(extName)}</span>
          ${extKr ? `<span class="pick-kr">${esc(extKr)}</span>` : ""}
        </div>
        <span class="b-total">${esc(won(p.price))}</span>
      </div>
      <div class="pick-meta">${esc((p.brand ? p.brand + " · " : "") + (p.store === "brand" ? d.storeBrand : (d.store && d.store[p.store]) || ""))}</div>
      <div class="pick-meta">💡 ${esc(d.pickWhy)}</div>
      <div class="pick-why">${why}</div>
      <a class="btn btn-ghost" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(d.pickBuy)} ↗</a>
    </div>`;
  }).join("");
  view.innerHTML = `<h2 class="b-head">${esc(isMen ? d.pickMenTitle : d.pickGiftTitle)}</h2>
    <div class="b-sub" style="margin-bottom:6px;">${esc(isMen ? d.pickMenSub : d.pickGiftSub)}</div>
    <div class="pick-sort-note">↓ ${esc(d.pickSortNote)}</div>
    ${rows || `<div class="status-box">${esc(d.pickEmpty)}</div>`}`;
  view.querySelectorAll("[data-pb]").forEach(b => b.onclick = () => openCardModal(b.dataset.pb));
}

// KBeauty Radar — 할인행사 바·비교함·공유·약국 카드·찜·약사 소통 카드
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// ---- v6-1: 상단 할인행사 알림 바 + 전체 일정 팝업 (날짜 필터) ----
function ddayLabel(ev, d, today) {
  if (ev.always) return { text: d.saleAlways, cls: "always" };
  const n = dDayOf(ev, today || todayISO());
  if (n === null) return null;
  if (n <= 0) return { text: d.saleEndsToday, cls: "soon" };
  if (n === 1) return { text: d.saleEndsTomorrow, cls: "soon" };
  return { text: d.saleDaysLeft.replace("{n}", n), cls: "" };
}

function datedSaleEvents(events) {
  return (Array.isArray(events) ? events : []).filter(ev =>
    ev && !ev.always && isDate(ev.start) && isDate(ev.end) && ev.start <= ev.end &&
    /^https:\/\/www\.oliveyoung\.co\.kr\/store\//.test(ev.url) && hasEventSource(ev)
  );
}

function renderSaleBar() {
  const bar = document.getElementById("sale-bar");
  if (!bar) return;
  const d = t();
  if (EVENTS.status !== "ok" || !EVENTS.data) { bar.classList.add("hidden"); return; }
  const today = todayISO();
  const { active, upcoming } = splitEvents(datedSaleEvents(EVENTS.data.events), today);
  document.getElementById("sale-flag").textContent = d.saleFlag;
  if (!active.length && !upcoming.length) { bar.classList.add("hidden"); return; }
  const lead = active[0] || upcoming[0];
  const lang = state.lang || "en";
  const title = lead.title[lang] || lead.title.en;
  const dd = active[0] ? ddayLabel(lead, d, today) : { text: d.saleUpcoming, cls: "" };
  document.getElementById("sale-line").innerHTML = `${dd ? `<span class="sale-dday-inline">${esc(dd.text)}</span> · ` : ""}${esc(title)}`; // v34 ④ 마감 문구를 앞에: 360px에서 말줄임에 잘리지 않게
  const rest = active.length + upcoming.length - 1;
  document.getElementById("sale-more").textContent = rest > 0 ? d.saleMoreFmt.replace("{n}", rest) : "›";
  bar.classList.remove("hidden");
}

function saleItemHtml(ev, d, lang, today) {
  const status = eventStatus(ev, today);
  const dd = status === "active" ? ddayLabel(ev, d, today) : null; // 곧 시작 행사는 날짜만 보여준다
  const dates = ev.always ? "" : `${ev.start} ~ ${ev.end}`;
  return `<div class="sale-item">
    <h4>${esc(ev.title[lang] || ev.title.en)}</h4>
    <div class="sale-meta">
      <span class="chan ${esc(ev.channel)}">${esc(d.channel[ev.channel] || ev.channel)}</span>
      ${dates ? `<span>${esc(dates)}</span>` : ""}
      ${dd ? `<span class="sale-dday ${dd.cls}">${esc(dd.text)}</span>` : ""}
      <a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">${esc(d.saleLink)} ↗</a>
    </div>
    ${ev.note ? `<div class="b-sub">${esc(ev.note[lang] || ev.note.en)}</div>` : ""}
  </div>`;
}

function openSaleModal() {
  const d = t();
  const lang = state.lang || "en";
  const today = todayISO();
  document.getElementById("sale-title").textContent = d.saleTitle;
  document.getElementById("sale-sub").textContent = EVENTS.data
    ? d.saleSub + ` (${d.updatedOn.replace("{date}", EVENTS.data.updatedAt)})` : d.saleSub;
  const list = document.getElementById("sale-list");
  if (!EVENTS.data || (EVENTS.status !== "ok")) {
    list.innerHTML = `<div class="status-box">${esc(d.saleNone)}</div>`;
  } else {
    // 행사 목록도 SALE 배너와 같은 기준: 개별 원문이 확인된 행사 + 상시 안내(다이소 균일가 등)만
    const listed = EVENTS.data.events.filter(ev => ev && (ev.always || hasEventSource(ev)));
    const { active, upcoming } = splitEvents(listed, today);
    const parts = [];
    if (active.length) {
      parts.push(`<div class="sale-sec">${esc(d.saleActive)}</div>`);
      parts.push(active.map(ev => saleItemHtml(ev, d, lang, today)).join(""));
    }
    if (upcoming.length) {
      parts.push(`<div class="sale-sec">${esc(d.saleUpcoming)}</div>`);
      parts.push(upcoming.map(ev => saleItemHtml(ev, d, lang, today)).join(""));
    }
    if (!active.length && !upcoming.length) parts.push(`<div class="status-box">${esc(d.saleNone)}</div>`);
    list.innerHTML = parts.join("");
  }
  document.getElementById("sale-note").textContent = `ℹ️ ${d.saleNote}`;
  document.getElementById("sale-modal").classList.add("open");
}

// ---- v6-2: 좋은 점/주의할 점 · 핵심 성분 칩 (화해 리뷰토픽 스타일) ----
function ingChips(item, lang) {
  const ko = (item.keyIngredients || []).filter(Boolean);
  const en = (item.ing || []).filter(Boolean);
  const list = lang === "ko" ? (ko.length ? ko : en) : (en.length ? en : ko);
  return list.slice(0, 3).map(x => `<span class="ing-pill">${esc(x)}</span>`).join("");
}

function beautyInfoHtml(item) {
  const d = t();
  const lang = state.lang || "en";
  if (!item.pros && !item.cons && !(item.keyIngredients || []).length) return "";
  const parts = [];
  if (item.pros) parts.push(`<div class="pv-line good"><span class="pv-k">👍 ${esc(d.prosLabel)}</span><span>${esc(item.pros[lang] || item.pros.en)}</span></div>`);
  if (item.cons) parts.push(`<div class="pv-line warn"><span class="pv-k">⚠️ ${esc(d.consLabel)}</span><span>${esc(item.cons[lang] || item.cons.en)}</span></div>`);
  const chips = ingChips(item, lang);
  if (chips) parts.push(`<div><div class="pv-ing-label">${esc(d.keyIngLabel)}</div><div class="ing-row" style="margin-top:4px;">${chips}</div></div>`);
  return `<div class="pv-box">${parts.join("")}</div>`;
}

function openIngredientDetail(item) {
  document.getElementById("card-modal").classList.remove("open");
  goTab("scan");
  const names = (item.keyIngredients && item.keyIngredients.length) ? item.keyIngredients : (item.ing || []);
  const box = document.getElementById("ing-input");
  box.value = names.join(", ");
  analyzeIngredients();
  box.scrollIntoView({ behavior: "smooth", block: "center" });
  track("ingdetail", item.id);
}

// ---- v6-3: 비교함 (최대 3개) — 약국·올영·다이소 통합 비교 ----
function toggleCompare(id) {
  const d = t();
  const r = cmpToggle(state.cmp, id);
  if (r.reason === "full") { toast(d.cmpFull); return; }
  if (r.reason === "invalid") return;
  state.cmp = r.list;
  localStorage.setItem("kbr_cmp", JSON.stringify(state.cmp));
  renderCompareBar();
  renderBeauty();
  renderPriceTab();
  if (state.activeItem && state.activeItem.kind === "beauty" && state.activeItem.id === id) renderBeautyActions(state.activeItem);
  toast(r.added ? d.cmpAdded : d.cmpRemoved);
  track("cmp", id);
}

function renderCompareBar() {
  const bar = document.getElementById("cmp-bar");
  if (!bar) return;
  const d = t();
  const items = cmpItems(state.cmp, WEEKLY.data ? WEEKLY.data.beauty : []);
  if (items.length !== state.cmp.length && WEEKLY.status === "ok") {
    state.cmp = items.map(x => x.id);
    localStorage.setItem("kbr_cmp", JSON.stringify(state.cmp));
  }
  document.body.classList.toggle("has-cmp", items.length > 0);
  bar.classList.toggle("hidden", items.length === 0);
  if (!items.length) return;
  document.getElementById("cmp-count").textContent = d.cmpBarFmt.replace("{n}", items.length);
  document.getElementById("btn-cmp-open").textContent = d.cmpOpen;
  document.getElementById("btn-cmp-clear").setAttribute("aria-label", d.cmpClear);
}

function openCompareModal() {
  const d = t();
  const lang = state.lang || "en";
  const items = cmpItems(state.cmp, WEEKLY.data ? WEEKLY.data.beauty : []);
  document.getElementById("cmp-title").textContent = d.cmpTitle;
  const body = document.getElementById("cmp-body");
  if (!items.length) { body.innerHTML = `<div class="status-box">${esc(d.cmpEmpty)}</div>`; }
  else {
    const head = items.map(it => `<th><div class="cmp-head">
      <span class="cmp-name" title="${esc(it.title[lang] || it.title.en)}">${esc(it.title[lang] || it.title.en)}</span>
      <button class="cmp-x" type="button" data-cmpx="${esc(it.id)}">${esc(d.cmpRemove)} ✕</button></div></th>`).join("");
    const row = (label, cells) => `<tr><th>${esc(label)}</th>${cells}</tr>`;
    const chan = items.map(it => `<td>${esc(d.channel[it.channel])}</td>`).join("");
    const total = items.map(it => {
      const p = priceOf(it);
      return p === null ? `<td><span class="b-total pending">${esc(d.offerChecking)}</span></td>` : `<td><span class="b-total">${esc(won(p))}</span></td>`;
    }).join("");
    const skin = items.map(it => `<td>${esc((it.skinTypes || []).map(k => d.skin[k] || k).join(", ") || "—")}</td>`).join("");
    const ing = items.map(it => `<td><span class="cmp-ing">${ingChips(it, lang) || "—"}</span></td>`).join("");
    const pros = items.map(it => `<td>${it.pros ? esc(it.pros[lang] || it.pros.en) : "—"}</td>`).join("");
    const cons = items.map(it => `<td>${it.cons ? esc(it.cons[lang] || it.cons.en) : "—"}</td>`).join("");
    const dated = (WEEKLY.data && WEEKLY.data.updatedAt) || todayISO();
    body.innerHTML = `<div class="cmp-wrap"><table class="cmp-table">
      <thead><tr><th></th>${head}</tr></thead>
      <tbody>
        ${row(d.cmpChannel, chan)}
        ${row(d.cmpTotal, total)}
        ${row(d.cmpSkin, skin)}
        ${row(d.cmpIng, ing)}
        ${row(d.cmpPros, pros)}
        ${row(d.cmpCons, cons)}
      </tbody></table></div>
      <div class="b-sub" style="margin-top:10px;">ⓘ ${esc(d.priceNote.replace("{date}", dated))}</div>`;
    body.querySelectorAll("[data-cmpx]").forEach(b => b.onclick = () => {
      state.cmp = state.cmp.filter(x => x !== b.dataset.cmpx);
      localStorage.setItem("kbr_cmp", JSON.stringify(state.cmp));
      renderCompareBar();
      renderBeauty();
      if (!state.cmp.length) document.getElementById("cmp-modal").classList.remove("open");
      else openCompareModal();
    });
  }
  document.getElementById("cmp-modal").classList.add("open");
}

// ---- 공유: Web Share API → 클립보드 → execCommand 폴백 ----
function findBeauty(id) { return WEEKLY.data ? WEEKLY.data.beauty.find(b => b.id === id) : null; }

function shareText(item) {
  const d = t();
  const name = item.title[state.lang || "en"] || item.title.en;
  const { min } = compareOffers(item.offers);
  if (min !== null) return d.shareFmt.replace("{name}", name).replace("{won}", won(min));
  if (item.fixedPrice) return d.shareFixed.replace("{name}", name).replace("{won}", won(item.fixedPrice));
  return d.shareNoPrice.replace("{name}", name);
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
}

async function shareItem(id) {
  const item = findBeauty(id);
  if (!item || item.legalType === "drug") return; // 의약품은 가격 공유 대상 아님
  const d = t();
  const url = `${location.origin}${location.pathname}#item=${encodeURIComponent(id)}`;
  const text = shareText(item);
  track("share", id);
  if (navigator.share) {
    try { await navigator.share({ title: "KBeauty Radar", text, url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  const full = `${text}\n${url}`;
  toast((await copyText(full)) ? d.copied : d.copyFail);
}

/** 클립보드 복사. Clipboard API가 막히면(iOS 인앱·http 등) 숨은 textarea + execCommand로 한 번 더. 성공 여부를 돌려준다. */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.fontSize = "16px";   // iOS가 포커스 때 확대하지 않게
    document.body.appendChild(ta);
    ta.select();
    try { ta.setSelectionRange(0, text.length); } catch (_) {}
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
}

// 공유 링크(#item=cos_...)로 들어오면 해당 카드를 연다
function openFromHash() {
  const m = /^#item=([a-z0-9_-]+)$/i.exec(location.hash || "");
  if (!m) return;
  const id = decodeURIComponent(m[1]);
  const beauty = findBeauty(id);
  // 클릭과 같은 전환(enterHomeMode)을 써서 상단 3탭·채널 탭·목록이 어긋나지 않게 한다
  const target = beauty ? homeTargetFor("beauty", beauty.channel)
    : (ITEMS.some(x => x.id === id) ? homeTargetFor("pharm") : null);
  if (!target) return;
  goTab("home");
  enterHomeMode(target.mode, target.tab);
  openCardModal(id);
}

function renderCategories() {
  const cats = t().cats;
  const el = document.getElementById("category-chips");
  el.innerHTML = Object.entries(cats).map(([k, label]) =>
    `<button class="chip ${state.cat === k ? "active" : ""}" data-cat="${k}" type="button">${label}</button>`
  ).join("");
  el.querySelectorAll(".chip").forEach(btn => {
    btn.onclick = () => { state.cat = btn.dataset.cat; renderCategories(); renderItems(); renderFilterButton(); };
  });
}

function renderItems() {
  const lang = state.lang || "en";
  const d = t();
  const q = state.query.trim().toLowerCase();
  const list = filterPharmItems(orderedItems(), { cat: state.cat, q: state.query, lang });

  const grid = document.getElementById("item-grid");
  grid.innerHTML = list.map(item => {
    const isSaved = state.saved.includes(item.id);
    return `
      <article class="card">
        <div class="card-top">
          <div>
            <span class="tag ${item.hot ? "hot" : ""}">#${rankOf(item.id)} · ${item.hot ? "🔥 HOT" : d.cats[item.cat]}</span>
            <h3 class="card-title">${item.title[lang] || item.title.en}</h3>
            <div class="card-kr">${item.krName}</div>
          </div>
          ${item.price ? `<div class="price-badge">${esc(item.price)}</div>` : ""}
        </div>
        <p class="card-desc">${item.desc[lang] || item.desc.en}</p>
        <div class="ing-row">${item.ing.map(x => `<span class="ing-pill">${x}</span>`).join("")}</div>
        <div class="card-actions">
          <button class="btn btn-primary" data-show="${item.id}" type="button">💬 ${d.showBtn}</button>
          <button class="btn btn-ghost ${isSaved ? "on" : ""}" data-save="${item.id}" type="button" aria-pressed="${isSaved}" aria-label="${esc(d.saveBtn)}">${isSaved ? "★" : "☆"}</button>
        </div>
      </article>
    `;
  }).join("");

  // 검색어가 약국 품목에 없으면 빈 화면 대신 안내 + 올영 탭으로 바로 이동 (인기 검색어 대부분이 화장품 브랜드)
  if (!list.length) {
    grid.innerHTML = `<div class="status-box empty-search">${esc(q ? d.pharmNoMatch.replace("{q}", state.query.trim()) : d.noMatch)}${q ? ` <button class="btn btn-ghost" id="pharm-to-oy" type="button">${esc(d.pharmNoMatchBtn)}</button>` : ""}</div>`;
    const go = document.getElementById("pharm-to-oy");
    if (go) go.onclick = () => setGuideTab("oliveyoung");
  }
  grid.querySelectorAll("[data-show]").forEach(btn => {
    btn.onclick = () => openCardModal(btn.dataset.show);
  });
  grid.querySelectorAll("[data-save]").forEach(btn => {
    btn.onclick = () => toggleSave(btn.dataset.save);
  });
  if (typeof renderRequestBox === "function") renderRequestBox();   // v29: 0건이면 요청함
}

function toggleSave(id) {
  if (state.saved.includes(id)) {
    state.saved = state.saved.filter(x => x !== id);
  } else {
    state.saved.push(id);
  }
  try { localStorage.setItem("kbr_saved", JSON.stringify(state.saved)); } catch (_) { /* 저장 못 해도 화면은 계속 */ }
  // v12: 화면 어디에 있든(약국 카드·화장품 행·최저가 탭·모달) 같은 상품의 ☆를 그 자리에서 바꾼다
  const on = state.saved.includes(id);
  document.querySelectorAll(`[data-save="${CSS.escape(id)}"]`).forEach(b => {
    b.textContent = saveBtnText(on, b.classList.contains("save-wide"));
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
  updateSavedCount();
  renderSaved();
}

/** 찜 목록에서 실제로 찾을 수 있는 항목들(약국 품목 + 화장품) */
function savedList() { return savedEntries(state.saved, ITEMS, WEEKLY.data ? WEEKLY.data.beauty : []); }
function updateSavedCount() {
  const el = document.getElementById("saved-count");
  if (el) el.textContent = WEEKLY.status === "ok" ? savedList().length : state.saved.length;
}
/** ☆ 버튼 글자: 작은 버튼은 별만, 모달의 넓은 버튼(save-wide)은 별 + ‘찜’ */
function saveBtnText(on, wide) { return (on ? "★" : "☆") + (wide ? " " + t().saveBtn : ""); }
/** 화장품 행·모달 공용 ☆ 버튼 */
function saveBtnHtml(id, cls) {
  const on = state.saved.includes(id);
  const d = t();
  return `<button class="${cls} ${on ? "on" : ""}" type="button" data-save="${esc(id)}" aria-pressed="${on}" aria-label="${esc(d.saveBtn)}" title="${esc(d.saveBtn)}">${esc(saveBtnText(on, /\bsave-wide\b/.test(cls)))}</button>`;
}

/** 찜 목록·직원용 리스트에 쓰는 가격 글자(외국어 화면의 화장품은 매장가 우선) */
function savedPriceText(item, lang) {
  if (item.kind !== "beauty") return item.price || "";
  const sp = showsStorePrice(lang, item) ? storePriceOf(item) : null;
  const p = sp !== null ? sp : priceOf(item);
  return p === null ? "" : won(p);
}

function renderSaved() {
  const lang = state.lang || "en";
  const d = t();
  const box = document.getElementById("saved-list");
  const savedItems = savedList();   // v12: 화장품(올영·다이소)도 함께 담긴다
  renderSavedTools(savedItems);     // v13: 직원에게 보여주는 리스트 · 택스리펀 계산기
  if (!savedItems.length) {
    box.innerHTML = `<div class="empty-state">${d.emptySaved}</div>`;
    return;
  }
  const priceOfSaved = item => savedPriceText(item, lang);
  box.innerHTML = `<div class="grid">${savedItems.map(item => `
    <article class="card">
      <div class="card-top">
        <div>
          <h3 class="card-title">${esc(item.title[lang] || item.title.en)}</h3>
          ${(item.title[lang] || item.title.en) !== item.krName ? `<div class="card-kr">${esc(item.krName)}</div>` : ""}
        </div>
        ${priceOfSaved(item) ? `<div class="price-badge">${esc(priceOfSaved(item))}</div>` : ""}
      </div>
      <div class="card-actions">
        <button class="btn btn-primary" data-show="${esc(item.id)}" type="button">${item.kind === "beauty" ? esc(d.detailBtn) : `💬 ${esc(d.showBtn)}`}</button>
        <button class="btn btn-ghost" data-remove="${esc(item.id)}" type="button" aria-label="${esc(d.saveBtn)}">🗑</button>
      </div>
    </article>
  `).join("")}</div>`;

  box.querySelectorAll("[data-show]").forEach(b => b.onclick = () => openCardModal(b.dataset.show));
  box.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => toggleSave(b.dataset.remove));
}

function openCardModal(id, opts) {
  const item = ITEMS.find(x => x.id === id) || findBeauty(id);
  if (!item) return;
  state.activeItem = item;
  state.rvStars = 5;
  // 카드의 '3곳 비교 ›'에서 열면 판매처 비교표를 바로 펼쳐 보여준다
  state.compareOpen = opts && opts.compare ? true : null;
  const lang = state.lang || "en";
  const beauty = item.kind === "beauty";
  document.getElementById("modal-item-title").textContent = item.title[lang] || item.title.en;
  // v19: 제품 사진(화장품만, 사진이 있을 때). 출처는 판매처 상품 페이지
  const photo = document.getElementById("modal-photo");
  if (photo) {
    photo.classList.toggle("hidden", !(beauty && item.image));
    photo.innerHTML = beauty && item.image
      ? `${productThumbHtml(item, 120, "big")}<span class="photo-src">${esc(t().photoSrc)}</span>` : "";
  }
  document.getElementById("modal-kr-label").textContent = beauty && item.channel !== "pharmacy"
    ? "직원분께 보여주세요 · SHOW TO STAFF" : "약사님께 보여주세요 · SHOW TO PHARMACIST";
  document.getElementById("modal-kr-speech").textContent = item.krSpeech;
  document.getElementById("modal-kr-product").textContent = item.price ? `제품명: ${item.krName} (${item.price})` : `제품명: ${item.krName}`;
  // 한국어는 소통 카드·조건 칩이 필요 없다: 카드 박스와 조건 줄을 숨기고 요약을 맨 위에 새로 그린다
  const chrome = modalChrome(lang);
  document.getElementById("modal-card-box").classList.toggle("hidden", !chrome.staffCard);
  document.getElementById("ui-opt-label").classList.toggle("hidden", !chrome.toggleChips);
  document.getElementById("modal-toggles").classList.toggle("hidden", !chrome.toggleChips);
  document.getElementById("modal-usage-note").classList.toggle("hidden", !chrome.usageNote);
  renderKoHead(item, beauty, chrome.koHead);
  renderBeautyQuick(item, beauty);   // v26: 가격·확인일 + 근처 매장 / 온라인 가격을 맨 위로
  const noteEl = document.getElementById("modal-usage-note");
  if (beauty) {
    noteEl.innerHTML = `<div>${esc(item.desc[lang] || item.desc.en)}</div><div style="margin-top:6px;">💡 ${esc(item.note[lang] || item.note.en)}</div>`;
  } else {
    noteEl.textContent = `💡 ${item.note[lang] || item.note.en}`;
  }
  renderModalToggles();
  if (beauty) renderBeautyActions(item); else renderModalActions(item);
  renderModalSkin(item);   // v13: 내 피부 기준으로 확인할 성분
  document.getElementById("card-modal").classList.add("open");
  if (opts && opts.compare) {
    const el = document.querySelector("#card-modal .price-hero") || document.getElementById("btn-compare");
    if (el) el.scrollIntoView({ block: "center" });
    track("compare", item.id);
  }
  track("card", item.id);
  if (item.kind !== "beauty") analyticsSend("pharmacist_card_open");   // v28 전환: 약사에게 보여줄 한국어 카드
}

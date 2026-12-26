// KBeauty Radar — 가이드 탭(약국/올영/다이소/셰이드)·최저가 탭·화장품 목록·필터
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// ---- 가이드 탭: [약국] / [올영] / [다이소] / [백화점] / [셰이드] (한국어는 올영·다이소·백화점이 앞) ----
// v20: 남자·선물 픽은 필터 칩이 아니라 채널 탭(picks)
const GUIDE_TABS = ["pharm", "oliveyoung", "daiso", "department", "shade", "picks"];
function renderGuideTab() {
  const d = t();
  document.getElementById("gseg-pharm").textContent = d.tabPharm;
  document.getElementById("gseg-oliveyoung").textContent = d.tabOliveyoung;
  document.getElementById("gseg-daiso").textContent = d.tabDaiso;
  document.getElementById("gseg-department").textContent = d.tabDepartment;
  document.getElementById("gseg-shade").textContent = d.tabShade;
  document.getElementById("gseg-picks").textContent = d.tabPicks;
  // 언어에 맞춰 탭 순서를 바꿔 끼운다(한국어: 올영 | 다이소 | 약국 | 셰이드)
  const seg = document.getElementById("guide-seg");
  guideTabOrder(state.lang || "en").forEach(tab => {
    const btn = seg.querySelector(`.seg-btn[data-gtab="${tab}"]`);
    if (btn) seg.appendChild(btn);
  });
  // v34: 상단 3탭. 채널 탭 줄은 뷰티 탭에서만, 그 안에서도 화장품 채널만
  const mode = state.homeMode;
  document.getElementById("home-mode").setAttribute("aria-label", d.hmLabel);
  document.querySelectorAll("#home-mode .hm-btn").forEach(b => {
    const on = b.dataset.hmode === mode;
    b.textContent = d["hm_" + b.dataset.hmode];
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on);
  });
  const segTabs = segTabsFor(mode);
  seg.classList.toggle("hidden", segTabs.length === 0);
  seg.querySelectorAll(".seg-btn").forEach(b => b.classList.toggle("hidden", !segTabs.includes(b.dataset.gtab)));
  renderSeasonBanner();
  renderQuickMenu();
  seg.querySelectorAll(".seg-btn").forEach(b => {
    const on = b.dataset.gtab === state.guideTab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on);
    // v14: 탭이 5개라 좁은 화면에서는 가로로 넘친다 — 고른 탭이 보이도록 줄을 옮긴다
    if (on && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = Math.max(0, b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2);
  });
  const beautyTab = state.guideTab === "oliveyoung" || state.guideTab === "picks" || OWN_TAB_CHANNELS.includes(state.guideTab);
  renderFilterButton();
  document.getElementById("guide-pharm").classList.toggle("hidden", state.guideTab !== "pharm");
  document.getElementById("guide-beauty").classList.toggle("hidden", !beautyTab);
  document.getElementById("guide-shade").classList.toggle("hidden", state.guideTab !== "shade");
}
function setGuideTab(tab) {
  state.guideTab = GUIDE_TABS.includes(tab) ? tab : "pharm";
  state.guideTabUser = true;   // 직접 고른 탭은 언어를 바꿔도 유지한다
  state.moreOpen = false;
  // v20: 픽 탭에 들어오면 남자 픽부터(예전에 고른 픽이 있으면 그대로)
  if (state.guideTab === "picks" && state.pick === "all") state.pick = "men";
  try {
    localStorage.setItem("kbr_guide_tab", state.guideTab);
    // 홈(올영 목록)·약국으로 갈 때는 직전 뷰티 채널을 덮어쓰지 않는다(뷰티→다이소→홈→뷰티 = 다이소)
    if (rememberBeautyTab(state.homeMode, state.guideTab)) localStorage.setItem("kbr_beauty_tab", state.guideTab);
  } catch (_) { /* 무시 */ }
  renderGuideTab();
  renderBeauty();
  renderTaxLine();
}
// v34: 상단 3탭 + 채널 탭을 한 번에 바꾸는 유일한 경로(클릭·퀵메뉴·시즌 배너·공유 링크 모두 여기로).
// tab을 주지 않으면 뷰티는 직전에 고른 화장품 채널(kbr_beauty_tab)을 이어 간다
function enterHomeMode(mode, tab) {
  state.homeMode = HOME_MODES.includes(mode) ? mode : "home";
  try { localStorage.setItem("kbr_home_mode", state.homeMode); } catch (_) { /* 무시 */ }
  let next = tab;
  if (!next) {
    let last = null;
    try { last = localStorage.getItem("kbr_beauty_tab"); } catch (_) { /* 무시 */ }
    next = guideTabForMode(state.homeMode, last);
  }
  setGuideTab(next);
}
function setHomeMode(mode) { enterHomeMode(mode); }
// v34: 시즌·쇼핑 가이드 배너(홈 탭만). 할인·순위 정보가 아니라 계절 피부 관리 안내 + 실제 필터 1개
function renderSeasonBanner() {
  const el = document.getElementById("season-banner");
  if (!el) return;
  const show = state.homeMode === "home";
  el.classList.toggle("hidden", !show);
  if (!show) return;
  const d = t();
  const season = calendarSeason(new Date().getMonth() + 1);
  el.dataset.season = season;
  document.getElementById("season-tag").textContent = d.seasonTag;
  document.getElementById("season-title").textContent = d["season_" + season + "_t"];
  document.getElementById("season-desc").textContent = d["season_" + season + "_d"];
  document.getElementById("season-go").textContent = d["season_" + season + "_go"];
}
// v34 ②: 퀵메뉴(홈 탭만). 최저가는 비교할 품목이 있을 때만 켠다
function renderQuickMenu() {
  const el = document.getElementById("quick-menu");
  if (!el) return;
  el.classList.toggle("hidden", state.homeMode !== "home");
  const d = t();
  el.setAttribute("aria-label", d.qmLabel);
  el.querySelectorAll("[data-qlb]").forEach(n => { n.textContent = d["qm_" + n.dataset.qlb]; });
  const price = el.querySelector('[data-qgo="price"]');
  if (price) price.classList.toggle("hidden", !comparableCount());
}
function quickGo(key) {
  if (key === "pharm") { setHomeMode("pharm"); window.scrollTo(0, 0); return; }
  goTab(key);
}
function openSeasonPicks() {
  const f = SEASON_FILTER[calendarSeason(new Date().getMonth() + 1)] || {};
  state.bcat = f.bcat || "all";
  state.effect = f.effect || "all";
  enterHomeMode("beauty", "oliveyoung");
}
function renderWeeklyBadge() {
  const el = document.getElementById("weekly-badge");
  const ok = WEEKLY.status === "ok";
  el.classList.toggle("hidden", !ok);
  if (ok) el.textContent = `🗓️ ${t().updatedOn.replace("{date}", WEEKLY.data.updatedAt)}`;
}

// 2곳 이상에서 팔리는 상품 수 — 첫 화면 ‘최저가 비교’ 바와 필터 칩이 같은 값을 쓴다
function comparableCount() {
  const list = WEEKLY.status === "ok" ? WEEKLY.data.beauty : [];
  return list.filter(b => compareOffers(b.offers).rows.length >= 2).length;
}

function renderPriceIntel() {
  const d = t();
  const n = comparableCount();
  document.querySelector('.nav-btn[data-tab="price"]').classList.toggle("hidden", n === 0);
  const el = document.getElementById("price-intel");
  if (!el) return;
  document.getElementById("ui-pi-title").textContent = d.piTitle;
  document.getElementById("ui-pi-sub").textContent = d.piSub.replace("{n}", String(n));
  document.getElementById("ui-pi-go").textContent = d.piGo;
  el.classList.toggle("hidden", n === 0);
}

// 💰 최저가 탭: 2곳 이상에서 파는 상품을 ‘판매처를 잘 고르면 아끼는 돈’이 큰 순서로
// (v12: 예전엔 총액이 싼 순서라 그냥 싼 물건 목록이 됐다. 같으면 총액이 싼 쪽이 먼저)
function priceSortedBeauty() {
  if (WEEKLY.status !== "ok") return [];
  return WEEKLY.data.beauty
    .filter(b => compareOffers(b.offers).rows.length >= 2)
    .slice()
    .sort((a, b) => savingOf(b) - savingOf(a) || compareOffers(a.offers).min - compareOffers(b.offers).min);
}

function bindRowActions(root) {
  root.querySelectorAll("[data-bshow]").forEach(b => b.onclick = () => openCardModal(b.dataset.bshow));
  root.querySelectorAll("[data-bcmp]").forEach(b => b.onclick = (e) => { e.stopPropagation(); openCardModal(b.dataset.bcmp, { compare: true }); });
  root.querySelectorAll("[data-share]").forEach(b => b.onclick = () => shareItem(b.dataset.share));
  root.querySelectorAll("[data-cmp]").forEach(b => b.onclick = () => toggleCompare(b.dataset.cmp));
  root.querySelectorAll("[data-save]").forEach(b => b.onclick = () => toggleSave(b.dataset.save));
}

function renderPriceTab() {
  const d = t();
  const status = document.getElementById("price-status");
  const listEl = document.getElementById("price-list");
  const note = document.getElementById("ui-price-note");
  document.getElementById("ui-price-title").textContent = d.priceTabTitle;
  document.getElementById("ui-price-desc").textContent = d.priceTabDesc;
  if (WEEKLY.status !== "ok") {
    listEl.innerHTML = "";
    note.textContent = "";
    status.innerHTML = `<div class="status-box${WEEKLY.status === "fail" ? " error" : ""}">${esc(WEEKLY.status === "fail" ? d.weeklyFail : d.weeklyLoading)}</div>`;
    return;
  }
  const list = priceSortedBeauty();
  status.innerHTML = list.length ? "" : `<div class="status-box">${esc(d.noMatch)}</div>`;
  listEl.innerHTML = list.map((b, i) => beautyRowHtml(b, i + 1, { saving: true })).join("");
  note.textContent = d.priceNote.replace("{date}", WEEKLY.data.updatedAt);
  bindRowActions(listEl);
}

function tagText(key) {
  const m = WEEKLY.data && WEEKLY.data.tagDict[key];
  return m ? (m[state.lang || "en"] || m.en) : "";
}

// 행: ‘배송비 포함’ 라벨 + 총액을 가장 크게, 그 아래 상품가+배송비를 따로, 오른쪽에 판매처 비교 입구
// 카드·모달 공통: 판매처별 총액 한 줄 (모달 없이 바로 비교). 2곳 미만이면 빈 문자열
/** v19: 제품 사진(없거나 못 불러오면 카테고리 아이콘). 사진 실패는 90-events-init.js의 error 리스너가 아이콘으로 바꾼다 */
// v21: 사진이 없으면 브랜드 이니셜 + 파스텔 그라데이션(브랜드마다 같은 색) + 카테고리 아이콘 카드
function placeholderInner(item) {
  return `<span class="ph-ini">${esc(brandInitial(item))}</span><span class="ph-ic">${esc(categoryIcon(item))}</span>`;
}
function productThumbHtml(item, px, cls) {
  const icon = categoryIcon(item);
  const c = `b-thumb${cls ? " " + cls : ""}`;
  const ph = `ph ph-${pastelIndex(item && (item.brand || item.krName))}`;
  return item && item.image
    ? `<span class="${c}" data-icon="${esc(icon)}" data-ini="${esc(brandInitial(item))}" data-ph="${esc(ph)}"><img src="${esc(imageAt(item.image, px * 2))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="${px}" height="${px}"></span>`
    : `<span class="${c} icon ${ph}" aria-hidden="true">${placeholderInner(item)}</span>`;
}

function offerLineHtml(cmp) {
  const d = t();
  if (!cmp || !Array.isArray(cmp.rows) || cmp.rows.length < 2) return "";
  return `<span class="b-offers">${cmp.rows.map((r, i) =>
    `${i ? `<span class="bo-dot">·</span>` : ""}<span class="bo ${r.best ? "best" : ""}">${offerTrust(r) === "official" ? `<span class="bo-ok" title="${esc(d.trustOfficial)}" aria-label="${esc(d.trustOfficial)}">✅</span>` : ""}${esc(d.store[r.store])} ${esc(r.total === null ? d.shipUnknown : won(r.total))}${r.best ? ` <b>${esc(d.bestShort)}</b>` : ""}</span>`
  ).join("")}</span>`;
}

function priceSummaryHtml(item) {
  const d = t();
  const cmp = compareOffers(item.offers);
  if (cmp.min !== null) {
    const best = cmp.rows.filter(r => r.best);
    const b = best[0];
    const stores = best.map(r => d.store[r.store]).join(" / ");
    const ship = b.shipping === 0 ? d.shipFree : d.shipFee.replace("{won}", won(b.shipping));
    const n = cmp.rows.length;
    const others = cmp.rows.filter(r => !r.best);
    // 2곳이면 가게 이름을 둘 다 보여 주고, 3곳 이상이면 ‘{첫 가게} 외 N곳’
    const chipText = n === 2
      ? (best.length >= 2 ? `${d.store[best[0].store]} · ${d.store[best[1].store]} ›`
        : `${d.store[best[0].store]} · ${d.store[others[0].store]} ›`)
      : d.cmpChip.replace("{s}", d.store[b.store]).replace("{n}", String(n - 1));
    const chip = n >= 2
      ? `<button class="b-cmp-hint" type="button" data-bcmp="${esc(item.id)}" aria-label="${esc(d.cmpOnlyHead)}">${esc(chipText)}</button>`
      : "";
    // v9: 2곳 이상이면 모달 없이 카드 안에서 판매처별 총액을 한 줄로 바로 비교한다
    // v12: 외국어 화면은 관광객이 실제로 내는 올리브영 매장가를 크게, 온라인 최저가(배송비 포함)는 작게
    if (showsStorePrice(state.lang || "en", item)) {
      const sp = storePriceOf(item);
      const online = cmp.min < sp ? `<span class="b-sub">${esc(d.onlineLow.replace("{won}", won(cmp.min)))}</span>` : "";
      return `<span class="b-label store">${esc(d.storePriceLabel)}</span><span class="b-total">${esc(won(sp))}</span>${chip}${online}`;
    }
    const offerLine = n >= 2
      ? offerLineHtml(cmp)
      : `<span class="b-sub">${esc(stores)} · ${esc(d.itemOnly.replace("{p}", won(b.productPrice)))} · ${esc(ship)}</span>`;
    return `<span class="b-label">${esc(d.inclShip)}</span><span class="b-total">${esc(won(cmp.min))}</span>${chip}${offerLine}`;
  }
  if (item.fixedPrice) {
    return `<span class="b-label fixed">${esc(d.fixedLabel)}</span><span class="b-total">${esc(won(item.fixedPrice))}</span>` +
      `<span class="b-sub">${esc(d.channel[item.channel])}</span>`;
  }
  const msg = OWN_TAB_CHANNELS.includes(item.channel) || item.offers.length ? d.offerChecking : d.offerNone;
  return `<span class="b-total pending">${esc(msg)}</span>`;
}

/** v20: 목록 카드에서 뺀 태그·효과·내 피부 표시 — 상세 팝업 위쪽에 한 줄로 모은다 */
function beautyTagsHtml(item) {
  const d = t();
  // v12: 효과(#soothing)와 태그(#Soothing)가 같은 낱말이면 한 번만 보여 준다
  const effLabels = uniqueLabels((item.effects || []).map(k => d.effects[k] || k));
  // ‘수분·보습’처럼 효과 이름이 여러 낱말이면 낱말마다 따로 본다(#수분·보습 #수분 → #수분·보습)
  const effKeys = new Set(effLabels.flatMap(l => [l, ...l.split(/[·・,\/&]/)]).map(l => l.replace(/\s+/g, "").toLowerCase()).filter(Boolean));
  const tagLabels = uniqueLabels((item.tags || []).map(tagText)).filter(l => !effKeys.has(l.replace(/\s+/g, "").toLowerCase()));
  const effs = effLabels.map(l => `<span class="b-eff">#${esc(l)}</span>`).join("");
  const tags = tagLabels.map(l => `<span class="b-tag">#${esc(l)}</span>`).join("");
  const fit = mySkinFitHtml(item);   // v13: ✓ 내 피부에 맞음
  return (tags || effs || fit) ? `<div class="b-tags modal-tags">${fit}${effs}${tags}</div>` : "";
}

/** v20: 카드의 가격 한 줄 — 배송비 포함 최저가(외국어 화면은 v12대로 올리브영 매장가) */
function cardPriceHtml(item) {
  const d = t();
  const cmp = compareOffers(item.offers);
  if (cmp.min !== null) {
    if (showsStorePrice(state.lang || "en", item)) {
      return `<span class="b-line"><b class="b-total">${esc(won(storePriceOf(item)))}</b><span class="b-pl">${esc(d.cardStore)}</span></span>`;
    }
    return `<span class="b-line"><b class="b-total">${esc(won(cmp.min))}</b><span class="b-pl">${esc(d.cardFromShip)}</span></span>`;
  }
  if (item.fixedPrice) return `<span class="b-line"><b class="b-total">${esc(won(item.fixedPrice))}</b><span class="b-pl">${esc(d.cardFixed)}</span></span>`;
  const msg = OWN_TAB_CHANNELS.includes(item.channel) || item.offers.length ? d.offerChecking : d.offerNone;
  return `<span class="b-line"><span class="b-total pending">${esc(msg)}</span></span>`;
}

// v20: 목록 카드는 핵심 3줄만 — ① 정사각 썸네일 ② 브랜드(작고 연한 회색) + 상품명(최대 2줄) + ★평점 ③ 가격 한 줄.
// 순위·태그·판매처 비교·찜/비교/공유 버튼은 카드를 눌러 여는 상세 팝업으로 옮겼다(renderBeautyActions).
// 최저가 탭(opts.saving)은 비교가 목적이라 판매처별 총액·절약액을 그대로 붙인다.
function beautyRowHtml(item, rank, opts) {
  const lang = state.lang || "en";
  const d = t();
  const chTab = beautyChannelOf(state.guideTab);
  // 검색으로 다른 채널 제품이 섞이면 브랜드 옆에 채널 이름을 글자로만 붙인다(뱃지 대신)
  const chan = item.channel !== "oliveyoung" && item.channel !== chTab ? ` · ${d.channel[item.channel]}` : "";
  // v34 ③: 카드 별점은 출처가 확인된 값(sanitizeBeauty의 RATING_SRCS)만, 출처 이름을 함께 적는다.
  // 이 기기에만 저장된 내 한줄 리뷰 평균은 출처 확인 대상이 아니라 카드에 올리지 않는다(상세 팝업에서만 보임).
  const rate = item.rating && RATING_SRCS.includes(item.rating.src)
    ? `<span class="b-rating" title="${esc(ratingSrcText(d, item.rating.src, WEEKLY.data ? WEEKLY.data.updatedAt : ""))}"><span class="b-score">${esc(d.ratingLine.replace("{score}", item.rating.score.toFixed(1)))}</span><span class="b-rev">(${esc(fmtReviews(item.rating.reviews, lang))})</span><span class="b-rsrc"> · ${esc(ratingSrcShort(d, item.rating.src))}</span></span>`
    : "";
  const shownName = item.title[lang] || item.title.en;
  const saving = opts && opts.saving;
  // 판매처 비교 칩(버튼)이 들어가므로 카드 버튼 밖, 카드 아래에 둔다(버튼 안에 버튼 금지)
  const extra = saving
    ? `<div class="b-price b-cmp-row">${priceSummaryHtml(item)}${savingOf(item) > 0 ? `<span class="b-save">${esc(d.saveUpTo.replace("{won}", won(savingOf(item))))}</span>` : ""}</div>`
    : "";
  return `<li class="b-item${saving ? " has-cmp" : ""}"><button class="b-card" type="button" data-bshow="${esc(item.id)}" data-rank="${rank}">
    ${productThumbHtml(item, 72)}
    <span class="b-text">
      <span class="b-brand">${esc((item.brand || "") + chan)}</span>
      <span class="b-title">${esc(shownName)}</span>
      ${rate ? `<span class="b-meta">${rate}</span>` : ""}
      ${saving ? "" : cardPriceHtml(item)}
    </span>
  </button>${extra}</li>`;
}

// v8: 인기 검색어 칩 — 자기가 쓰던 브랜드·제품을 바로 찾게 한다. 목록은 05-pure.js의 SEARCH_SUGGESTS
// (v12: 외국어 화면은 영어 표기로 보여 준다).
function renderSearchSuggests() {
  const el = document.getElementById("search-suggests");
  if (!el) return;
  const cur = state.query.trim();
  // v13: 맨 앞은 바코드 스캔(45-store-tools.js)
  el.innerHTML = bcChipHtml() + suggestTerms(state.lang || "en").map(k =>
    `<button class="chip sugg ${cur === k ? "active" : ""}" type="button" data-sugg="${esc(k)}" aria-pressed="${cur === k}">${esc(k)}</button>`).join("");
  document.getElementById("btn-bc-open").onclick = openBarcode;
  el.querySelectorAll("[data-sugg]").forEach(b => b.onclick = () => {
    state.query = state.query.trim() === b.dataset.sugg ? "" : b.dataset.sugg;
    const inp = document.getElementById("search-box");
    if (inp) inp.value = state.query;
    state.moreOpen = false;
    renderItems();
    renderBeauty();
    renderSearchSuggests();
  });
}

/** 열린 필터 드롭다운을 모두 닫는다(값을 고르면 바로 닫히게) */
function closeDrops() {
  // v20: 필터 바텀시트 안의 섹션은 늘 펼쳐 둔다
  document.querySelectorAll(".fdrop[open]").forEach(el => { if (!el.closest("#filter-sheet")) el.removeAttribute("open"); });
}

// ---- v20: 홈 [필터] 버튼 + 바텀시트 ----
/** 필터 버튼: 셰이드·픽 탭에서는 숨기고, 기본값이 아닌 필터 개수를 뱃지로 */
function renderFilterButton() {
  const d = t();
  const btn = document.getElementById("btn-filter");
  if (!btn) return;
  const tab = state.guideTab;
  const usable = tab === "pharm" || tab === "oliveyoung" || OWN_TAB_CHANNELS.includes(tab);
  btn.classList.toggle("hidden", !usable);
  const n = activeFilterCount(state, tab);
  const badge = document.getElementById("filter-count");
  badge.textContent = n ? String(n) : "";
  badge.classList.toggle("hidden", !n);
  btn.classList.toggle("on", n > 0);
  const label = n ? `${d.filterBtn} · ${d.filterCount.replace("{n}", String(n))}` : d.filterBtn;
  document.getElementById("filter-btn-label").textContent = label;
  btn.setAttribute("aria-label", label);
  btn.title = d.filterBtn;
  const bc = document.getElementById("btn-bc-inline");
  if (bc) { bc.setAttribute("aria-label", d.bcScan); bc.title = d.bcScan; }
  if (document.getElementById("filter-sheet").classList.contains("open")) renderFilterSheet();
}
/** 지금 조건으로 보일 상품 수(바텀시트 [N개 상품 보기] 버튼) */
function filterResultCount() {
  if (state.guideTab === "pharm") {
    return orderedItems().filter(item => state.cat === "all" || item.cat === state.cat).length;
  }
  if (WEEKLY.status !== "ok") return null;
  const searching = !!state.query.trim();
  return filterBeauty(WEEKLY.data.beauty, { cat: state.bcat, band: state.pband, q: state.query, lang: state.lang || "en", skin: state.skin, priceOnly: state.priceOnly, effect: state.effect, channel: searching ? "all" : beautyChannelOf(state.guideTab), sort: state.sort, age: state.age }).length;
}
function renderFilterSheet() {
  const d = t();
  const pharm = state.guideTab === "pharm";
  document.getElementById("fsec-pharm").classList.toggle("hidden", !pharm);
  document.getElementById("fsec-beauty").classList.toggle("hidden", pharm);
  document.getElementById("filter-title").textContent = d.filterTitle;
  document.getElementById("btn-filter-reset").textContent = d.filterReset;
  const heads = { "fsec-h-pcat": d.fsecPcat, "fsec-h-sort": d.fsecSort, "fsec-h-skin": d.fsecSkin, "fsec-h-age": d.fsecAge, "fsec-h-cat": d.fsecCat, "fsec-h-effect": d.fsecEffect, "fsec-h-price": d.fsecPrice };
  for (const id of Object.keys(heads)) document.getElementById(id).textContent = heads[id];
  const n = filterResultCount();
  document.getElementById("btn-filter-apply").textContent = n === null ? d.filterApplyPlain : d.filterApply.replace("{n}", String(n));
}
function openFilterSheet() {
  const sheet = document.getElementById("filter-sheet");
  renderFilterSheet();
  sheet.classList.add("open");
  document.getElementById("btn-filter").setAttribute("aria-expanded", "true");
  document.body.classList.add("sheet-lock");
  const first = sheet.querySelector(".sheet-body .chip");
  if (first) first.focus({ preventScroll: true });
}
function closeFilterSheet() {
  const sheet = document.getElementById("filter-sheet");
  if (!sheet.classList.contains("open")) return;
  sheet.classList.remove("open");
  document.getElementById("btn-filter").setAttribute("aria-expanded", "false");
  document.body.classList.remove("sheet-lock");
  document.getElementById("btn-filter").focus({ preventScroll: true });
}
/** [초기화]: 지금 탭의 필터만 기본값으로(검색어·내 피부 타입·찜은 그대로) */
function resetFilters() {
  if (state.guideTab === "pharm") {
    state.cat = "all";
    renderCategories();
    renderItems();
  } else {
    state.bcat = state.skin = state.effect = state.pband = state.age = "all";
    state.priceOnly = false;
    state.sort = "popular";
    try { localStorage.setItem("kbr_age", "all"); localStorage.setItem("kbr_sort", "popular"); } catch (_) { /* 무시 */ }
    state.moreOpen = false;
    renderBeauty();
  }
  renderFilterButton();
}

function renderBeautyChips() {
  const d = t();
  // v9: 연령대 칩(전체 | 10대 | 20대 | 30대 | 40대+) — 1줄 가로 스크롤
  const ageEl = document.getElementById("beauty-ages");
  ageEl.innerHTML = ageBands().map(k =>
    `<button class="chip ${state.age === k ? "active" : ""}" data-age="${k}" type="button" aria-pressed="${state.age === k}">${esc(k === "all" ? d.ageAll : (d.ages[k] || k))}</button>`).join("");
  ageEl.querySelectorAll("[data-age]").forEach(b => b.onclick = () => {
    state.age = b.dataset.age; state.moreOpen = false;
    try { localStorage.setItem("kbr_age", state.age); } catch (_) { /* 무시 */ }
    renderBeauty();
  });
  const skinEl = document.getElementById("beauty-skins");
  const skins = ["all", ...SKIN_TYPES];
  skinEl.innerHTML = skins.map(k =>
    `<button class="chip ${state.skin === k ? "active" : ""}" data-skin="${k}" type="button" aria-pressed="${state.skin === k}">${esc(k === "all" ? d.skinAll : (d.skin[k] || k))}</button>`).join("");
  skinEl.querySelectorAll("[data-skin]").forEach(b => b.onclick = () => { state.skin = b.dataset.skin; state.moreOpen = false; renderBeauty(); });
  const cats = ["all", ...BEAUTY_CATS];
  const catEl = document.getElementById("beauty-cats");
  catEl.innerHTML = cats.map(k =>
    `<button class="chip ${state.bcat === k ? "active" : ""}" data-bcat="${k}" type="button" aria-pressed="${state.bcat === k}">${esc(d.bcats[k] || k)}</button>`).join("");
  catEl.querySelectorAll("[data-bcat]").forEach(b => b.onclick = () => { state.bcat = b.dataset.bcat; state.moreOpen = false; renderBeauty(); });
  // v8: 효과(고민) 칩 — 화해식. 하나만 고를 수 있다.
  const effEl = document.getElementById("beauty-effects");
  const effs = ["all", ...EFFECTS];
  effEl.innerHTML = effs.map(k =>
    `<button class="chip ${state.effect === k ? "active" : ""}" data-effect="${k}" type="button" aria-pressed="${state.effect === k}">${esc(k === "all" ? d.effectAll : "#" + (d.effects[k] || k))}</button>`).join("");
  effEl.querySelectorAll("[data-effect]").forEach(b => b.onclick = () => { state.effect = b.dataset.effect; state.moreOpen = false; renderBeauty(); });
  // v8: 정렬 칩
  const sortEl = document.getElementById("beauty-sort");
  const sortLabels = { popular: d.sortPopular, rating: d.sortRating, price: d.sortPrice };
  sortEl.innerHTML = BEAUTY_SORTS.map(k =>
    `<button class="chip sort ${state.sort === k ? "active" : ""}" data-sort="${k}" type="button" aria-pressed="${state.sort === k}">${esc(sortLabels[k])}</button>`).join("");
  sortEl.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => {
    state.sort = b.dataset.sort; state.moreOpen = false;
    try { localStorage.setItem("kbr_sort", state.sort); } catch (_) { /* 무시 */ }
    renderBeauty();
  });
  const pEl = document.getElementById("beauty-prices");
  pEl.innerHTML = Object.keys(PRICE_BANDS).map(k =>
    `<button class="chip ${state.pband === k ? "active" : ""}" data-pband="${k}" type="button" aria-pressed="${state.pband === k}">${esc(d.pbands[k])}</button>`).join("");
  pEl.querySelectorAll("[data-pband]").forEach(b => b.onclick = () => { state.pband = b.dataset.pband; state.moreOpen = false; renderBeauty(); });
  // ‘최저가 비교’ 칩: 2곳 이상 판매처가 있는 상품만 모아 본다
  const cEl = document.getElementById("beauty-compare");
  const n = comparableCount();
  cEl.classList.toggle("hidden", n === 0 || OWN_TAB_CHANNELS.includes(state.guideTab));
  cEl.innerHTML = `<button class="chip cmp-only ${state.priceOnly ? "active" : ""}" data-cmponly="1" type="button" aria-pressed="${state.priceOnly}">${esc(d.cmpFilter)} (${n})</button>`;
  const cBtn = cEl.querySelector("[data-cmponly]");
  if (cBtn) cBtn.onclick = () => { state.priceOnly = !state.priceOnly; state.moreOpen = false; renderBeauty(); };
  renderFilterSummaries();
}

// 컴팩트 필터 바 버튼에 지금 고른 값을 바로 보여 준다(열지 않아도 상태를 알게)
function renderFilterSummaries() {
  const d = t();
  const set = (id, text, on) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    if (el.parentElement) el.parentElement.classList.toggle("on", !!on);
  };
  const pickText = { all: d.fPick, men: d.pickMen, g20: d.pickGift20, g30: d.pickGift30 }[state.pick] || d.fPick;
  const sortText = { popular: d.sortPopular, rating: d.sortRating, price: d.sortPrice }[state.sort] || d.sortLabel;
  set("fsum-pick", pickText, state.pick !== "all");
  set("fsum-sort", sortText, state.sort !== "popular");
  set("fsum-skin", state.skin === "all" ? d.fSkin : (d.skin[state.skin] || state.skin), state.skin !== "all");
  set("fsum-effect", state.effect === "all" ? d.fEffect : "#" + (d.effects[state.effect] || state.effect), state.effect !== "all");
  set("fsum-price", state.pband === "all" ? d.fPrice : (d.pbands[state.pband] || state.pband), state.pband !== "all");
}

function renderBeauty() {
  const d = t();
  const lang = state.lang || "en";
  closeDrops();   // 값을 고르면 열려 있던 필터 드롭다운은 닫는다
  const status = document.getElementById("beauty-status");
  const head = document.getElementById("beauty-head");
  const listEl = document.getElementById("beauty-list");
  const moreEl = document.getElementById("beauty-more");
  const moreBtn = document.getElementById("btn-beauty-more");
  renderBeautyChips();
  renderMySkinBox();   // v13: 내 피부 타입(한 번만 묻는다)
  if (WEEKLY.status !== "ok") {
    head.textContent = "";
    listEl.innerHTML = moreEl.innerHTML = "";
    moreBtn.classList.add("hidden");
    if (WEEKLY.status === "fail") {
      status.innerHTML = `<div class="status-box error">${esc(d.weeklyFail)}
        <button class="btn btn-ghost" type="button" id="btn-weekly-retry" style="margin-top:8px; width:100%;">${esc(d.retry)}</button></div>`;
      document.getElementById("btn-weekly-retry").onclick = loadWeekly;
    } else {
      status.innerHTML = `<div class="status-box">${esc(d.weeklyLoading)}</div>`;
    }
    renderPicks();
    if (typeof renderRequestBox === "function") renderRequestBox();   // v29: 화장품 데이터를 못 읽으면 요청함은 숨긴다
    return;
  }
  const chTab = beautyChannelOf(state.guideTab);
  // 검색어가 있으면 채널을 넘어 찾는다(올영 탭에서 '리들샷'을 쳐도 다이소 템이 나오게)
  const searching = !!state.query.trim();
  // v13: 내 피부 타입을 정해 두면 인기순에서 맞는 제품이 앞에 온다
  const filtered = applyMySkinOrder(filterBeauty(WEEKLY.data.beauty, { cat: state.bcat, band: state.pband, q: state.query, lang, skin: state.skin, priceOnly: state.priceOnly, effect: state.effect, channel: searching ? "all" : chTab, sort: state.sort, age: state.age }));
  const filtering = state.bcat !== "all" || state.pband !== "all" || searching || state.skin !== "all" || state.priceOnly || state.effect !== "all" || state.age !== "all";
  head.textContent = searching ? d.searchHead.replace("{q}", state.query.trim())
    : !filtering
    ? (chTab === "daiso" ? d.headDaiso : chTab === "department" ? d.headDepartment : d.headOliveyoung)
    : state.priceOnly && state.bcat === "all" && state.skin === "all" ? d.cmpOnlyHead
    : state.age !== "all" && state.bcat === "all" && state.skin === "all" && state.effect === "all" ? d.rankTitle.replace("{cat}", d.ages[state.age] || state.age)
    : state.effect !== "all" ? d.rankTitle.replace("{cat}", "#" + (d.effects[state.effect] || state.effect))
    : state.bcat === "all" && state.skin !== "all" ? d.rankTitle.replace("{cat}", d.skin[state.skin] || state.skin)
    : d.rankTitle.replace("{cat}", d.bcats[state.bcat] || state.bcat);
  status.innerHTML = filtered.length ? ""
    : `<div class="status-box">${esc(state.pband !== "all" ? d.priceNoMatch : d.noMatch)}</div>`;
  listEl.innerHTML = filtered.slice(0, TOP_N).map((b, i) => beautyRowHtml(b, i + 1)).join("");
  const rest = filtered.slice(TOP_N);
  moreEl.innerHTML = rest.map((b, i) => beautyRowHtml(b, TOP_N + i + 1)).join("");
  moreEl.classList.toggle("hidden", !state.moreOpen || !rest.length);
  moreBtn.classList.toggle("hidden", !rest.length);
  moreBtn.textContent = state.moreOpen ? d.showLess : d.moreBtn.replace("{n}", rest.length);
  moreBtn.setAttribute("aria-expanded", state.moreOpen);
  document.querySelectorAll("#guide-beauty [data-bshow]").forEach(b => b.onclick = () => openCardModal(b.dataset.bshow));
  renderCompareBar();
  renderPicks();
  renderFilterButton();
  if (typeof renderRequestBox === "function") renderRequestBox();   // v29: 검색 결과가 0건이면 요청함
}

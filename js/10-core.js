// KBeauty Radar — 앱 상태(state)·데이터 로딩(weekly-hot/events)·번역 적용·TOP 10
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

let state = {
  lang: localStorage.getItem("kbr_lang") || "",
  cat: "all",
  query: "",
  saved: JSON.parse(localStorage.getItem("kbr_saved") || "[]"),
  activeItem: null,
  toggles: new Set(),
  guideTab: defaultGuideTab(localStorage.getItem("kbr_lang") || "", localStorage.getItem("kbr_guide_tab")),
  // 사용자가 탭을 직접 고른 적이 있나 — 없으면 언어에 따라 기본 탭을 다시 정한다(한국어=올영)
  guideTabUser: !!localStorage.getItem("kbr_guide_tab"),
  age: ["10s", "20s", "30s", "40s"].includes(localStorage.getItem("kbr_age")) ? localStorage.getItem("kbr_age") : "all",
  bcat: "all",
  pband: "all",
  moreOpen: false,
  compareOpen: null,
  priceOnly: false,
  skin: "all",
  effect: "all",
  rvStars: 5,
  sort: ["popular", "rating", "price"].includes(localStorage.getItem("kbr_sort")) ? localStorage.getItem("kbr_sort") : "popular",
  cmp: (() => {
    try {
      const a = JSON.parse(localStorage.getItem("kbr_cmp") || "[]");
      return Array.isArray(a) ? a.filter(x => typeof x === "string").slice(0, 3) : [];
    } catch (_) { return []; }
  })(),
  // v7: 셰이드 파인더 선택값 / 남자·선물 픽 필터
  shade: (() => {
    try {
      const a = JSON.parse(localStorage.getItem("kbr_shade") || "null");
      if (a && typeof a.depth === "string" && typeof a.undertone === "string") {
        return { depth: a.depth, undertone: a.undertone, anchor: typeof a.anchor === "string" ? a.anchor : "" };
      }
    } catch (_) { /* 저장값이 깨졌으면 기본값 */ }
    return { depth: "medium", undertone: "neutral", anchor: "" };
  })(),
  pick: ["men", "g20", "g30"].includes(localStorage.getItem("kbr_pick")) ? localStorage.getItem("kbr_pick") : "all"
};

// 주간 데이터: { status: "loading" | "ok" | "fail", data: sanitizeWeekly() 결과 }
const WEEKLY = { status: "loading", data: null };
async function loadWeekly() {
  WEEKLY.status = "loading";
  renderBeauty();
  try {
    const res = await fetch("./data/weekly-hot.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(String(res.status));
    const data = sanitizeWeekly(await res.json(), ITEMS.map(i => i.id));
    if (!data) throw new Error("invalid");
    WEEKLY.data = data;
    WEEKLY.status = "ok";
  } catch (_) {
    WEEKLY.status = "fail"; // 약국 핫템 탭은 ITEMS만으로 계속 동작한다
  }
  renderWeeklyBadge();
  renderPriceIntel();
  renderPriceTab();
  renderTop10();
  renderItems();
  renderBeauty();
  openFromHash();
}

// 할인행사: data/events.json 하나로 관리하고, 오늘 날짜로 진행 중/곧 시작만 남긴다
const EVENTS = { status: "loading", data: null };
async function loadEvents() {
  EVENTS.status = "loading";
  try {
    const res = await fetch("./data/events.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(String(res.status));
    const data = sanitizeEvents(await res.json());
    if (!data) throw new Error("invalid");
    EVENTS.data = data;
    EVENTS.status = "ok";
  } catch (_) {
    EVENTS.status = "fail"; // 행사 바는 숨기고 나머지 화면은 그대로 쓴다
    EVENTS.data = null;
  }
  renderSaleBar();
}

function t() { return UI[state.lang || "en"] || UI.en; }

function renderLangButton() {
  const l = LANGS.find(x => x.code === (state.lang || "en")) || LANGS[0];
  document.getElementById("current-lang-flag").textContent = l.flag;
  document.getElementById("current-lang-name").textContent = l.native;
}

function applyTranslations() {
  const d = t();
  document.getElementById("ui-subtitle").textContent = d.subtitle;
  document.getElementById("ui-hero-badge").textContent = d.heroBadge;
  document.getElementById("ui-hero-title").textContent = d.heroTitle;
  document.getElementById("ui-hero-desc").textContent = d.heroDesc;
  document.getElementById("search-box").placeholder = d.searchPh;
  renderSearchSuggests();
  document.getElementById("nav-home").textContent = d.navHome;
  document.getElementById("nav-scan").textContent = d.navScan;
  document.getElementById("nav-price").textContent = d.navPrice;
  document.getElementById("nav-nearby").textContent = d.navNearby;
  document.getElementById("nav-saved").innerHTML = `${d.navSaved} (<span id="saved-count">${state.saved.length}</span>)`;
  document.getElementById("ui-scan-title").textContent = d.scanTitle;
  document.getElementById("ui-scan-desc").textContent = d.scanDesc;
  document.getElementById("ui-upload-hint").textContent = d.uploadHint;
  document.getElementById("btn-analyze-ing").textContent = d.analyzeBtn;
  document.getElementById("ui-saved-title").textContent = d.savedTitle;
  document.getElementById("ui-saved-desc").textContent = d.savedDesc;
  document.getElementById("ui-price-title").textContent = d.priceTabTitle;
  document.getElementById("ui-price-desc").textContent = d.priceTabDesc;
  document.getElementById("ui-opt-label").textContent = d.optLabel;
  document.getElementById("ui-map-title").textContent = d.mapTitle; // 타입별 제목은 renderMapHeader가 덮어쓴다
  document.getElementById("ui-map-desc").textContent = d.mapDesc;
  document.getElementById("btn-locate").textContent = d.locate;
  document.getElementById("map-search-input").placeholder = d.searchAreaPh;
  document.getElementById("map-search-input").setAttribute("aria-label", d.searchAreaPh);
  document.getElementById("map-search-btn").textContent = d.searchBtn;
  document.getElementById("ui-map-privacy").textContent = d.privacy;
  document.getElementById("ui-top10-title").textContent = d.top10Title;
  document.getElementById("ui-top10-sub").textContent = d.top10Sub;
  document.getElementById("btn-type-ing").textContent = d.typeBtn;
  document.querySelectorAll("[data-disclaimer] .dtext").forEach(el => { el.textContent = d.disclaimerFixed; });
  document.documentElement.lang = state.lang || "en";
  // 한국어는 큰 배너 대신 1줄 안내(.hero.slim), 기본 탭도 한국인 기준으로(올영)
  const heroEl = document.getElementById("hero");
  if (heroEl) heroEl.classList.toggle("slim", isKo(state.lang || "en"));
  if (!state.guideTabUser) state.guideTab = defaultGuideTab(state.lang || "", null);
  renderQuota();
  renderGuideTab();
  renderWeeklyBadge();
  renderPriceIntel();
  renderPriceTab();
  renderBeauty();
  renderSaleBar();
  renderCompareBar();
  renderShade();
  renderPicks();
  renderTaxLine();
  renderTop10();
  renderMapFilters();
  renderMapTypes();
  renderMapHeader();
  renderMapHot();
  renderMapCenter();
  renderPharmacies();
  renderLangButton();
  renderCategories();
  renderItems();
  renderSaved();
}

// ---- TOP 10 (ITEMS 순서 = 많이 찾는 순서) ----
// 약국 핫템 순서: 주간 파일의 pharm.order → 없거나 틀리면 ITEMS 순서
function orderedItems() {
  const order = WEEKLY.data && WEEKLY.data.order;
  return order ? order.map(id => ITEMS.find(x => x.id === id)) : ITEMS.slice();
}
function rankOf(id) { return orderedItems().findIndex(x => x.id === id) + 1; }

function renderTop10() {
  const lang = state.lang || "en";
  const el = document.getElementById("top10-list");
  el.innerHTML = orderedItems().slice(0, 10).map((item, i) => `
    <li><button class="top10-row" type="button" data-show="${item.id}">
      <span class="rank ${i < 3 ? "top3" : ""}" aria-hidden="true">${i + 1}</span>
      <span class="top10-text">
        <span class="top10-title">${esc(item.title[lang] || item.title.en)}</span>
        <span class="top10-kr" lang="ko">${esc(item.krName)}</span>
      </span>
      <span class="top10-price">${esc(item.price)}</span>
    </button></li>`).join("");
  el.querySelectorAll("[data-show]").forEach(b => b.onclick = () => openCardModal(b.dataset.show));
}

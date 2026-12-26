// KBeauty Radar — 이벤트 연결·탭 전환·초기 실행 — 반드시 마지막에 로드
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// Events
document.getElementById("btn-locate").onclick = locate;
document.getElementById("map-search-form").onsubmit = (e) => {
  e.preventDefault();
  const input = document.getElementById("map-search-input");
  const q = input ? input.value.trim() : "";
  if (!q) { if (input) input.focus(); return; }
  searchPlace(q);
};
document.getElementById("search-box").oninput = (e) => {
  state.query = e.target.value;
  state.moreOpen = false;
  renderItems();
  renderBeauty();
};
document.querySelectorAll("#guide-seg .seg-btn").forEach(b => b.onclick = () => setGuideTab(b.dataset.gtab));
document.querySelectorAll("#home-mode .hm-btn").forEach(b => b.onclick = () => setHomeMode(b.dataset.hmode));   // v34
document.getElementById("season-go").onclick = openSeasonPicks;
document.querySelectorAll("#quick-menu .qm-btn").forEach(b => b.onclick = () => quickGo(b.dataset.qgo));   // v34 ②
// v20: [필터] 버튼 → 바텀시트. 칩을 누르면 목록은 바로 바뀌고, [N개 상품 보기]·✕·바깥·Esc로 닫는다
document.getElementById("btn-filter").onclick = openFilterSheet;
document.getElementById("btn-filter-close").onclick = closeFilterSheet;
document.getElementById("btn-filter-apply").onclick = closeFilterSheet;
document.getElementById("btn-filter-reset").onclick = resetFilters;
document.getElementById("filter-sheet").onclick = (e) => { if (e.target.id === "filter-sheet") closeFilterSheet(); };
document.getElementById("filter-sheet").addEventListener("click", (e) => {
  // 시트 안의 칩을 누르면 결과 수·뱃지를 바로 갱신(렌더 함수가 칩을 다시 그린 뒤)
  if (e.target.closest && e.target.closest(".chip")) setTimeout(renderFilterButton, 0);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeFilterSheet(); });
// 시트 안 섹션(details)은 접히지 않게 한다
document.querySelectorAll("#filter-sheet .fdrop > summary").forEach(sm => sm.addEventListener("click", e => e.preventDefault()));
// v20: 인기 검색어·바코드 칩은 검색창을 눌렀을 때(또는 검색어가 있을 때)만 펼친다
(function () {
  const top = document.getElementById("home-top");
  const box = document.getElementById("search-box");
  const row = document.getElementById("search-suggests");
  const sync = () => top.classList.toggle("searching", document.activeElement === box || !!state.query.trim());
  box.addEventListener("focus", sync);
  box.addEventListener("blur", () => setTimeout(sync, 150));
  box.addEventListener("input", sync);
  // 칩을 눌러도 검색창 포커스를 뺏지 않게(줄이 접히기 전에 클릭이 먹도록)
  row.addEventListener("mousedown", e => e.preventDefault());
  row.addEventListener("click", () => setTimeout(sync, 0));
  sync();
})();
document.getElementById("btn-bc-inline").onclick = openBarcode;
document.getElementById("btn-scan-bc").onclick = () => { track("scan", "barcode_open"); openBarcode(); };
document.getElementById("price-intel").onclick = () => {
  goTab("price");
  const h = document.getElementById("ui-price-title");
  if (h) h.scrollIntoView({ block: "start", behavior: "smooth" });
};
document.getElementById("btn-beauty-more").onclick = () => { state.moreOpen = !state.moreOpen; renderBeauty(); };
document.getElementById("btn-open-lang").onclick = openLangModal;
document.getElementById("req-form").onsubmit = submitProductRequest;   // v29: 비공개 제품 요청함(검색 0건일 때만 보임)
document.getElementById("sale-bar").onclick = openSaleModal;
document.getElementById("btn-close-sale").onclick = () => document.getElementById("sale-modal").classList.remove("open");
document.getElementById("sale-modal").onclick = (e) => {
  if (e.target.id === "sale-modal") e.target.classList.remove("open");
};
document.getElementById("btn-cmp-open").onclick = openCompareModal;
document.getElementById("btn-close-cmp").onclick = () => document.getElementById("cmp-modal").classList.remove("open");
document.getElementById("cmp-modal").onclick = (e) => {
  if (e.target.id === "cmp-modal") e.target.classList.remove("open");
};
document.getElementById("btn-cmp-clear").onclick = () => {
  state.cmp = [];
  localStorage.setItem("kbr_cmp", JSON.stringify([]));
  renderCompareBar();
  renderBeauty();
  document.getElementById("cmp-modal").classList.remove("open");
};
document.getElementById("btn-close-card").onclick = () => document.getElementById("card-modal").classList.remove("open");
document.getElementById("card-modal").onclick = (e) => {
  if (e.target.id === "card-modal") e.target.classList.remove("open");
};
document.getElementById("lang-modal").onclick = (e) => {
  if (e.target.id === "lang-modal" && state.lang) e.target.classList.remove("open");
};
document.getElementById("btn-analyze-ing").onclick = analyzeIngredients;
document.getElementById("btn-type-ing").onclick = () => {
  const box = document.getElementById("ing-input");
  box.scrollIntoView({ behavior: "smooth", block: "center" });
  box.focus();
};
document.getElementById("label-file").onchange = (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const img = document.getElementById("preview-img");
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(file);
  img.style.display = "block";
  scanLabel(file);
  e.target.value = ""; // 같은 사진을 다시 골라도 change가 뜨도록
};

function goTab(tab) {
  if (tab === "price" && !comparableCount()) tab = "home";
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.getElementById("tab-home").classList.toggle("hidden", tab !== "home");
  document.getElementById("tab-scan").classList.toggle("hidden", tab !== "scan");
  document.getElementById("tab-price").classList.toggle("hidden", tab !== "price");
  document.getElementById("tab-nearby").classList.toggle("hidden", tab !== "nearby");
  document.getElementById("tab-saved").classList.toggle("hidden", tab !== "saved");
  if (tab === "scan") renderQuota(); // 자정이 지나면 무료 횟수 리셋 반영
  if (tab === "nearby") openNearby();
  if (tab === "price") renderPriceTab();
  window.scrollTo(0, 0);
}
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.onclick = () => goTab(btn.dataset.tab);
});

// 필터 드롭다운: 하나를 열면 다른 것은 닫고, 바깥을 누르면 모두 닫는다
document.querySelectorAll(".fdrop").forEach(drop => {
  if (drop.closest("#filter-sheet")) return;   // v20: 시트 안 섹션은 늘 펼침
  drop.addEventListener("toggle", () => {
    if (!drop.open) return;
    document.querySelectorAll(".fdrop[open]").forEach(other => { if (other !== drop) other.removeAttribute("open"); });
  });
});
document.addEventListener("click", (e) => {
  if (!e.target || !e.target.closest || !e.target.closest(".fdrop")) closeDrops();
});

// v19: 제품 사진을 못 불러오면(주소 변경·오프라인) 그 자리를 카테고리 아이콘으로 바꾼다. error는 버블링되지 않아 capture로 받는다
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  const box = img.closest(".b-thumb");
  if (!box) return;
  box.classList.add("icon");
  // v21: 깨진 사진 자리도 사진 없는 상품과 같은 플레이스홀더(이니셜 + 파스텔 + 카테고리 아이콘)
  (box.dataset.ph || "ph ph-0").split(" ").forEach(c => box.classList.add(c));
  box.setAttribute("aria-hidden", "true");
  box.textContent = "";
  const ini = document.createElement("span"); ini.className = "ph-ini"; ini.textContent = box.dataset.ini || "K";
  const ic = document.createElement("span"); ic.className = "ph-ic"; ic.textContent = box.dataset.icon || "✨";
  box.append(ini, ic);
}, true);

// ---- v22: 휴대폰 뒤로가기 — 팝업·시트를 한 단계씩 닫고, 홈에서는 두 번 연속 눌러야 종료 ----
// 팝업이 열릴 때마다 history에 한 칸을 쌓고(pushState), 뒤로가기(popstate)가 오면 맨 위 팝업만 닫는다.
// 버튼(✕·바깥 누르기)으로 닫으면 쌓아 둔 칸을 조용히 되돌린다(skipPop). 맨 아래에는 늘 '가드' 한 칸을 둔다.
const BACK_OVERLAYS = [
  ["bc-modal", () => closeBarcode()],
  ["filter-sheet", () => closeFilterSheet()],
  ["list-modal", null],
  ["cmp-modal", null],
  ["sale-modal", null],
  ["card-modal", null],
  ["lang-modal", null]
];
const backNav = { pushed: 0, skipPop: 0, closingByBack: false, lastBackAt: 0 };
function topOverlay() {
  for (const [id, close] of BACK_OVERLAYS) {
    const el = document.getElementById(id);
    if (!el || !el.classList.contains("open")) continue;
    if (id === "lang-modal" && !state.lang) continue;   // 첫 실행 언어 선택은 닫을 수 없다
    return { el, close: close || (() => el.classList.remove("open")) };
  }
  return null;
}
function activeTab() {
  const b = document.querySelector(".nav-btn.active");
  return b ? b.dataset.tab : "home";
}
(function initBackNav() {
  if (!window.history || !history.pushState) return;
  try {
    history.replaceState({ kbr: "base" }, "");
    history.pushState({ kbr: "guard" }, "");
  } catch (_) { return; }
  const observer = new MutationObserver(records => {
    for (const r of records) {
      const el = r.target;
      const was = String(r.oldValue || "").split(/\s+/).includes("open");
      const now = el.classList.contains("open");
      if (!was && now) { history.pushState({ kbr: "overlay" }, ""); backNav.pushed++; }
      else if (was && !now && backNav.pushed > 0) {
        backNav.pushed--;
        if (!backNav.closingByBack) { backNav.skipPop++; history.back(); }
      }
    }
  });
  for (const [id] of BACK_OVERLAYS) {
    const el = document.getElementById(id);
    if (el) observer.observe(el, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  }
  window.addEventListener("popstate", () => {
    if (backNav.skipPop > 0) { backNav.skipPop--; return; }
    const top = topOverlay();
    const act = backAction({ overlayOpen: !!top, tab: activeTab(), lastBackAt: backNav.lastBackAt, now: Date.now() });
    if (act === "close") {
      backNav.closingByBack = true;
      top.close();
      // MutationObserver는 비동기라 다음 틱에 플래그를 내린다
      setTimeout(() => { backNav.closingByBack = false; }, 0);
      return;
    }
    if (act === "home") { goTab("home"); history.pushState({ kbr: "guard" }, ""); return; }
    if (act === "exit") { history.back(); return; }   // 맨 아래(base)에서 한 번 더 → 앱/페이지를 떠난다
    backNav.lastBackAt = Date.now();
    toast(t().backExit);
    history.pushState({ kbr: "guard" }, "");
  });
})();

// v23 카드 전체 누르기: 제목·작은 버튼만 눌리고 카드 나머지는 반응이 없던 곳(남자·선물 픽, 약국 카드, 찜 카드,
// 셰이드 호수·매장, 행사 목록)을 카드 어디를 눌러도 그 카드의 대표 동작(상세 팝업 또는 판매처 링크)이 실행되게 한다.
// 카드 안의 다른 버튼·링크(☆, 🗑 등)를 누른 경우는 그 버튼이 처리하므로 건드리지 않는다.
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button) return;
  const card = e.target.closest(TAP_CARDS.join(","));
  if (!card || e.target.closest("button, a, input, select, textarea, label, summary")) return;
  if (window.getSelection && String(window.getSelection()).length) return; // 글자를 길게 눌러 고르는 중
  const primary = card.querySelector(TAP_PRIMARY);
  if (primary) primary.click();
});

// Init
renderQuickIngChips();
applyTranslations();    loadWeekly();
loadReviewStats();   // v18: 카드의 ★ 리뷰 수 · 평균(모두의 리뷰)
loadEvents();
loadShades();
loadPicks();
renderCompareBar();
window.addEventListener("hashchange", openFromHash);
if (!state.lang) {
  openLangModal();
}

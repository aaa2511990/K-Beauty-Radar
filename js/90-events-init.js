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
document.getElementById("price-intel").onclick = () => {
  goTab("price");
  const h = document.getElementById("ui-price-title");
  if (h) h.scrollIntoView({ block: "start", behavior: "smooth" });
};
document.getElementById("btn-beauty-more").onclick = () => { state.moreOpen = !state.moreOpen; renderBeauty(); };
document.getElementById("btn-open-lang").onclick = openLangModal;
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
  box.setAttribute("aria-hidden", "true");
  box.textContent = box.dataset.icon || "✨";
}, true);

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

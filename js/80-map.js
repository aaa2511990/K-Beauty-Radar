// KBeauty Radar — 주변 매장 지도·카카오 지도·커뮤니티 재고 제보(Supabase)
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

// ---- 주변 매장 지도 & 커뮤니티 재고 제보 ----
const MYEONGDONG = { lat: 37.5636, lng: 126.9850 };
// 주요 핫플 빠른 이동 칩(좌표는 공개 지리값). 이름은 UI_MAP_NATIONAL.hotPlaces(7개 국어)에서 온다.
const HOT_PLACES = [
  { id: "myeongdong", lat: 37.5636, lng: 126.9850 },
  { id: "hongdae", lat: 37.5572, lng: 126.9245 },
  { id: "seongsu", lat: 37.5445, lng: 127.0557 },
  { id: "gangnam", lat: 37.4979, lng: 127.0276 },
  { id: "busan-seomyeon", lat: 35.1579, lng: 129.0594 },
  { id: "jeju", lat: 33.4890, lng: 126.4930 }
];
const STALE_MS = 7 * 24 * 3600 * 1000;   // 7일 지나면 흐리게
const FLAG_HIDE = 3;                      // 오류 신고 3건 이상이면 숨김
const mapState = {
  center: null, centerName: "", centerKind: "", hotId: null, radius: 1000, soldOutOnly: false,
  type: "pharmacy", radiusPref: {},
  pharmacies: [], reports: [], reportsEnabled: null,
  selected: null, openForm: null, flagged: new Set(readStoredArray("kbr_flagged")),
  map: null, markers: [], kakaoReady: null, loading: false, failed: false, reqId: 0
};
const PLACE_TYPES = ["pharmacy", "oliveyoung", "daiso", "department"];
// 백화점은 목적지라 동네 약국처럼 촘촘하지 않다. 강남역 1km 안에는 백화점이 없어(v15 확인)
// 1km 기본값으로는 또 "0곳"이 되므로, 백화점으로 바꿀 때만 3km를 기본으로 연다.
const DEFAULT_RADIUS = { pharmacy: 1000, oliveyoung: 1000, daiso: 1000, department: 3000 };
// 매장 종류별 마커 색(약국 청록 · 올리브영 진초록 · 다이소 빨강 · 백화점 바이올렛)
const MARKER_STYLE = {
  pharmacy: { bg: "#0F5132", emoji: "💊" },
  oliveyoung: { bg: "#1f4d2b", emoji: "🛍️" },
  daiso: { bg: "#d21f28", emoji: "🏬" },
  department: { bg: "#5b21b6", emoji: "✨" }
};

let configPromise = null;
function getConfig() {
  if (!configPromise) {
    configPromise = fetch("/api/config")
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return configPromise;
}

function deviceId() {
  let id = localStorage.getItem("kbr_device");
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID()
      : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
    localStorage.setItem("kbr_device", id);
  }
  return id;
}

function supa(cfg, path, opts = {}) {
  return fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: cfg.supabaseAnonKey,
      Authorization: `Bearer ${cfg.supabaseAnonKey}`,
      "Content-Type": "application/json",
      ...(opts.headers || {})
    }
  });
}

// 카카오맵 SDK는 지도 탭을 열 때만 동적으로 로드. 실패하면 리스트만 보여준다(로밍 대비).
function loadKakao(key) {
  if (!key) return Promise.reject(new Error("no key"));
  if (window.kakao && window.kakao.maps && window.kakao.maps.LatLng) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    const timer = setTimeout(() => reject(new Error("timeout")), 8000);
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`;
    s.onload = () => {
      try { window.kakao.maps.load(() => { clearTimeout(timer); resolve(); }); }
      catch (e) { clearTimeout(timer); reject(e); }
    };
    s.onerror = () => { clearTimeout(timer); reject(new Error("load")); };
    document.head.appendChild(s);
  });
}

// 상대시간: 방금 전 / N분 전 / N시간 전 / N일 전 (UI_MAP 7개 국어)
function relTime(iso) {
  const d = t();
  const sec = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return d.justNow;
  if (sec < 3600) return d.minAgo.replace("{n}", Math.floor(sec / 60));
  if (sec < 86400) return d.hrAgo.replace("{n}", Math.floor(sec / 3600));
  return d.dayAgo.replace("{n}", Math.floor(sec / 86400));
}

function freshLabel(r) {
  const d = t();
  return d.repFmt.replace("{time}", relTime(r.created_at)).replace("{stock}", r.in_stock ? d.inStock : d.outStock);
}

function fmtDist(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

// 약국별로 제품마다 가장 최근 제보 1건만 (오류 신고 많은 건 제외)
function latestReports(pid) {
  const seen = new Set();
  return mapState.reports
    .filter(r => r.pharmacy_id === pid && (r.flag_count || 0) < FLAG_HIDE)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .filter(r => (seen.has(r.product_id) ? false : (seen.add(r.product_id), true)));
}

function hasFreshHotStock(pid) {
  return latestReports(pid).some(r => {
    const item = ITEMS.find(x => x.id === r.product_id);
    return r.in_stock && item && item.hot && Date.now() - new Date(r.created_at).getTime() < STALE_MS;
  });
}

function visiblePharmacies() {
  if (!(mapState.type === "pharmacy" && mapState.soldOutOnly)) return mapState.pharmacies;
  return mapState.pharmacies.filter(p => hasFreshHotStock(p.id));
}

function placeTypeLabel() {
  const d = t();
  return (d.types && d.types[mapState.type]) || d.types.pharmacy;
}
// 제목에는 이모지 없이 이름만 쓴다(예: "내 주변 약국")
function placeTypeName() {
  const label = placeTypeLabel();
  return label.includes(" ") ? label.slice(label.indexOf(" ") + 1) : label;
}

function renderMapHeader() {
  const d = t(), name = placeTypeName();
  const pharmacy = mapState.type === "pharmacy";
  document.getElementById("ui-map-title").textContent = d.mapTitleFmt.replace("{type}", name);
  document.getElementById("btn-locate").textContent = d.locateFmt.replace("{type}", name);
  // 약국 설명문(재고 제보 안내)은 약국에서만 맞다 — 다른 매장은 아래 안내문으로 바꿔 준다
  document.getElementById("ui-map-desc").style.display = pharmacy ? "" : "none";
  const note = document.getElementById("map-store-note");
  note.textContent = d.storeNote;
  note.style.display = pharmacy ? "none" : "block";
}

/** 외국어 화면에서는 영문 매장명(백화점 고정목록의 nameEn)을 크게, 한국어 상호는 아래 작게 — 택시·직원에게 보여줄 수 있게 */
function placeTitle(p) {
  return state.lang !== "ko" && p && typeof p.nameEn === "string" && p.nameEn.trim() ? p.nameEn : (p && p.name) || "";
}

function radiusLabel(r) { return r < 1000 ? `${r} m` : `${r / 1000} km`; }

// 주요 핫플 빠른 이동 칩(명동·홍대·성수·강남·부산 서면·제주)
function renderMapHot() {
  const d = t();
  const el = document.getElementById("map-hot");
  if (!el) return;
  const names = Array.isArray(d.hotPlaces) ? d.hotPlaces : [];
  el.innerHTML = HOT_PLACES.map((p, i) =>
    `<button class="chip ${mapState.hotId === p.id ? "active" : ""}" data-hot="${esc(p.id)}" type="button">${esc(names[i] || p.id)}</button>`
  ).join("");
  el.querySelectorAll("[data-hot]").forEach(b => b.onclick = () => {
    const i = HOT_PLACES.findIndex(x => x.id === b.dataset.hot);
    if (i < 0) return;
    mapState.hotId = HOT_PLACES[i].id;
    moveTo(HOT_PLACES[i], names[i] || "", "hot");
  });
}

// "현재 지도: 부산 서면 · 반경 3 km · 다이소 12곳" — 지금 보고 있는 지역을 한 줄로 보여 준다
function renderMapCenter() {
  const el = document.getElementById("map-center-line");
  if (!el) return;
  const d = t();
  if (!mapState.center || !mapState.centerName) { el.textContent = ""; return; }
  const n = mapState.loading ? "…" : String(visiblePharmacies().length);
  // 언어를 바꿔도 핫플 칩·내 위치 이름은 지금 언어로 보여 준다(검색어는 입력한 그대로)
  let place = mapState.centerName;
  if (mapState.centerKind === "hot") {
    const hi = HOT_PLACES.findIndex(p => p.id === mapState.hotId);
    if (hi >= 0 && Array.isArray(d.hotPlaces) && d.hotPlaces[hi]) place = d.hotPlaces[hi];
  } else if (mapState.centerKind === "self") {
    place = d.myLocation;
  }
  el.textContent = d.centerFmt
    .replace("{place}", place)
    .replace("{radius}", radiusLabel(mapState.radius))
    .replace("{type}", placeTypeName())
    .replace("{n}", n);
}

/** 좌표로 지도를 옮기고 그 주변 매장을 다시 불러온다(핫플 칩·내 주변·검색 공통). */
function moveTo(center, name, kind) {
  mapState.center = { lat: center.lat, lng: center.lng };
  if (name !== undefined) mapState.centerName = name;
  mapState.centerKind = kind || "";
  renderMapHot();   // v12: 지역 칩 초록색(active)을 지금 지역으로 옮긴다(예전엔 다시 그리지 않아 명동에 남았다)
  if (mapState.map) mapState.map.setCenter(new window.kakao.maps.LatLng(center.lat, center.lng));
  loadPharmacies();
}

/** 전국 검색: 지역·역·주소 → 서버(카카오)가 좌표를 찾고 그 주변 매장을 함께 내려준다. */
async function searchPlace(term) {
  const q = String(term || "").replace(/\s+/g, " ").trim();
  if (!q) return;
  const d = t();
  const reqId = ++mapState.reqId;
  mapState.loading = true;
  mapState.failed = false;
  mapState.hotId = null;
  mapState.centerName = q;
  mapState.centerKind = "search";
  mapState.selected = null;
  mapState.openForm = null;
  setMapStatus(d.searching, false);
  renderMapCenter();
  renderMapHot();
  let data = null, status = 0;
  try {
    const res = await fetch(`/api/pharmacies?q=${encodeURIComponent(q)}&radius=${mapState.radius}&type=${encodeURIComponent(mapState.type)}`);
    status = res.status;
    data = await res.json().catch(() => null);
  } catch (_) { status = 0; data = null; }
  if (reqId !== mapState.reqId) return;
  if (status === 404) {   // 카카오가 그 이름을 모른다
    mapState.loading = false;
    mapState.center = null;
    mapState.centerName = "";
    mapState.pharmacies = [];
    mapState.reports = [];
    setMapStatus(d.searchNotFound, true);
    renderPharmacies();
    renderMapCenter();
    return;
  }
  if (!data || !data.ok || !data.center || !Number.isFinite(Number(data.center.lat))) {
    mapState.loading = false;
    mapState.failed = true;
    setMapStatus(d.searchFail, true);
    renderPharmacies();
    renderMapCenter();
    return;
  }
  mapState.center = { lat: Number(data.center.lat), lng: Number(data.center.lng) };
  mapState.centerName = data.center.name || q;
  mapState.centerKind = "search";
  mapState.pharmacies = Array.isArray(data.places) ? data.places : (Array.isArray(data.pharmacies) ? data.pharmacies : []);
  if (mapState.type === "pharmacy") await loadReports();
  else { mapState.reports = []; mapState.reportsEnabled = null; }
  if (reqId !== mapState.reqId) return;
  mapState.loading = false;
  setMapStatus("", false);
  renderPharmacies();
  renderMapCenter();
  showMap();
}

function renderMapTypes() {
  const d = t();
  const el = document.getElementById("map-types");
  if (!el) return;
  el.innerHTML = PLACE_TYPES.map(k =>
    `<button class="chip ${mapState.type === k ? "active" : ""}" data-ptype="${k}" type="button" role="tab" aria-selected="${mapState.type === k}">${esc(d.types[k])}</button>`
  ).join("");
  el.querySelectorAll("[data-ptype]").forEach(b => b.onclick = () => setPlaceType(b.dataset.ptype));
}

/** 약국 ↔ 올리브영 ↔ 다이소 ↔ 백화점. 재고 제보·품절 필터는 약국에서만 쓴다. */
function setPlaceType(type) {
  if (!PLACE_TYPES.includes(type) || mapState.type === type) return;
  mapState.type = type;
  mapState.radius = mapState.radiusPref[type] || DEFAULT_RADIUS[type] || mapState.radius;
  if (!mapRadiiFor(type).includes(mapState.radius)) mapState.radius = DEFAULT_RADIUS[type] || 1000;
  mapState.selected = null;
  mapState.openForm = null;
  mapState.soldOutOnly = false;
  mapState.pharmacies = [];
  mapState.reports = [];
  mapState.loading = !!mapState.center;   // 빈 목록이 "없음"으로 잠깐 보이지 않도록
  mapState.markers.forEach(m => m.setMap(null));
  mapState.markers = [];
  renderMapTypes();
  renderMapFilters();
  renderMapHeader();
  renderMapCenter();
  setMapStatus("", false);
  renderPharmacies();
  if (mapState.center) loadPharmacies();
}

/** 반경 칩. 백화점은 매장이 드물어 5km까지(강남역 → 현대 무역센터점 약 3.2km) */
function mapRadiiFor(type) {
  return type === "department" ? [500, 1000, 2000, 3000, 5000] : [500, 1000, 2000, 3000];
}

function renderMapFilters() {
  const d = t();
  const el = document.getElementById("map-filters");
  if (!el) return;
  el.innerHTML = mapRadiiFor(mapState.type).map(r =>
    `<button class="chip ${mapState.radius === r ? "active" : ""}" data-radius="${r}" type="button" aria-pressed="${mapState.radius === r}">${r < 1000 ? `${r} m` : `${r / 1000} km`}</button>`
  ).join("") + (mapState.type === "pharmacy"
    ? `<button class="chip ${mapState.soldOutOnly ? "active" : ""}" data-soldout="1" type="button" aria-pressed="${mapState.soldOutOnly}">${esc(d.soldOutOnly)}</button>`
    : "");
  el.querySelectorAll("[data-radius]").forEach(b => b.onclick = () => {
    mapState.radius = Number(b.dataset.radius);
    mapState.radiusPref[mapState.type] = mapState.radius;
    renderMapFilters();
    renderMapCenter();
    if (mapState.center) loadPharmacies();
  });
  const so = el.querySelector("[data-soldout]");
  if (so) so.onclick = () => {
    mapState.soldOutOnly = !mapState.soldOutOnly;
    renderMapFilters();
    renderPharmacies();
  };
}

function itemTitle(id) {
  const item = ITEMS.find(x => x.id === id);
  const lang = state.lang || "en";
  return item ? (item.title[lang] || item.title.en) : id;
}

function renderPharmacies() {
  const d = t();
  const box = document.getElementById("pharm-list");
  if (!box) return;
  if (!mapState.center) {
    // 아직 아무 지역도 고르지 않은 상태: 무엇을 하면 되는지 한 줄로
    box.innerHTML = `<div class="status-box">${esc(d.searchHint)}</div>`;
    renderMarkers();
    return;
  }
  if (mapState.failed) { box.innerHTML = ""; renderMarkers(); return; }
  const list = visiblePharmacies();
  const pharmacyMode = mapState.type === "pharmacy";
  if (!mapState.loading && !list.length) {
    box.innerHTML = `<div class="status-box">${esc(d.noPlaceFmt.replace("{type}", placeTypeName()))}</div>`;
    renderMarkers();
    return;
  }
  box.innerHTML = list.map(p => {
    const reps = pharmacyMode ? latestReports(p.id) : [];
    const repHtml = !pharmacyMode
      ? ""
      : mapState.reportsEnabled === false
      ? `<div class="rep"><span class="rep-time">${esc(d.reportsOff)}</span></div>`
      : reps.length
        ? reps.map(r => {
            const stale = Date.now() - new Date(r.created_at).getTime() > STALE_MS;
            const flagged = mapState.flagged.has(r.id);
            return `<div class="rep ${stale ? "stale" : ""}">
              <span class="rep-stock">${isInt(r.price_krw, 1) ? esc(won(r.price_krw)) + " · " : ""}${r.in_stock ? "🟢" : "🔴"} ${esc(freshLabel(r))}</span>
              <span>· ${esc(itemTitle(r.product_id))}</span>
              <button class="link-btn" type="button" data-flag="${esc(r.id)}" ${flagged ? "disabled" : ""}>⚑ ${esc(flagged ? d.flagOk : d.flagBtn)}</button>
              ${r.note ? `<span class="rep-note">“${esc(r.note)}”</span>` : ""}
            </div>`;
          }).join("")
        : `<div class="rep"><span class="rep-time">${esc(d.noReports)}</span></div>`;
    const form = mapState.openForm && mapState.openForm.pid === p.id ? reportFormHtml(p.id) : "";
    const badge = `<span class="type-badge ${esc(p.type)}">${esc((d.types && d.types[p.type]) || placeTypeLabel())}</span>`;
    const dir = `https://map.kakao.com/link/to/${encodeURIComponent(p.name)},${p.lat},${p.lng}`;
    return `<article class="pharm ${mapState.selected === p.id ? "selected" : ""}" data-pid="${esc(p.id)}">
      <div class="pharm-top">
        <span class="pharm-name">${badge}<strong>${esc(placeTitle(p))}</strong>${placeTitle(p) !== p.name ? `<span class="pharm-name-ko" lang="ko">${esc(p.name)}</span>` : ""}</span>
        <span class="pharm-dist">${esc(fmtDist(p.distance))}</span>
      </div>
      <div class="pharm-addr">${esc(p.address)}</div>
      ${repHtml}
      <div class="pharm-actions">
        ${pharmacyMode && mapState.reportsEnabled ? `<button class="btn btn-ghost" type="button" data-report="${esc(p.id)}">📝 ${esc(d.reportBtn)}</button>` : ""}
        <a class="btn btn-ghost" href="${esc(dir)}" target="_blank" rel="noopener noreferrer">🧭 ${esc(d.directions)}</a>
        ${p.url ? `<a class="btn btn-ghost" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">🗺️ ${esc(d.openMap)}</a>` : ""}
      </div>
      ${form}
    </article>`;
  }).join("");

  box.querySelectorAll("[data-report]").forEach(b => b.onclick = () => {
    const pid = b.dataset.report;
    mapState.openForm = mapState.openForm && mapState.openForm.pid === pid ? null : { pid, inStock: null };
    renderPharmacies();
  });
  box.querySelectorAll("[data-flag]").forEach(b => b.onclick = () => flagReport(b.dataset.flag));
  bindReportForm(box);
  renderMapCenter();
  renderMarkers();
}

function reportFormHtml(pid) {
  const d = t();
  const f = mapState.openForm;
  const lang = state.lang || "en";
  return `<form class="report-form" data-form="${esc(pid)}" novalidate>
    <label style="font-size:12.5px; font-weight:700;">${esc(d.product)}
      <select name="product">${ITEMS.map(i => `<option value="${i.id}" ${f.product === i.id ? "selected" : ""}>${esc(i.title[lang] || i.title.en)}</option>`).join("")}</select>
    </label>
    <div style="font-size:12.5px; font-weight:700;">${esc(d.pickStock)}</div>
    <div class="stock-pick">
      <button type="button" class="toggle-opt ${f.inStock === true ? "on" : ""}" data-stock="1" aria-pressed="${f.inStock === true}">🟢 ${esc(d.inStock)}</button>
      <button type="button" class="toggle-opt ${f.inStock === false ? "on" : ""}" data-stock="0" aria-pressed="${f.inStock === false}">🔴 ${esc(d.outStock)}</button>
    </div>
    <input name="note" maxlength="140" placeholder="${esc(d.notePh)}" value="${esc(f.note || "")}" />
    <label style="font-size:12.5px; font-weight:700;">${esc(d.priceLabel)}
      <input name="price" type="number" inputmode="numeric" min="1" max="1000000" step="1000" placeholder="${esc(d.pricePh)}" value="${esc(f.price || "")}" />
    </label>
    <div class="price-preview" data-price-preview aria-live="polite"></div>
    ${lang === "ko" ? `<div class="b-sub">💡 ${esc(d.priceTipKo)}</div>` : ""}
    <div class="stock-pick">
      <button type="button" class="btn btn-ghost" data-cancel="1">${esc(d.cancel)}</button>
      <button type="submit" class="btn btn-primary" ${f.inStock === null || f.sending ? "disabled" : ""}>${esc(d.submit)}</button>
    </div>
  </form>`;
}

function bindReportForm(box) {
  const form = box.querySelector("[data-form]");
  if (!form) return;
  const sync = () => {
    mapState.openForm.product = form.product.value;
    mapState.openForm.note = form.note.value;
    mapState.openForm.price = form.price.value;
  };
  const preview = form.querySelector("[data-price-preview]");
  const showPrice = () => {
    const r = parsePrice(form.price.value);
    preview.classList.toggle("error", !r.ok);
    preview.textContent = !r.ok ? t().priceInvalid : (r.value ? won(r.value) : "");
    return r;
  };
  form.price.oninput = () => { mapState.openForm.price = form.price.value; showPrice(); };
  showPrice();
  form.querySelectorAll("[data-stock]").forEach(b => b.onclick = () => {
    sync();
    mapState.openForm.inStock = b.dataset.stock === "1";
    renderPharmacies();
  });
  form.querySelector("[data-cancel]").onclick = () => { mapState.openForm = null; renderPharmacies(); };
  form.onsubmit = (e) => {
    e.preventDefault();
    sync();
    if (!showPrice().ok) { form.price.focus(); return; }
    submitReport(form.dataset.form);
  };
}

function setMapStatus(msg, isError) {
  setStatus(document.getElementById("map-status"), msg, isError);
}

async function submitReport(pid) {
  const d = t();
  const f = mapState.openForm;
  const p = mapState.pharmacies.find(x => x.id === pid);
  if (!f || f.inStock === null || !p) return;
  const price = parsePrice(f.price);
  if (!price.ok) { setMapStatus(d.priceInvalid, true); return; }
  const cfg = await getConfig();
  f.sending = true;
  renderPharmacies();
  let ok = false, limited = false;
  try {
    const res = await supa(cfg, "reports", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        product_id: f.product || ITEMS[0].id,
        pharmacy_id: p.id,
        pharmacy_name: p.name.slice(0, 80),
        lat: p.lat, lng: p.lng,
        in_stock: f.inStock,
        note: (f.note || "").trim().slice(0, 140) || null,
        device_id: deviceId(),
        ...(price.value ? { price_krw: price.value } : {}) // 빈칸이면 키 자체를 보내지 않는다
      })
    });
    ok = res.ok;
    if (!ok) {
      // DB 트리거(10분 내 같은 약국·제품 재제보 / 1분 3건 초과)는 429 또는 메시지로 온다
      let body = null;
      try { body = await res.json(); } catch (_) { body = null; }
      const msg = body && typeof body.message === "string" ? body.message : "";
      limited = res.status === 429 || /duplicate_report|rate_limited/.test(msg);
    }
  } catch (_) { ok = false; }
  if (ok) {
    mapState.openForm = null;
    setMapStatus(d.reportOk, false);
    await loadReports();
  } else {
    f.sending = false;
    setMapStatus(limited ? d.rateLimited : d.reportFail, true);
  }
  renderPharmacies();
}

async function flagReport(id) {
  const cfg = await getConfig();
  try {
    const res = await supa(cfg, "report_flags", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ report_id: id, device_id: deviceId() })
    });
    if (!res.ok && res.status !== 409) throw new Error(String(res.status)); // 409 = 이미 신고함
    mapState.flagged.add(id);
    localStorage.setItem("kbr_flagged", JSON.stringify([...mapState.flagged].slice(-200)));
    renderPharmacies();
  } catch (_) {
    setMapStatus(t().reportFail, true);
  }
}

async function loadReports() {
  const cfg = await getConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) { mapState.reportsEnabled = false; mapState.reports = []; return; }
  const ids = mapState.pharmacies.map(p => p.id);
  if (!ids.length) { mapState.reportsEnabled = true; mapState.reports = []; return; }
  const inList = ids.map(id => `"${String(id).replace(/["\\,()]/g, "")}"`).join(",");
  try {
    const res = await supa(cfg, `report_feed?select=*&pharmacy_id=in.(${encodeURIComponent(inList)})&order=created_at.desc&limit=500`);
    if (!res.ok) throw new Error(String(res.status));
    const rows = await res.json();
    mapState.reports = Array.isArray(rows) ? rows.filter(r => r && typeof r.id === "string" && typeof r.created_at === "string") : [];
    mapState.reportsEnabled = true;
  } catch (_) {
    mapState.reports = [];
    mapState.reportsEnabled = false;
  }
}

async function loadPharmacies() {
  const d = t();
  const { lat, lng } = mapState.center;
  const reqId = ++mapState.reqId;
  const type = mapState.type;
  mapState.loading = true;
  mapState.failed = false;
  setMapStatus(d.loadingPlace, false);
  let data = null;
  try {
    const res = await fetch(`/api/pharmacies?lat=${lat}&lng=${lng}&radius=${mapState.radius}&type=${encodeURIComponent(type)}`);
    data = await res.json();
    if (!res.ok || !data.ok) throw new Error("fail");
  } catch (_) {
    if (reqId !== mapState.reqId) return;
    mapState.loading = false;
    mapState.failed = true;
    mapState.pharmacies = [];
    setMapStatus(d.pharmFail, true);
    renderPharmacies();
    renderMapCenter();
    return;
  }
  if (reqId !== mapState.reqId) return;   // 그사이 다른 종류로 바뀜
  mapState.pharmacies = Array.isArray(data.places) ? data.places : (Array.isArray(data.pharmacies) ? data.pharmacies : []);
  if (type === "pharmacy") await loadReports();
  else { mapState.reports = []; mapState.reportsEnabled = null; }
  if (reqId !== mapState.reqId) return;
  mapState.loading = false;
  setMapStatus("", false);
  renderPharmacies();
  renderMapCenter();
  showMap();
}

async function showMap() {
  const el = document.getElementById("map");
  const cfg = await getConfig();
  try {
    if (!mapState.kakaoReady) mapState.kakaoReady = loadKakao(cfg.kakaoJsKey);
    await mapState.kakaoReady;
  } catch (_) {
    mapState.kakaoReady = null;  // 다음에 다시 시도
    el.classList.add("hidden");  // 리스트 뷰 폴백
    return;
  }
  el.classList.remove("hidden");
  const kk = window.kakao.maps;
  const center = new kk.LatLng(mapState.center.lat, mapState.center.lng);
  if (!mapState.map) {
    mapState.map = new kk.Map(el, { center, level: radiusLevel() });
  } else {
    mapState.map.relayout();
    mapState.map.setCenter(center);
    mapState.map.setLevel(radiusLevel());
  }
  renderMarkers();
}

// 반경에 맞춰 지도 확대 단계를 고른다(500m→4, 1km→5, 2km→6, 3km→7)
function radiusLevel() {
  return mapState.radius <= 500 ? 4 : mapState.radius <= 1000 ? 5 : mapState.radius <= 2000 ? 6 : mapState.radius <= 3000 ? 7 : 8;
}

function renderMarkers() {
  if (!mapState.map || !window.kakao) return;
  const kk = window.kakao.maps;
  mapState.markers.forEach(m => m.setMap(null));
  mapState.markers = visiblePharmacies().map(p => {
    const s = MARKER_STYLE[p.type] || MARKER_STYLE.pharmacy;
    // 색·이모지로 매장 종류를 바로 알 수 있는 핀. 좁은 지역에서 이름표가 겹치지 않도록
    // 핀에는 이모지만 두고, 매장 이름은 title·목록에서 보여 준다.
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = p.name;
    btn.setAttribute("aria-label", p.name);
    btn.textContent = s.emoji;
    btn.style.cssText = `background:${s.bg};color:#fff;border:2px solid #fff;border-radius:50%;` +
      `width:26px;height:26px;display:flex;align-items:center;justify-content:center;` +
      `font-size:13px;line-height:1;padding:0;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:pointer;`;
    btn.onclick = (e) => { e.stopPropagation(); selectPlace(p.id); };
    const ov = new kk.CustomOverlay({
      position: new kk.LatLng(p.lat, p.lng),
      content: btn,
      xAnchor: 0.5,
      yAnchor: 1,
      clickable: true,
      zIndex: 3
    });
    ov.setMap(mapState.map);
    return ov;
  });
}

function selectPlace(id) {
  mapState.selected = id;
  renderPharmacies();
  const row = document.querySelector(`.pharm[data-pid="${CSS.escape(id)}"]`);
  if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
}

function locate() {
  const d = t();
  setMapStatus(d.locating, false);
  mapState.hotId = null;
  renderMapHot();   // v12: 내 위치로 가면 지역 칩 선택을 지운다
  const fallback = () => {
    // v28: 위치를 못 받으면 '내 위치'라고 쓰지 않고 명동 칩을 고른 것처럼 보여 준다
    //  (예전엔 'Viewing My location' + 거리 숫자가 떠서 실제 내 위치·거리로 오해할 수 있었다)
    mapState.center = { ...MYEONGDONG };
    mapState.hotId = HOT_PLACES[0].id;
    mapState.centerName = (Array.isArray(d.hotPlaces) && d.hotPlaces[0]) || "Myeongdong";
    mapState.centerKind = "hot";
    renderMapHot();
    loadPharmacies().then(() => { if (mapState.pharmacies.length) setMapStatus(d.locFallback, false); });
  };
  if (!navigator.geolocation) return fallback();
  navigator.geolocation.getCurrentPosition(
    pos => {
      mapState.center = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      mapState.centerName = d.myLocation;
      mapState.centerKind = "self";
      loadPharmacies();
    },
    fallback,
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

// 예전에는 찜 탭 안의 [쇼핑리스트 | 주변 약국] 세그먼트였다.
// 2026-12-12 개편: 내 주변 찾기는 독립 탭('내 주변')으로 분리했다. 이 이름은 기존 호출부와의 호환용.
function showSeg(seg) {
  if (seg === "map") goTab("nearby");
}

function openNearby() {
  if (!mapState.center) {
    // 처음 열면 명동을 중심으로 바로 보여 준다(빈 화면 대신 결과가 먼저 보이게)
    const d = t();
    mapState.hotId = HOT_PLACES[0].id;
    moveTo(HOT_PLACES[0], (Array.isArray(d.hotPlaces) && d.hotPlaces[0]) || "Myeongdong", "hot");
  } else if (mapState.map) mapState.map.relayout();
  else if (mapState.pharmacies.length) showMap();
}

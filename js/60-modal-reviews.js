// KBeauty Radar — 상세 모달·판매처 표·한줄 리뷰·언어 모달
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

function renderModalActions(item) {
  const d = t();
  const box = document.getElementById("modal-actions");
  const parts = [saveBtnHtml(item.id, "btn btn-ghost save-wide"), `<button class="btn btn-ghost" type="button" data-find-pharm="1">${esc(d.locate)}</button>`];
  const aff = affiliateOf(item);
  if (item.legalType === "drug") {
    parts.push(`<div class="drug-note">💊 ${esc(item.mixedLegal ? d.drugOnlyMixed : d.drugOnly)}</div>`);
  } else if (aff) {
    parts.push(`<div class="aff-box">
      <a class="btn btn-ghost" href="${esc(aff)}" target="_blank" rel="sponsored noopener noreferrer" data-aff="${esc(item.id)}">${esc(d.affBtn)}</a>
      <div class="aff-label">ⓘ ${esc(d.affLabel)}</div>
    </div>`);
  }
  box.innerHTML = parts.join("");
  box.querySelector("[data-find-pharm]").onclick = () => {
    document.getElementById("card-modal").classList.remove("open");
    showSeg("map");      // 내 주변 탭 열기 (찜목록과 분리된 독립 탭)
    locate();            // 바로 현재 위치 기준으로
    analyticsSend("nearby_store");
  };
  const a = box.querySelector("[data-aff]");
  if (a) a.onclick = () => { track("aff", a.dataset.aff); analyticsSend("outbound_click"); };
  box.querySelectorAll("[data-save]").forEach(b => b.onclick = () => toggleSave(b.dataset.save));
}

// ---- 화장품 카드: 가격 비교표 → 제휴 표기 → 오프라인 참고가/정가 → 매장 팁 → 공유 ----
// 약국 찾기·재고 제보 진입점은 두지 않는다(이슈 #2 §3-4). drug는 sanitizeBeauty에서 이미 걸러짐.
function shipTextOf(d, r) {
  return r.shipping === null ? d.shipUnknown
    : r.shipping === 0 ? d.shipFree : d.shipFee.replace("{won}", won(r.shipping));
}
/** v18: 정품 매장(✅) / 판매자 확인 필요(⚠️) — 색만이 아니라 아이콘 + 글자로 */
function trustBadgeHtml(o) {
  const d = t();
  return offerTrust(o) === "official"
    ? `<span class="trust-badge ok">✅ ${esc(o.seller === "rocket" ? d.trustRocket : o.seller === "brand" ? d.trustBrand : d.trustOfficial)}</span>`
    : `<span class="trust-badge check">⚠️ ${esc(d.trustCheck)}</span>`;
}

function offerRowHtml(item, r) {
  if (item.offers.length < 2) r = { ...r, best: false };
  const d = t();
  const ship = shipTextOf(d, r);
  const freeOver = r.shipping > 0 && r.freeOver ? ` · ${d.freeOverTxt.replace("{won}", won(r.freeOver))}` : "";
  const inc = r.total === null
    ? `<div class="offer-inc"><span class="oi-label">${esc(d.inclShip)}</span><span class="b-total pending">${esc(d.shipUnknown)}</span></div>`
    : `<div class="offer-inc"><span class="oi-label">${esc(d.inclShip)}</span><span class="oi-total">${esc(won(r.total))}</span></div>`;
  const badge = r.best ? `<span class="best-badge">${esc(r.tie ? d.sameTotal : d.bestTotal)}</span>` : "";
  const aff = affiliateOf(item, r);
  const link = aff
    ? `<a href="${esc(aff)}" target="_blank" rel="sponsored noopener noreferrer" data-aff="${esc(item.id)}">${esc(d.store[r.store])} ↗</a>`
    : `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(d.sourceLink)} ↗</a>`;
  return `<li class="offer ${r.best ? "best" : ""}">
    <div class="offer-top"><strong>${esc(d.store[r.store])}</strong>${badge}${trustBadgeHtml(r)}</div>
    <small>${esc(d.itemOnly.replace("{p}", won(r.productPrice)))} · ${esc(ship)}${esc(freeOver)}</small>
    ${inc}
    <small>${esc(d.checkedOn.replace("{date}", r.checkedAt))} · ${link}</small>
  </li>`;
}

// ---- v8 → v18: 한줄 리뷰(별점 1~5 + 한 줄) ----
// v18부터 Supabase가 설정돼 있으면 모두가 보는 리뷰다(reviews 테이블에 익명 INSERT, 조회는 review_feed 뷰).
// 서버가 없거나 전송에 실패하면 예전처럼 이 기기(localStorage kbr_reviews)에만 남는다.
const REVIEW_TEXT_MAX = 120;
const REVIEW_PER_ITEM = 40;
const REVIEWS = { stats: {}, byItem: {}, loading: {}, enabled: null, flagged: new Set(readStoredArray("kbr_rv_flagged")) };
function loadReviews() {
  try {
    const a = JSON.parse(localStorage.getItem("kbr_reviews") || "{}");
    return a && typeof a === "object" && !Array.isArray(a) ? a : {};
  } catch (_) { return {}; }
}
function saveReviews(all) {
  try { localStorage.setItem("kbr_reviews", JSON.stringify(all)); } catch (_) { /* 저장 실패는 무시 */ }
}
function itemReviews(id) {
  const all = loadReviews();
  const arr = Array.isArray(all[id]) ? all[id] : [];
  return arr.filter(r => r && Number.isInteger(r.s) && r.s >= 1 && r.s <= 5
    && typeof r.t === "string" && r.t.trim() && typeof r.at === "string").slice(0, REVIEW_PER_ITEM);
}
/** 이 기기에만 저장(서버 없이 쓰던 v8 방식). 테스트와 오프라인 폴백용 */
function addReview(id, stars, text) {
  const chk = reviewInputCheck(stars, text);
  if (!chk.ok) return false;
  rememberLocalReview(id, chk.stars, chk.body);
  return true;
}
function myReviewIds() { return readStoredArray("kbr_my_reviews"); }
/** 이 기기에만 있는 리뷰(서버에 올라간 건 id로 걸러 낸다) */
function localOnlyReviews(id) {
  const shared = new Set((REVIEWS.byItem[id] || []).map(r => r.id));
  return itemReviews(id).filter(r => !(r.id && shared.has(r.id)));
}
/** 카드·모달 머리에 쓰는 합계: 모두의 리뷰(review_stats) + 아직 이 기기에만 있는 내 리뷰 */
function myReviewStats(id) {
  const s = REVIEWS.stats[id];
  const local = itemReviews(id).filter(r => !s || !r.id);   // 서버 합계에 이미 들어간 내 리뷰(id 있음)는 빼고 센다
  const localSum = local.reduce((a, x) => a + x.s, 0);
  const count = (s ? s.count : 0) + local.length;
  if (!count) return { count: 0, avg: 0 };
  return { count, avg: ((s ? s.avg * s.count : 0) + localSum) / count };
}
function rememberLocalReview(id, stars, body, rid) {
  const all = loadReviews();
  const arr = Array.isArray(all[id]) ? all[id] : [];
  arr.unshift({ s: stars, t: body, at: new Date().toISOString(), lang: state.lang || "en", ...(rid ? { id: rid } : {}) });
  all[id] = arr.slice(0, REVIEW_PER_ITEM);
  saveReviews(all);
}
function newUuid() {
  return crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}
/** 모든 제품의 리뷰 수·평균을 한 번에(카드의 ★ 줄). 실패해도 화면은 그대로 */
async function loadReviewStats() {
  const cfg = await getConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) { REVIEWS.enabled = false; return; }
  try {
    const res = await supa(cfg, "review_stats?select=product_id,review_count,avg_stars&limit=1000");
    if (!res.ok) throw new Error(String(res.status));
    REVIEWS.stats = reviewStatsMap(await res.json());
    REVIEWS.enabled = true;
    if (typeof renderBeauty === "function" && WEEKLY.data) renderBeauty();
  } catch (_) { REVIEWS.enabled = false; }
}
async function loadItemReviews(id) {
  const cfg = await getConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !REVIEW_ID_RE.test(id)) { REVIEWS.enabled = false; return; }
  if (REVIEWS.loading[id]) return;
  REVIEWS.loading[id] = true;
  try {
    const res = await supa(cfg, `review_feed?select=id,product_id,stars,body,lang,created_at&product_id=eq.${encodeURIComponent(id)}&order=created_at.desc&limit=${REVIEW_PER_ITEM}`);
    if (!res.ok) throw new Error(String(res.status));
    REVIEWS.byItem[id] = sanitizeReviewRows(await res.json());
    REVIEWS.enabled = true;
  } catch (_) {
    REVIEWS.enabled = false;
  } finally {
    REVIEWS.loading[id] = false;
  }
  refreshReviewBox(id);
}
/** 모달이 아직 그 제품이면 리뷰 칸만 다시 그린다(스크롤·다른 칸은 그대로) */
function refreshReviewBox(id, note) {
  const box = document.getElementById("review-box");
  if (!box || box.dataset.item !== id) return;
  const item = findAnyItem(id);
  if (!item) return;
  const typed = (box.querySelector("#rv-text") || {}).value || "";
  box.outerHTML = reviewSectionHtml(item);
  const nb = document.getElementById("review-box");
  if (nb && typed && !note) nb.querySelector("#rv-text").value = typed;
  if (note && nb) nb.querySelector("#rv-note").textContent = note;
  bindReviewBox(item);
}
function findAnyItem(id) {
  const b = WEEKLY.data && WEEKLY.data.beauty.find(x => x.id === id);
  return b || ITEMS.find(x => x.id === id) || null;
}
async function postReview(item, stars, text) {
  const d = t();
  const chk = reviewInputCheck(stars, text);
  if (!chk.ok) return { ok: false, msg: chk.why === "link" ? d.reviewNoLink : d.reviewTooShort };
  const cfg = await getConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    rememberLocalReview(item.id, chk.stars, chk.body);
    return { ok: true, msg: d.reviewThanks };
  }
  const rid = newUuid();
  try {
    const res = await supa(cfg, "reviews", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ id: rid, product_id: item.id, stars: chk.stars, body: chk.body, lang: state.lang || "en", device_id: deviceId() })
    });
    if (res.status === 429) return { ok: false, msg: d.reviewLimited };
    if (!res.ok) throw new Error(String(res.status));
    localStorage.setItem("kbr_my_reviews", JSON.stringify([...myReviewIds(), rid].slice(-200)));
    rememberLocalReview(item.id, chk.stars, chk.body, rid);
    const cur = REVIEWS.stats[item.id];
    REVIEWS.stats[item.id] = cur
      ? { count: cur.count + 1, avg: (cur.avg * cur.count + chk.stars) / (cur.count + 1) }
      : { count: 1, avg: chk.stars };
    REVIEWS.byItem[item.id] = [{ id: rid, product_id: item.id, stars: chk.stars, body: chk.body, lang: state.lang || "en", created_at: new Date().toISOString() }, ...(REVIEWS.byItem[item.id] || [])];
    return { ok: true, msg: d.reviewShared };
  } catch (_) {
    rememberLocalReview(item.id, chk.stars, chk.body);
    return { ok: true, msg: d.reviewSavedLocal };
  }
}
async function flagReview(id, productId) {
  const cfg = await getConfig();
  try {
    const res = await supa(cfg, "review_flags", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ review_id: id, device_id: deviceId() })
    });
    if (!res.ok && res.status !== 409) throw new Error(String(res.status));   // 409 = 이미 신고함
    REVIEWS.flagged.add(id);
    localStorage.setItem("kbr_rv_flagged", JSON.stringify([...REVIEWS.flagged].slice(-200)));
    refreshReviewBox(productId, t().flagOk);
  } catch (_) {
    refreshReviewBox(productId, t().reviewFail);
  }
}
function reviewAgo(iso) {
  return typeof relTime === "function" ? relTime(iso) : String(iso).slice(0, 10);
}

function reviewSectionHtml(item) {
  const d = t();
  const shared = REVIEWS.byItem[item.id];
  const list = mergeReviewLists(shared || [], localOnlyReviews(item.id), myReviewIds()).slice(0, REVIEW_PER_ITEM);
  const stars = state.rvStars || 5;
  const starBtns = [1, 2, 3, 4, 5].map(n =>
    `<button class="rv-star ${n <= stars ? "on" : ""}" type="button" data-star="${n}" aria-label="${esc(d.reviewStar.replace("{n}", String(n)))}" aria-pressed="${n <= stars}">★</button>`).join("");
  const langName = code => { const l = LANGS.find(x => x.code === code); return l ? l.flag : ""; };
  const rows = list.length
    ? `<ul class="rv-list">${list.map(r => `<li>
        <span class="rv-list-star">${"★".repeat(r.stars)}<span class="rv-off">${"★".repeat(5 - r.stars)}</span></span>
        <span class="rv-list-text">${esc(r.body)}</span>
        <span class="rv-list-who">${r.mine ? esc(d.reviewMine) + " · " : ""}${r.lang ? esc(langName(r.lang)) + " " : ""}${esc(reviewAgo(r.created_at))}${r.shared ? "" : " · " + esc(d.reviewDeviceOnly)}</span>
        ${r.shared && !r.mine ? `<button class="link-btn rv-flag" type="button" data-rvflag="${esc(r.id)}" ${REVIEWS.flagged.has(r.id) ? "disabled" : ""}>⚑ ${esc(REVIEWS.flagged.has(r.id) ? d.flagOk : d.reviewFlag)}</button>` : ""}
      </li>`).join("")}</ul>`
    : `<div class="rv-empty">${esc(shared === undefined && REVIEWS.enabled !== false ? d.reviewLoading : d.reviewEmpty)}</div>`;
  const sum = myReviewStats(item.id);
  const head = sum.count ? `<span class="rv-avg">★ ${sum.avg.toFixed(1)}</span> <span class="rv-count">${esc(d.reviewCount.replace("{n}", String(sum.count)))}</span>` : "";
  return `<div class="review-box" id="review-box" data-item="${esc(item.id)}">
    <div class="rv-head"><strong>${esc(d.reviewTitle)}</strong>${head}</div>
    ${rows}
    <div class="rv-input">
      <div class="rv-stars" id="rv-stars" data-stars="${stars}">${starBtns}</div>
      <textarea id="rv-text" maxlength="${REVIEW_TEXT_MAX}" rows="2" placeholder="${esc(d.reviewPh)}"></textarea>
      <button class="btn btn-ghost" type="button" id="rv-submit">${esc(d.reviewSubmit)}</button>
    </div>
    <div class="rv-note" id="rv-note">${esc(REVIEWS.enabled === false ? d.reviewLocal : d.reviewPublic)}</div>
  </div>`;
}

function bindReviewBox(item) {
  const box = document.getElementById("review-box");
  if (!box) return;
  if (REVIEWS.byItem[item.id] === undefined && REVIEWS.enabled !== false && !REVIEWS.loading[item.id]) loadItemReviews(item.id);
  box.querySelectorAll("[data-star]").forEach(b => b.onclick = () => {
    state.rvStars = Number(b.dataset.star);
    box.querySelectorAll("[data-star]").forEach(x => {
      const on = Number(x.dataset.star) <= state.rvStars;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
    });
  });
  box.querySelectorAll("[data-rvflag]").forEach(b => b.onclick = () => { b.disabled = true; flagReview(b.dataset.rvflag, item.id); });
  const btn = box.querySelector("#rv-submit");
  btn.onclick = async () => {
    if (btn.disabled) return;
    const ta = box.querySelector("#rv-text");
    btn.disabled = true;
    const r = await postReview(item, state.rvStars || 5, ta.value);
    btn.disabled = false;
    if (!r.ok) { box.querySelector("#rv-note").textContent = r.msg; return; }
    track("review", item.id);
    refreshReviewBox(item.id, r.msg);
    renderBeauty();
  };
}

// 판매처 공개 평점 한 줄 (카드·모달 공통) — 확인한 값만 보여 준다
function ratingLineHtml(item) {
  if (!item || !item.rating) return "";
  const d = t();
  const lang = state.lang || "en";
  return `<div class="rating-line">
    <span class="rl-score">${esc(d.ratingLine.replace("{score}", item.rating.score.toFixed(1)))}</span>
    <span class="rl-rev">${esc(d.ratingReviews.replace("{n}", fmtReviews(item.rating.reviews, lang)))}</span>
    <span class="rl-src">${esc(ratingSrcText(d, item.rating.src, WEEKLY.data ? WEEKLY.data.updatedAt : ""))}</span>
  </div>`;
}

// 한국어 모달 맨 위 요약: 제품명 아래에 ★평점/리뷰 · 핵심 설명 · (약국템은) 가격·성분·복약/사용 팁
function renderKoHead(item, beauty, ko) {
  const el = document.getElementById("modal-ko-head");
  if (!el) return;
  el.classList.toggle("hidden", !ko);
  if (!ko) { el.innerHTML = ""; return; }
  const parts = [];
  if (beauty) {
    if (item.rating) parts.push(ratingLineHtml(item));
    parts.push(`<p class="ko-desc">${esc(item.desc.ko || item.desc.en)}</p>`);
    if (item.note) parts.push(`<p class="ko-tip">💡 ${esc(item.note.ko || item.note.en)}</p>`);
  } else {
    if (item.price) parts.push(`<div class="ko-price"><small>약국 판매가</small>${esc(item.price)}</div>`);
    parts.push(`<div class="ing-row">${(item.ing || []).map(x => `<span class="ing-pill">${esc(x)}</span>`).join("")}</div>`);
    parts.push(`<p class="ko-tip">💡 ${esc(item.note.ko || item.note.en)}</p>`);
  }
  el.innerHTML = parts.join("");
}

function renderBeautyActions(item) {
  const d = t();
  const lang = state.lang || "en";
  const ko = isKo(lang);
  const box = document.getElementById("modal-actions");
  const cmp = compareOffers(item.offers);
  const aff = affiliateOf(item);
  const ys = yesstyleUrlOf(item);
  const parts = [];
  const info = beautyInfoHtml(item);
  const rating = item.rating ? ratingLineHtml(item) : "";
  const price = [];
  if (!item.offers.length) {
    if (!item.fixedPrice) price.push(`<div class="price-box"><span class="b-total pending">${esc(OWN_TAB_CHANNELS.includes(item.channel) ? d.offerChecking : d.offerNone)}</span></div>`);
    if (aff) price.push(affBoxHtml(item, aff, d));   // 판매처 가격이 아직 없어도 쿠팡 제휴 버튼은 그대로
    if (ys) price.push(yesstyleBoxHtml(item, ys, d));   // v36: YesStyle(Awin) 전용 박스 — 화장품만
  } else {
    const open = state.compareOpen === null ? false : state.compareOpen; // 기본은 접힘 — 바로 아래에 한 줄 비교가 보인다
    const dates = [...new Set(cmp.rows.map(r => r.checkedAt))].sort();
    const best = cmp.rows.find(r => r.best);
    const head = cmp.min !== null && best
      ? `<div class="price-hero">
          <span class="ph-label">${esc(cmp.rows.length >= 2 ? d.lowestInc : d.inclShip)} · ${esc(d.store[best.store])}</span>
          <span class="ph-total">${esc(won(cmp.min))}</span>
          <span class="ph-sub">${esc(d.itemOnly.replace("{p}", won(best.productPrice)))} + ${esc(shipTextOf(d, best))}</span>
        </div>`
      : `<div class="price-box"><span class="b-total pending">${esc(d.offerChecking)}</span></div>`;
    // v12: 외국어 화면은 매장에서 내는 올리브영 판매가를 먼저(관광객은 매장에서 산다)
    if (!ko && storePriceOf(item) !== null) {
      price.push(`<div class="price-hero store">
          <span class="ph-label">${esc(d.storePriceLabel)}</span>
          <span class="ph-total">${esc(won(storePriceOf(item)))}</span>
          <span class="ph-sub">${esc(d.storePriceNote)}</span>
        </div>`);
    }
    price.push(head);
    // 접혀 있어도 판매처별 총액은 한 줄로 보여 준다(한눈에 비교)
    const offerLine = offerLineHtml(cmp);
    if (offerLine) price.push(`<div class="price-line">${offerLine}</div>`);
    // v17: '가격 비교 보기'를 펼쳤는지와 상관없이 최저가 판매처로 바로 가는 구매 버튼을 먼저 보여 준다
    if (aff) price.push(affBoxHtml(item, aff, d));
    else {
      const buy = buyButtonHtml(item, { buyAt: d.buyAt, store: d.store, channel: d.channel });
      if (buy) price.push(buy);

    }
    if (ys) price.push(yesstyleBoxHtml(item, ys, d));   // v36: YesStyle(Awin) 전용 박스 — 화장품만
    // v18: 판매자를 확인하지 못한 오픈마켓 행이 있으면 정품 안내를 구매 버튼 바로 아래에 한 번
    if (cmp.rows.some(r => offerTrust(r) === "check")) price.push(`<div class="trust-note">⚠️ ${esc(d.trustTip)}</div>`);
    price.push(`<button class="btn btn-ghost" type="button" id="btn-compare" aria-expanded="${open}">${esc(open ? d.compareClose : d.compareOpen)}</button>`);
    if (open) {
      price.push(`<ol class="offers">${cmp.rows.map(r => offerRowHtml(item, r)).join("")}</ol>`);
      if (cmp.rows.length >= 2 && cmp.min !== null) price.push(`<div class="b-sub">ⓘ ${esc(d.bestHint)}</div>`);
      price.push(`<div class="b-sub">${esc(d.priceNote.replace("{date}", dates[dates.length - 1]))}</div>`);
    }
    if (item.offers.some(o => affiliateOf(item, o))) price.push(`<div class="aff-label">ⓘ ${esc(d.affLabel)}</div>`);
  }
  if (item.fixedPrice) price.push(`<div class="price-box"><span class="b-total">${esc(d.fixedPrice.replace("{won}", won(item.fixedPrice)))}</span></div>`);
  else if (item.price) price.push(`<div class="b-sub">${esc(d.offlineRef)}: ${esc(item.price)}</div>`);
  // 순서: 외국어는 (이미 상단에 소통 카드가 있으므로) 좋은 점/주의 → 평점 → 가격,
  //       한국어는 소통 카드가 없으니 가격 비교 → 좋은 점/주의(평점은 모달 맨 위 요약에 있다).
  if (ko) {
    price.forEach(x => parts.push(x));
    if (info) parts.push(info);
  } else {
    if (info) parts.push(info);
    if (rating) parts.push(rating);
    price.forEach(x => parts.push(x));
  }
  if (item.tip) parts.push(`<div class="tip-box"><strong>💡 ${esc(d.tipLabel)}</strong><div>${esc(item.tip[lang] || item.tip.en)}</div></div>`);
  // v7: 품절 대체템 + 택스프리 안내(외국인 언어 · 올리브영 상품)
  const dupe = WEEKLY.data ? dupeOf(item, WEEKLY.data.beauty) : null;
  if (dupe) parts.push(`<div class="dupe-box">
    <span class="dupe-label">${esc(d.dupeLabel)}</span>
    <button class="btn btn-ghost" type="button" data-dupe="${esc(dupe.id)}">🔁 ${esc(dupe.title[lang] || dupe.title.en)}</button>
  </div>`);
  // 백화점도 택스리펀 매장이다(v14)
  if ((item.channel === "oliveyoung" || item.channel === "department") && lang !== "ko") parts.push(`<div class="tax-line"><span class="tax-badge">${esc(d.taxBadge)}</span><span>${esc(d.taxModal)}</span></div>`);
  parts.push(reviewSectionHtml(item));
  parts.push(`<button class="btn btn-ghost" type="button" data-ing-detail="${esc(item.id)}">🧪 ${esc(d.ingDetail)}</button>`);
  // v20: 목록 카드에서 뺀 ⚖️ 비교함 담기도 팝업에서(찜·공유와 함께)
  const inCmp = state.cmp.includes(item.id);
  parts.push(`<div class="modal-row-btns"><button class="btn btn-ghost ${inCmp ? "on" : ""}" type="button" data-cmp="${esc(item.id)}" aria-pressed="${inCmp}">⚖️ ${esc(d.cmpBtn)}</button><button class="btn btn-ghost" type="button" data-share="${esc(item.id)}">↗ ${esc(d.share)}</button></div>`);
  parts.unshift(saveBtnHtml(item.id, "btn btn-ghost save-wide"));   // v12: 화장품도 모달에서 바로 찜
  // v20: 목록 카드에서 뺀 #태그·효과·내 피부 표시는 팝업 맨 위 한 줄로
  const tagRow = beautyTagsHtml(item);
  if (tagRow) parts.unshift(tagRow);
  box.innerHTML = parts.join("");
  const cb = box.querySelector("#btn-compare");
  if (cb) cb.onclick = () => {
    const cur = state.compareOpen === null ? false : state.compareOpen;
    state.compareOpen = !cur;
    renderBeautyActions(item);
  };
  box.querySelectorAll("[data-aff]").forEach(a => a.onclick = () => { track("aff", a.dataset.aff); analyticsSend("outbound_click"); });
  // v17: 구매 버튼 클릭도 기기 로컬에만 센다(판매처별) — 접힌 상태에서도 눌린다
  box.querySelectorAll("[data-buy]").forEach(a => a.onclick = () => { track("buy", a.dataset.store); analyticsSend("outbound_click"); });
  box.querySelectorAll("[data-dupe]").forEach(b => b.onclick = () => openCardModal(b.dataset.dupe));
  box.querySelectorAll("[data-save]").forEach(b => b.onclick = () => toggleSave(b.dataset.save));
  box.querySelector("[data-share]").onclick = () => shareItem(item.id);
  box.querySelectorAll("[data-cmp]").forEach(b => b.onclick = () => toggleCompare(b.dataset.cmp));
  bindReviewBox(item);
  const idb = box.querySelector("[data-ing-detail]");
  if (idb) idb.onclick = () => openIngredientDetail(item);
}

// v17: 쿠팡 파트너스 상품 — 녹색 '쿠팡에서 보기' 버튼과 공정위 문구는 그대로 두고,
//      최저가 판매처(네이버·올영 등) 구매 버튼을 보조 버튼으로 함께 둔다. 같은 링크를 두 번 두지 않는다.
function affBoxHtml(item, aff, d) {
  const ghost = buyButtonHtml(item, { buyAt: d.buyAt, store: d.store, channel: d.channel }, { ghost: true, skipStores: ["coupang"] });
  return `<div class="aff-box">
    <a class="btn btn-primary" href="${esc(aff)}" target="_blank" rel="sponsored noopener noreferrer" data-aff="${esc(item.id)}">${esc(d.coupangBtn)}</a>
    ${ghost}
    <div class="aff-label">ⓘ ${esc(d.coupangDisc)}</div>
  </div>`;
}

// v36: YesStyle(Awin 63156) 제휴 버튼 — 쿠팡 파트너스 박스(affBoxHtml)와 섞지 않고 별도 박스로 그린다.
// 링크는 yesstyleUrlOf() 가드(https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=...)만 통과.
// 클릭 계측: 기존 [data-aff] 핸들러가 받아 track("aff", "yesstyle:<id>") 로 로컬 구분 + outbound_click 전송.
function yesstyleBoxHtml(item, ys, d) {
  const note = item.yesstyleNote ? (item.yesstyleNote[state.lang] || item.yesstyleNote.en) : "";
  return `<div class="aff-box yesstyle-box">
    <a class="btn btn-primary" href="${esc(ys)}" target="_blank" rel="sponsored noopener noreferrer" data-aff="yesstyle:${esc(item.id)}" data-yesstyle="1">${esc(d.yesstyleBtn)}</a>
    <div class="aff-label">ⓘ ${esc(d.yesstyleDisc)}</div>
    ${note ? `<div class="b-sub">🌐 ${esc(note)}</div>` : ""}
  </div>`;
}

// ---- 최소 지표: 개인정보 없이 기기 로컬 집계만 (외부 전송 없음) ----
// 이벤트: lang(언어 선택), card(카드 열람), scan(ok/fail), aff(제휴 링크 클릭), buy(판매처 구매 버튼 클릭)
function track(ev, key) {
  try {
    const m = JSON.parse(localStorage.getItem("kbr_metrics") || "{}");
    m[ev] = m[ev] || {};
    m[ev][key] = (m[ev][key] || 0) + 1;
    localStorage.setItem("kbr_metrics", JSON.stringify(m));
  } catch (_) { /* 저장 실패는 무시 */ }
}

function renderModalToggles() {
  const opts = t().toggles;
  const wrap = document.getElementById("modal-toggles");
  wrap.innerHTML = opts.map(o =>
    `<button class="toggle-opt ${state.toggles.has(o.id) ? "on" : ""}" data-tid="${o.id}" type="button">${o.label}</button>`
  ).join("");
  const extras = opts.filter(o => state.toggles.has(o.id)).map(o => o.kr);
  document.getElementById("modal-kr-extra").innerHTML = extras.join("<br>");
  wrap.querySelectorAll(".toggle-opt").forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.tid;
      if (state.toggles.has(id)) state.toggles.delete(id);
      else state.toggles.add(id);
      renderModalToggles();
    };
  });
}

function openLangModal() {
  const grid = document.getElementById("lang-grid");
  grid.innerHTML = LANGS.map(l => `
    <button class="lang-card ${(state.lang || "en") === l.code ? "selected" : ""}" data-lcode="${l.code}" type="button">
      <span class="lang-native">${l.flag} ${l.native}</span>
      <span class="lang-en">${l.name}</span>
    </button>
  `).join("");
  grid.querySelectorAll(".lang-card").forEach(btn => {
    btn.onclick = () => {
      state.lang = btn.dataset.lcode;
      localStorage.setItem("kbr_lang", state.lang);
      track("lang", state.lang);
      document.getElementById("lang-modal").classList.remove("open");
      applyTranslations();
    };
  });
  document.getElementById("lang-modal").classList.add("open");
}

function renderQuickIngChips() {
  const samples = ["PDRN", "판테놀", "히드로퀴논", "스테로이드", "헤파린", "마데카소사이드"];
  const el = document.getElementById("quick-ing-chips");
  el.innerHTML = samples.map(s => `<button class="chip" type="button" data-sample="${s}">+ ${s}</button>`).join("");
  el.querySelectorAll("[data-sample]").forEach(b => {
    b.onclick = () => {
      const box = document.getElementById("ing-input");
      box.value = box.value ? `${box.value}, ${b.dataset.sample}` : b.dataset.sample;
      analyzeIngredients();
    };
  });
}

// ---- v26: 화장품 상세 맨 위 요약 줄 ----
// 확인된 값만 보여 준다: 올리브영 매장가 → 정가(다이소·백화점) → 배송비 포함 최저 총액 순. 없으면 '가격 미확인'.
// 확인일은 그 값을 가져온 판매처 행의 checkedAt. 약국 품목(kind !== beauty)에는 그리지 않는다.
function quickPriceOf(item) {
  const sp = storePriceOf(item);
  if (sp !== null) {
    const o = item.offers.find(x => x.store === "oliveyoung" && x.productPrice === sp);
    return { won: sp, date: o ? o.checkedAt : null, store: "oliveyoung" };
  }
  if (item.fixedPrice) return { won: item.fixedPrice, date: null, fixed: true };
  const cmp = compareOffers(item.offers);
  const best = cmp.rows.find(r => r.best);
  if (cmp.min !== null && best) return { won: cmp.min, date: best.checkedAt, store: best.store, total: true };
  return null;
}
function renderBeautyQuick(item, beauty) {
  const el = document.getElementById("modal-quick");
  if (!el) return;
  el.classList.toggle("hidden", !beauty);
  if (!beauty) { el.innerHTML = ""; return; }
  const d = t();
  const q = quickPriceOf(item);
  const label = !q ? "" : q.fixed ? d.fixedPrice.replace("{won}", won(q.won))
    : q.total ? `${item.offers.length >= 2 ? d.lowestInc : d.inclShip} · ${d.store[q.store]}` : d.storePriceLabel;
  const price = !q
    ? `<div class="mq-price pending">${esc(d.qPriceNone)}</div>`
    : `<div class="mq-price"><strong>${esc(q.fixed ? label : won(q.won))}</strong>${q.fixed ? "" : `<small>${esc(label)}</small>`}${q.date ? `<small class="mq-date">${esc(d.checkedOn.replace("{date}", q.date))}</small>` : ""}</div>`;
  const place = PLACE_TYPES.includes(item.channel) ? item.channel : null;
  const btns = [];
  if (place) btns.push(`<button class="btn btn-ghost" type="button" data-q-near="${esc(place)}">${esc(d.qNear.replace("{store}", d.channel[place] || ""))}</button>`);
  if (item.offers.length) btns.push(`<button class="btn btn-ghost" type="button" data-q-online="1">${esc(d.qOnline)}</button>`);
  el.innerHTML = price + (btns.length ? `<div class="mq-btns">${btns.join("")}</div>` : "");
  const nb = el.querySelector("[data-q-near]");
  if (nb) nb.onclick = () => {
    document.getElementById("card-modal").classList.remove("open");
    showSeg("map");
    setPlaceType(nb.dataset.qNear);
    locate();
    track("near", item.id);
    analyticsSend("nearby_store");
  };
  const ob = el.querySelector("[data-q-online]");
  if (ob) ob.onclick = () => {
    state.compareOpen = true;
    renderBeautyActions(item);
    const x = document.getElementById("btn-compare");
    if (x) x.scrollIntoView({ block: "start", behavior: "smooth" });
    track("compare", item.id);
  };
}

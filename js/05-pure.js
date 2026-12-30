// KBeauty Radar — 순수 함수(테스트 대상): 제휴 가드·한국어 모드·가격/필터·이벤트·셰이드·검증
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.
// 10-core.js의 state 초기값이 defaultGuideTab()을 바로 부르므로 이 파일은 10-core.js보다 먼저 로드해야 한다.

// ---- 제휴 링크 가드 (약사법: 의약품 통신판매·알선 금지) ----
// 렌더는 반드시 이 헬퍼를 거친다. legalType이 "drug"이면 데이터에 URL이 있어도 null.
// affiliateUrl은 문자열 하나 또는 국가별 객체 { default, US, JP, ... }.
function userCountry() {
  for (const l of navigator.languages || [navigator.language || ""]) {
    const m = /^[a-z]{2,3}-([A-Z]{2})\b/i.exec(l || "");
    if (m) return m[1].toUpperCase();
  }
  return "";
}
// ---- v9: 한국어 모드 · 연령대 필터 (순수 함수: test/ko-mode.test.js가 이 구간을 잘라 실행) ----
// 한국어일 때는 소통 카드 없이, 올영 탭을 먼저, 필터는 압축해서 보여 준다.
const AGE_BANDS = ["10s", "20s", "30s", "40s"];
// v20: 남자·선물 픽(picks)이 필터 칩에서 채널 탭으로 올라왔다(맨 끝)
const GUIDE_TAB_IDS = ["pharm", "oliveyoung", "daiso", "department", "shade", "picks"];
function isKo(lang) { return lang === "ko"; }
/** 소통 카드(직원·약사님께 보여주세요)는 한국어가 아닐 때만 필요하다 */
function showsStaffCard(lang) { return !isKo(lang); }
/** 모달에서 무엇을 보여 줄지: 소통 카드는 외국어만, 한국어는 요약(koHead)만 */
function modalChrome(lang) {
  const ko = isKo(lang);
  return { staffCard: !ko, toggleChips: !ko, usageNote: !ko, koHead: ko };
}
/** 첫 방문 기본 가이드 탭: 저장값이 있으면 그대로, 없으면 한국어=올영 / 그 외=약국 */
function defaultGuideTab(lang, saved) {
  // 주의: state 초기화 중에 호출된다 — 이 함수 안에서는 위쪽 const(AGE_BANDS 등)를 쓰지 않는다(TDZ).
  const tabs = ["pharm", "oliveyoung", "daiso", "department", "shade", "picks"];
  const v = saved === "beauty" ? "oliveyoung" : saved;   // v8 이전 저장값 호환
  if (tabs.indexOf(v) >= 0) return v;
  return lang === "ko" ? "oliveyoung" : "pharm";
}
/** 탭 노출 순서: 한국어는 가장 많이 쓰는 올영·다이소를 앞으로 */
function guideTabOrder(lang) {
  return isKo(lang) ? ["oliveyoung", "daiso", "department", "pharm", "shade", "picks"] : GUIDE_TAB_IDS.slice();
}
/** v20: 홈 [필터] 버튼 뱃지 — 지금 탭에서 기본값이 아닌 필터 개수(검색어는 세지 않는다).
 *  약국 탭은 증상 카테고리 1개, 화장품 탭(올영·다이소·백화점)은 카테고리·피부·연령·효과·가격·최저가 비교·정렬. 셰이드·픽 탭은 0 */
function activeFilterCount(s, tab) {
  if (!s) return 0;
  if (tab === "pharm") return s.cat && s.cat !== "all" ? 1 : 0;
  if (!["oliveyoung", "daiso", "department"].includes(tab)) return 0;
  let n = 0;
  for (const k of ["bcat", "skin", "age", "effect", "pband"]) if (s[k] && s[k] !== "all") n++;
  if (s.priceOnly) n++;
  if (s.sort && s.sort !== "popular") n++;
  return n;
}
/** 연령대 칩(전체 + 4구간) — 데이터에 ages가 없으면 전체에만 나온다 */
function ageBands() { return ["all"].concat(AGE_BANDS); }

// offer를 넘기면 판매처별 제휴 링크(offers[].affiliateUrl)를 같은 규칙으로 처리한다(이슈 #2 §4-2).
function affiliateOf(item, offer) {
  if (!item || item.legalType === "drug" || !item.legalType) return null;
  const a = offer ? offer.affiliateUrl : item.affiliateUrl;
  if (!a) return null;
  const url = typeof a === "string" ? a : (a[userCountry()] || a.default || null);
  return typeof url === "string" && /^https:\/\//.test(url) ? url : null;
}

// v16: 상품 단위 제휴 링크(쿠팡 파트너스 등) 값 검증 — https 문자열 하나 또는 국가별 객체만 통과
function sanitizeAffiliate(a) {
  if (typeof a === "string") return /^https:\/\//.test(a) ? a : null;
  if (a && typeof a === "object" && !Array.isArray(a)) {
    const out = {};
    for (const k of Object.keys(a)) if (typeof a[k] === "string" && /^https:\/\//.test(a[k])) out[k] = a[k];
    return Object.keys(out).length ? out : null;
  }
  return null;
}

// v36: YesStyle(Awin 63156 · 퍼블리셔 3194415) 전용 제휴 링크 가드.
// 상품 단위 yesstyleUrl은 화장품(legalType === "cosmetic")만 통과 — 일반의약품(drug)·준의약품·legalType 없음은 데이터가 있어도 null.
// 형식: https://www.awin1.com/cread.php?awinmid=63156&awinaffid=3194415&ued=<YesStyle 상품 URL 인코딩>
const YESSTYLE_AWIN_RE = /^https:\/\/www\.awin1\.com\/cread\.php\?awinmid=63156&awinaffid=3194415&ued=([^&#]+)$/;
function sanitizeYesstyleUrl(u) {
  if (typeof u !== "string") return null;
  const m = YESSTYLE_AWIN_RE.exec(u);
  if (!m) return null;
  let dest = "";
  try { dest = decodeURIComponent(m[1]); } catch (_) { return null; }
  // 도착지는 공개 yesstyle.com 상품 페이지만 허용(다른 호스트·http·javascript: 등 차단)
  return /^https:\/\/www\.yesstyle\.com\/[A-Za-z0-9._~\/-]+\/info\.html\/pid\.\d+$/.test(dest) ? u : null;
}
function yesstyleUrlOf(item) {
  if (!item || item.legalType !== "cosmetic") return null;
  return sanitizeYesstyleUrl(item.yesstyleUrl);
}

// ---- 주간 핫템 데이터 (data/weekly-hot.json) 검증·가격 계산: 순수 함수 (test/weekly-hot.test.js에서 그대로 실행) ----
const BEAUTY_LEGAL = ["cosmetic", "quasi-drug"];               // 화장품 탭에 drug 금지
const BEAUTY_CHANNELS = ["pharmacy", "oliveyoung", "daiso", "department"];
// v14: 자기 탭이 따로 있는 채널(다이소·백화점). 올영 탭에는 섞지 않는다(올영 탭 = 올리브영 + 약국 화장품)
const OWN_TAB_CHANNELS = ["daiso", "department"];
/** 가이드 탭 → 화장품 목록 채널. 다이소·백화점 탭은 그 채널, 나머지는 올영 */
function beautyChannelOf(guideTab) { return OWN_TAB_CHANNELS.includes(guideTab) ? guideTab : "oliveyoung"; }
const BEAUTY_CATS = ["skincare", "suncare", "cushion", "powder", "lip", "cleansing", "mask", "eye", "haircare"];
// v8: 효과(피부 고민) 칩 — 화해식 필터. 정렬은 인기순(배열 순서) · 평점순 · 최저가순
const EFFECTS = ["moisture", "soothing", "brightening", "pore", "firming"];
const BEAUTY_SORTS = ["popular", "rating", "price"];
const OFFER_STORES = ["oliveyoung", "coupang", "naver"];
const PRICE_BANDS = { all: [0, Infinity], b5k: [0, 5000], b10k: [5001, 9999], b10s: [10000, 19999], b20s: [20000, 29999], b30: [30000, Infinity] };
const WEEKLY_LANGS = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"];
const TOP_N = 10;

function isDate(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function isInt(n, min) { return Number.isInteger(n) && n >= min; }
function isLangMap(o) { return !!o && typeof o === "object" && WEEKLY_LANGS.every(l => typeof o[l] === "string" && o[l].trim() !== ""); }
function won(n) { return "₩" + Number(n).toLocaleString("en-US"); }

/** 제보 가격 입력 → { ok, value }. 빈칸이면 value null(키 생략). 쉼표·공백·원/₩ 허용, 정수 1~1,000,000만 통과. */
function parsePrice(raw) {
  const s = String(raw ?? "").replace(/[\s,₩원]/g, "");
  if (s === "") return { ok: true, value: null };
  if (!/^\d+$/.test(s)) return { ok: false, value: null };
  const n = Number(s);
  return n >= 1 && n <= 1000000 ? { ok: true, value: n } : { ok: false, value: null };
}

function sanitizeOffer(o) {
  if (!o || typeof o !== "object" || !OFFER_STORES.includes(o.store)) return null;
  if (!isInt(o.productPrice, 1)) return null;
  if (!(o.shipping === null || isInt(o.shipping, 0))) return null;
  if (!(o.freeOver === null || o.freeOver === undefined || isInt(o.freeOver, 0))) return null;
  if (typeof o.url !== "string" || !/^https:\/\//.test(o.url)) return null; // 가격을 확인한 페이지 필수
  if (!isDate(o.checkedAt)) return null;
  return {
    store: o.store, productPrice: o.productPrice, shipping: o.shipping,
    freeOver: o.shipping === 0 ? null : (o.freeOver ?? null),
    url: o.url, affiliateUrl: o.affiliateUrl || null, checkedAt: o.checkedAt,
    ...(OFFER_SELLERS.includes(o.seller) ? { seller: o.seller } : {})
  };
}

// ---- v18: 정품 판매처 표시(짝퉁·병행수입 걱정) ----
// seller(선택): "brand" = 네이버 브랜드스토어·공식몰 / "rocket" = 쿠팡 로켓배송(쿠팡 직매입) / "open" = 오픈마켓 일반 판매자
// 올리브영은 국내 정식 유통 매장이라 항상 정품 매장으로 본다. 네이버·쿠팡은 판매자를 확인한 경우에만 정품 표시.
const OFFER_SELLERS = ["brand", "rocket", "open"];
function offerTrust(o) {
  if (!o || typeof o !== "object") return "check";
  if (o.store === "oliveyoung" || o.store === "daiso") return "official";
  return o.seller === "brand" || o.seller === "rocket" ? "official" : "check";
}

// 판매처 미확인 가격은 목록·구매 추천에도 쓰지 않는다. 구성 증빙과 신선도 기준 확정 전에는 최근 확인한 한 곳만 원본 순서로 표시한다.
function displayOffers(raw) {
  const offers = (Array.isArray(raw) ? raw : []).map(sanitizeOffer)
    .filter(o => o && offerTrust(o) === "official");
  if (offers.length < 2) return offers;
  const latest = offers.map(o => o.checkedAt).sort().pop();
  const current = offers.filter(o => o.checkedAt === latest && o.shipping !== null);
  return current.slice(0, 1);
}

function sanitizeBeauty(b, tagDict) {
  if (!b || typeof b !== "object" || typeof b.id !== "string" || !/^cos_[a-z0-9-]+$/.test(b.id)) return null;
  if (!BEAUTY_LEGAL.includes(b.legalType)) return null;
  if (!BEAUTY_CATS.includes(b.category)) return null;
  if (!["title", "desc", "note"].every(k => isLangMap(b[k]))) return null;
  if (typeof b.krName !== "string" || typeof b.krSpeech !== "string" || !Array.isArray(b.ing)) return null;
  return {
    id: b.id, kind: "beauty", brand: String(b.brand || ""), legalType: b.legalType,
    channel: BEAUTY_CHANNELS.includes(b.channel) ? b.channel : "oliveyoung",
    category: b.category, krName: b.krName, krSpeech: b.krSpeech,
    price: typeof b.price === "string" && b.price ? b.price : null,
    fixedPrice: isInt(b.fixedPrice, 1) ? b.fixedPrice : null,
    // v8: 평점·리뷰 수(판매처 공개값만) · 효과 태그. 둘 다 없으면 null/[]로 두고 화면에서 숨긴다.
    // v34 ③: 출처(src)가 확인된 판매처·플랫폼이 아니거나 리뷰 수 근거가 없으면 평점을 버린다(예전엔 모르는 src를 올리브영으로 간주했다)
    rating: (b.rating && typeof b.rating === "object" && Number.isFinite(b.rating.score)
      && b.rating.score > 0 && b.rating.score <= 5
      && RATING_SRCS.includes(b.rating.src) && isInt(b.rating.reviews, 1))
      ? { score: Math.round(b.rating.score * 10) / 10, reviews: b.rating.reviews, src: b.rating.src }
      : null,
    effects: (Array.isArray(b.effects) ? b.effects : []).filter(k => EFFECTS.includes(k)).slice(0, 3),
    skinTypes: (Array.isArray(b.skinTypes) ? b.skinTypes : []).filter(k => SKIN_TYPES.includes(k)).slice(0, 3),
    // v9: 타깃 연령대(1~3개). 없으면 빈 배열 → 연령대 필터에서 빠진다.
    ages: (Array.isArray(b.ages) ? b.ages : []).filter(k => AGE_BANDS.includes(k)).slice(0, 3),
    keyIngredients: (Array.isArray(b.keyIngredients) ? b.keyIngredients : []).filter(x => typeof x === "string" && x.trim()).slice(0, 3),
    pros: isLangMap(b.pros) ? b.pros : null,
    cons: isLangMap(b.cons) ? b.cons : null,
    ing: b.ing.filter(x => typeof x === "string").slice(0, 3),
    tags: (Array.isArray(b.tags) ? b.tags : []).filter(k => tagDict && isLangMap(tagDict[k])).slice(0, 3),
    // 동일 버전·용량·구성의 판매처 상세 2곳과 배송비 확인 전까지 온라인 가격을 비교·매장가에서 제외.
    offers: b.id === "cos_anua-heartleaf-77-toner" ? [] : displayOffers(b.offers),
    // v16: 쿠팡 파트너스 등 상품 단위 제휴 링크. 실제 판매가를 확인하지 못한 상품은 링크만 두고 가격은 넣지 않는다.
    affiliateUrl: sanitizeAffiliate(b.affiliateUrl),
    // v36: YesStyle(Awin) 전용 제휴 링크·7개 국어 옵션 안내 — 화장품(cosmetic)만. 쿠팡 파트너스 affiliateUrl과 섞지 않는다.
    yesstyleUrl: b.legalType === "cosmetic" ? sanitizeYesstyleUrl(b.yesstyleUrl) : null,
    yesstyleNote: b.legalType === "cosmetic" && isLangMap(b.yesstyleNote) ? b.yesstyleNote : null,
    title: b.title, desc: b.desc, note: b.note,
    tip: isLangMap(b.tip) ? b.tip : null,
    // v13: 상자 바코드(EAN-13/8, UPC). 체크숫자가 맞는 것만, 최대 5개. 없으면 [] → 스캔해도 ‘아직 연결 안 됨’
    barcodes: (Array.isArray(b.barcodes) ? b.barcodes : []).map(barcodeKey).filter(c => c && gtinCheckOk(c)).slice(0, 5),
    // v19: 제품 사진(판매처 상품 페이지의 대표 이미지 주소). 허용한 이미지 서버만, 아니면 null → 카테고리 아이콘
    image: sanitizeImageUrl(b.image)
  };
}

/** 주간 파일 전체 검증. updatedAt이 틀리면 null(파일 전체 무시). order가 ITEMS와 다르면 order만 null(ITEMS 순서 폴백). */
function sanitizeWeekly(raw, itemIds) {
  if (!raw || typeof raw !== "object" || !isDate(raw.updatedAt)) return null;
  const order = raw.pharm && Array.isArray(raw.pharm.order) ? raw.pharm.order : null;
  const orderOk = !!order && order.length === itemIds.length && new Set(order).size === order.length && order.every(id => itemIds.includes(id));
  const tagDict = raw.tagDict && typeof raw.tagDict === "object" ? raw.tagDict : {};
  const seen = new Set();
  const beauty = (Array.isArray(raw.beauty) ? raw.beauty : [])
    .map(b => sanitizeBeauty(b, tagDict))
    .filter(b => b && !seen.has(b.id) && seen.add(b.id));
  return { updatedAt: raw.updatedAt, order: orderOk ? order.slice() : null, tagDict, beauty };
}

/** 총액 = 상품가 + 배송비. 확인된 총액 오름차순, 배송비 미확인(null)은 맨 뒤·최저 후보 제외. 동률은 모두 best. */
function compareOffers(offers) {
  const rows = (offers || []).map(o => ({ ...o, total: o.shipping === null ? null : o.productPrice + o.shipping, best: false }));
  const known = rows.filter(r => r.total !== null).sort((a, b) => a.total - b.total);
  const unknown = rows.filter(r => r.total === null);
  const min = known.length ? known[0].total : null;
  known.forEach(r => { r.best = r.total === min; });
  return { rows: known.concat(unknown), min, tie: known.filter(r => r.best).length > 1 };
}

// ---- v17: 모달 '판매처 구매' 버튼 — '가격 비교 보기'를 펼치지 않아도 최저가 판매처로 바로 간다 ----
/**
 * 구매 버튼이 갈 판매처: url이 https인 판매처 중 배송비 포함 최저 총액(같은 총액이면 데이터 순서).
 * 확인된 총액이 하나도 없으면 첫 번째 유효 판매처.
 * skipStores에 든 판매처는 뺀다 — 모달에 이미 그 판매처 버튼(쿠팡 파트너스)이 있을 때 같은 링크를 두 번 두지 않으려고.
 */
function buyOfferOf(item, skipStores) {
  const skip = Array.isArray(skipStores) ? skipStores : [];
  const offers = (item && Array.isArray(item.offers) ? item.offers : [])
    .filter(o => o && typeof o.url === "string" && /^https:\/\//.test(o.url) && !skip.includes(o.store));
  if (!offers.length) return null;
  let best = null, bestTotal = null;
  for (const o of offers) {
    if (!isInt(o.productPrice, 1)) continue;
    if (!isInt(o.shipping, 0)) continue;          // 배송비 확인 중(null)인 곳은 최저가 계산에서 뺀다
    const total = o.productPrice + o.shipping;
    if (bestTotal === null || total < bestTotal) { best = o; bestTotal = total; }
  }
  return best || offers[0];
}

/**
 * 구매 버튼 HTML(순수 문자열). labels는 t() 사전의 일부({ buyAt, store, channel }).
 * opts.ghost = 보조 버튼(btn-ghost) · opts.skipStores = 구매 대상에서 뺄 판매처
 * 판매처 이름: store → channel(다이소·백화점 등) → 키 그대로.
 */
function buyButtonHtml(item, labels, opts) {
  const o = buyOfferOf(item, opts && opts.skipStores);
  if (!o) return "";
  const d = labels || {};
  const name = (d.store && d.store[o.store]) || (d.channel && d.channel[o.store]) || o.store;
  const text = String(d.buyAt || "🛒 Buy at {store} ↗").replace("{store}", name);
  const href = affiliateOf(item, o) || o.url;
  const rel = affiliateOf(item, o) ? "sponsored noopener noreferrer" : "noopener noreferrer";
  const cls = opts && opts.ghost ? "btn btn-ghost" : "btn btn-primary";
  return `<a class="${cls}" href="${esc(href)}" target="_blank" rel="${rel}" data-buy="${esc(String((item && item.id) || ""))}" data-store="${esc(o.store)}">${esc(text)}</a>`;
}

/** 가격 필터·공유에 쓰는 대표 가격: 확인된 최저 총액 → 없으면 다이소 등 정가 → 없으면 null */
function priceOf(item) {
  const { min } = compareOffers(item.offers);
  return min !== null ? min : (item.fixedPrice || null);
}

function inBand(item, band) {
  if (!band || band === "all") return true;
  const p = priceOf(item);
  const r = PRICE_BANDS[band];
  return p !== null && !!r && p >= r[0] && p <= r[1];
}

/** 카테고리 · 채널 · 가격대 · 검색어 · 피부타입 · 효과 · 연령대 · 최저가 비교로 거르고, 고른 정렬을 적용한다. */
function filterBeauty(list, { cat = "all", band = "all", q = "", lang = "en", skin = "all", priceOnly = false, effect = "all", channel = "all", sort = "popular", age = "all" } = {}) {
  const query = q.trim().toLowerCase();
  const own = ["daiso", "department"];   // = OWN_TAB_CHANNELS (이 함수는 테스트에서 따로 잘라 실행되므로 안에 둔다)
  const rows = list.filter(b => {
    if (own.includes(channel) && b.channel !== channel) return false;
    // 올영 탭: 올리브영 + 약국에서 팔리는 화장품(더모 코스메틱)을 함께 본다. 약국 전용 탭은 없다.
    // 다이소·백화점 제품은 자기 탭에만 나온다(v14)
    if (channel === "oliveyoung" && own.includes(b.channel)) return false;
    if (cat === "daiso" ? b.channel !== "daiso" : (cat !== "all" && b.category !== cat)) return false;
    if (age && age !== "all" && !(Array.isArray(b.ages) && b.ages.includes(age))) return false;
    if (effect !== "all" && !(Array.isArray(b.effects) && b.effects.includes(effect))) return false;
    if (!inBand(b, band)) return false;
    if (!skinMatches(b, skin)) return false;
    if (priceOnly && compareOffers(b.offers).rows.length < 2) return false;
    if (!query) return true;
    return [b.title[lang], b.title.en, b.desc[lang], b.krName, b.brand, ...(b.effects || [])].join(" ").toLowerCase().includes(query);
  });
  if (sort === "rating") {
    return rows.slice().sort((a, b) => ratingScore(b) - ratingScore(a) || reviewCount(b) - reviewCount(a));
  }
  if (sort === "price") {
    // v12: 외국어 화면은 카드에 매장가를 크게 보여 주므로 정렬도 그 값으로(없으면 최저 총액)
    const p = x => { const v = (!isKo(lang) && storePriceOf(x)) || priceOf(x); return v === null ? Infinity : v; };
    return rows.slice().sort((a, b) => p(a) - p(b));
  }
  return rows; // popular = 배열 순서(노출 순위)
}

// ---- v29: 비공개 제품 요청함(검색 결과 0건일 때만) ----
const REQUEST_MAX = 100;
// 링크·주소는 받지 않는다. lib/product-request.js와 같은 규칙(한쪽을 고치면 같이 고칠 것)
const REQUEST_LINK_RE = /(https?:\/\/|ftp:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|co|kr|io|ly|me|app|shop|store|info|biz|xyz)\b|@[a-z0-9._-]+\.[a-z]{2,})/i;

/** 약국템(ITEMS) 검색·증상 필터 — 카드 목록과 요청함 노출 판단이 같은 규칙을 쓴다. */
function filterPharmItems(items, { cat = "all", q = "", lang = "en" } = {}) {
  const query = String(q == null ? "" : q).trim().toLowerCase();
  return (Array.isArray(items) ? items : []).filter(item => {
    if (!item) return false;
    if (cat !== "all" && item.cat !== cat) return false;
    if (!query) return true;
    const hay = [
      (item.title || {})[lang], (item.title || {}).en, item.krName, (item.desc || {})[lang], (item.ing || []).join(" ")
    ].join(" ").toLowerCase();
    return hay.includes(query);
  });
}

/** 요청함은 '검색어가 있고, 약국·화장품 어디에도 결과가 0건'일 때만 보인다. 화장품 데이터를 아직 못 읽었으면(-1) 숨긴다. */
function requestBoxVisible(query, pharmCount, beautyCount) {
  if (!String(query == null ? "" : query).trim()) return false;
  return Number(pharmCount) === 0 && Number(beautyCount) === 0;
}

/** 제품 이름 1줄 검증(1~100자, 링크 금지). 서버(lib/product-request.js)와 같은 규칙. */
function productRequestCheck(raw) {
  const text = String(raw == null ? "" : raw)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return { ok: false, why: "empty" };
  if (text.length > REQUEST_MAX) return { ok: false, why: "too_long", text };
  if (REQUEST_LINK_RE.test(text)) return { ok: false, why: "link", text };
  return { ok: true, text };
}

/** v34 ③: 평점 출처로 인정하는 곳 — 올리브영·다이소 공개 리뷰, 글로우픽(리뷰 플랫폼). 5점 만점 평균 · 리뷰 수 */
const RATING_SRCS = ["oliveyoung", "daiso", "glowpick"];
function ratingSrcShort(d, src) {
  if (src === "glowpick") return "Glowpick";
  return (d.channel && d.channel[src]) || "";
}
function ratingScore(item) { return item && item.rating ? item.rating.score : 0; }
/** 평점 출처 문구: 올리브영·다이소는 판매처 리뷰, glowpick은 리뷰 플랫폼 값 */
function ratingSrcText(d, src, date) {
  const tpl = src === "glowpick" ? (d.ratingSrcGlow || d.ratingSrc) : d.ratingSrc;
  return String(tpl || "").replace("{date}", date || "");
}
function reviewCount(item) { return item && item.rating ? item.rating.reviews : 0; }

/** 리뷰 수를 언어별 축약 표기로 (en: 42K · ko: 4.2만). 실패하면 쉼표 표기. */
function fmtReviews(n, lang) {
  if (!Number.isInteger(n) || n < 0) return "0";
  try {
    return new Intl.NumberFormat(lang || "en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  } catch (_) {
    return Number(n).toLocaleString("en-US");
  }
}

// ---- v6(화해 벤치마킹): 할인행사 날짜 필터 · 피부타입 · 비교함 — 순수 함수 (test/v6.test.js)
const EVENTS_CHANNELS = ["oliveyoung", "pharmacy", "daiso"];
const SKIN_TYPES = ["dry", "oily", "sensitive", "trouble"];
const CMP_MAX = 3;

/** data/events.json 검증. 날짜가 틀리거나 링크가 없는 행사는 버린다. */
function sanitizeEvents(raw) {
  if (!raw || typeof raw !== "object" || !isDate(raw.updatedAt) || !Array.isArray(raw.events)) return null;
  const seen = new Set();
  const events = raw.events.map(e => {
    if (!e || typeof e !== "object" || typeof e.id !== "string" || !/^[a-z0-9-]+$/.test(e.id)) return null;
    if (!EVENTS_CHANNELS.includes(e.channel) || !isLangMap(e.title)) return null;
    if (typeof e.url !== "string" || !/^https:\/\//.test(e.url)) return null;
    const always = e.always === true;
    if (!always && !(isDate(e.start) && isDate(e.end) && e.start <= e.end)) return null;
    return { id: e.id, channel: e.channel, title: e.title, url: e.url,
      start: always ? null : e.start, end: always ? null : e.end, always,
      note: isLangMap(e.note) ? e.note : null };
  }).filter(e => e && !seen.has(e.id) && seen.add(e.id));
  return { updatedAt: raw.updatedAt, events };
}

/** 오늘 기준 상태: active(진행 중) | upcoming(곧 시작) | ended(끝남 → 화면에서 숨김) */
function eventStatus(ev, today) {
  if (!ev) return "ended";
  if (ev.always) return "active";
  if (isDate(today) && today < ev.start) return "upcoming";
  if (isDate(today) && today > ev.end) return "ended";
  return "active";
}

/** 종료까지 남은 일수(오늘=0). 상시 행사는 null */
function dDayOf(ev, today) {
  if (!ev || ev.always || !isDate(today)) return null;
  const diff = Math.round((Date.parse(ev.end) - Date.parse(today)) / 86400000);
  return Number.isNaN(diff) ? null : diff;
}

/** v34: 개별 행사 원문(기획전 상세 등)이 확인된 행사인가. 판매처의 일반 행사 목록·첫 화면 링크는
 *  날짜·조건을 증명하지 못하므로 SALE 배너·행사 목록에 날짜 행사로 올리지 않는다(Dot 검수 2026-12-26) */
function hasEventSource(ev) {
  if (!ev || typeof ev.url !== "string") return false;
  let u;
  try { u = new URL(ev.url); } catch (_) { return false; }
  if (u.protocol !== "https:") return false;
  if (u.pathname === "/" || u.pathname === "") return false;                 // 판매처 첫 화면
  if (/\/getEventList\.do$/i.test(u.pathname)) return false;                 // 올리브영 일반 행사 목록
  return true;
}

/** 진행 중은 마감 임박 순, 곧 시작은 시작일 순. 끝난 행사는 뺀다. */
function splitEvents(events, today) {
  const live = (Array.isArray(events) ? events : []).filter(e => e && eventStatus(e, today) !== "ended");
  const endKey = e => (e.always ? Number.MAX_SAFE_INTEGER : (dDayOf(e, today) ?? Number.MAX_SAFE_INTEGER));
  // 오늘 시작한 행사를 맨 앞에(새 행사 첫날이 배너에 보이게), 나머지는 마감 임박 순
  const startsToday = e => (!e.always && e.start === today ? 0 : 1);
  const active = live.filter(e => eventStatus(e, today) === "active").sort((a, b) => (startsToday(a) - startsToday(b)) || (endKey(a) - endKey(b)));
  const upcoming = live.filter(e => eventStatus(e, today) === "upcoming").sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  return { active, upcoming };
}

function skinMatches(item, skin) {
  if (!skin || skin === "all") return true;
  return !!item && Array.isArray(item.skinTypes) && item.skinTypes.includes(skin);
}

/** 비교함 토글: 있으면 빼고, 없으면 3개까지 담는다. */
function cmpToggle(list, id) {
  const cur = (Array.isArray(list) ? list : []).filter(x => typeof x === "string");
  if (typeof id !== "string" || !id) return { list: cur, added: false, full: false, reason: "invalid" };
  if (cur.includes(id)) return { list: cur.filter(x => x !== id), added: false, full: false, reason: "removed" };
  if (cur.length >= CMP_MAX) return { list: cur, added: false, full: true, reason: "full" };
  return { list: cur.concat([id]), added: true, full: false, reason: "added" };
}

/** 비교함 id 목록 → 실제 상품(없는 id는 버리고, 최대 3개) */
function cmpItems(list, all) {
  const ids = (Array.isArray(list) ? list : []).filter(x => typeof x === "string");
  const out = [];
  for (const id of ids) {
    const hit = Array.isArray(all) ? all.find(x => x && x.id === id) : null;
    if (hit && !out.includes(hit)) out.push(hit);
    if (out.length >= CMP_MAX) break;
  }
  return out;
}

/** 기기 로컬 날짜(YYYY-MM-DD). UTC가 아니라 사용자가 보고 있는 날짜 기준. */
function todayISO(date) {
  const dt = date || new Date();
  const p = n => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

// ---- v7 순수 함수: 셰이드 매칭 · 퍼스널컬러 · 대체템 · 선물 밴드 ----
const SHADE_DEPTHS = ["fair", "medium", "tan", "deep"];
const SHADE_UNDERS = ["cool", "neutral", "warm", "olive"];

// 쿠션 호수의 숫자 → 피부 밝기 밴드 (예: 21N → medium)
function depthOfNum(n, bands) {
  if (!Number.isInteger(n)) return null;
  const list = Array.isArray(bands) ? bands : [];
  const hit = list.find(b => n >= b.min && n <= b.max);
  return hit ? hit.id : null;
}

// 쿠션 호수의 알파벳 → 언더톤 (C=cool, N=neutral, W=warm). 21N1 같은 헤라 표기도 받는다
function underOfCode(code) {
  const m = /^(\d{2})([CNW])(\d?)$/.exec(String(code || ""));
  return m ? { num: Number(m[1]), under: m[2] === "C" ? "cool" : m[2] === "W" ? "warm" : "neutral" } : null;
}

// MAC/Fenty 앵커 → (밝기, 언더톤)
function toneFromAnchor(system, code, anchors) {
  const list = Array.isArray(anchors) ? anchors : [];
  const hit = list.find(a => a && a.system === system && String(a.code) === String(code));
  return hit ? { depth: hit.depth, undertone: hit.undertone } : null;
}

function underGap(a, b) {
  if (a === b) return 0;
  if (a === "olive" || b === "olive") return a === "neutral" || b === "neutral" ? 1 : 1.5;
  if (a === "neutral" || b === "neutral") return 1;
  return 2; // cool ↔ warm
}

// 한 라인 안에서 (밝기, 언더톤)에 가장 가까운 호수 하나
function shadeForLine(line, depth, under) {
  const shades = line && Array.isArray(line.shades) ? line.shades : [];
  const di = SHADE_DEPTHS.indexOf(depth);
  if (di < 0) return null;
  let best = null, bestScore = Infinity;
  for (const s of shades) {
    const sdi = SHADE_DEPTHS.indexOf(s.depth);
    if (sdi < 0) continue;
    const score = Math.abs(sdi - di) * 3 + underGap(under, s.under);
    if (score < bestScore) { bestScore = score; best = s; }
  }
  return best;
}

function matchCushions(lines, depth, under) {
  return (Array.isArray(lines) ? lines : []).map(line => {
    const s = shadeForLine(line, depth, under);
    return s ? { lineId: line.id, brand: line.brand, code: s.code, name: s.name } : null;
  }).filter(Boolean);
}

// 밝기 + 언더톤 → 퍼스널컬러 (4계절 + 뉴트럴·올리브)
function seasonOf(depth, under) {
  if (under === "olive") return "olive";
  if (under === "neutral") return "neutral";
  const light = depth === "fair" || depth === "medium";
  if (under === "cool") return light ? "summer" : "winter";
  if (under === "warm") return light ? "spring" : "autumn";
  return "neutral";
}

// 같은 "제형"(세럼·크림·선크림·쿠션 등)인지 보고 대체템 후보에 가점을 준다
const DUPE_FORMS = ["serum", "ampoule", "toner", "cream", "pad", "cleanser", "sunscreen", "sun serum", "cushion", "tint", "balm", "mask", "powder", "pact", "shading"];
function dupeForms(item) {
  const t = String((item && item.title && item.title.en) || "").toLowerCase();
  return DUPE_FORMS.filter(f => t.includes(f));
}

// 품절 대체템: 같은 카테고리 · 태그/핵심 성분/피부타입 겹침 · 가격이 가까운 순
function dupeOf(item, list) {
  if (!item || !Array.isArray(list)) return null;
  const keys = new Set([...(item.keyIngredients || []), ...(item.ing || [])].map(k => String(k).toLowerCase()));
  const skins = new Set(item.skinTypes || []);
  const tags = new Set(item.tags || []);
  const forms = new Set(dupeForms(item));
  const base = priceOf(item);
  const others = list.filter(c => c && c.id !== item.id);
  const sameCat = others.filter(c => c.category === item.category);
  const pool = sameCat.length ? sameCat : others; // 같은 카테고리 안에서 먼저 찾는다
  const formMatch = pool.filter(c => dupeForms(c).some(f => forms.has(f)));
  const finalPool = formMatch.length ? formMatch : pool; // 같은 제형이 있으면 그 안에서
  let best = null, bestScore = -Infinity;
  for (const cand of finalPool) {
    let score = 0;
    if (cand.category === item.category) score += 3;
    if (dupeForms(cand).some(f => forms.has(f))) score += 2;
    const shared = [...new Set([...(cand.keyIngredients || []), ...(cand.ing || [])].map(k => String(k).toLowerCase()))]
      .filter(k => keys.has(k)).length;
    score += Math.min(shared, 2) * 1.5;
    score += Math.min((cand.tags || []).filter(k => tags.has(k)).length, 2) * 1.5;
    score += Math.min((cand.skinTypes || []).filter(k => skins.has(k)).length, 2);
    const cp = priceOf(cand);
    if (base !== null && cp !== null) score -= Math.min(Math.abs(cp - base) / 20000, 1.5);
    if (score > bestScore) { bestScore = score; best = cand; }
  }
  return best && bestScore > 0 ? best : null;
}

// 선물 가격대: 3만원 미만(g20) / 3만원 이상(g30)
function pickBandOf(price) {
  if (!Number.isInteger(price) || price <= 0) return null;
  return price >= 30000 ? "g30" : price >= 10000 ? "g20" : null;
}

function sanitizeShades(raw) {
  if (!raw || typeof raw !== "object") return null;
  const isD = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  if (!isD(raw.updatedAt)) return null;
  const depths = (Array.isArray(raw.depths) ? raw.depths : [])
    .filter(dp => dp && SHADE_DEPTHS.includes(dp.id) && isLangMap(dp.label) && isLangMap(dp.hint));
  const unders = (Array.isArray(raw.undertones) ? raw.undertones : [])
    .filter(u => u && SHADE_UNDERS.includes(u.id) && isLangMap(u.label) && isLangMap(u.desc));
  if (depths.length !== SHADE_DEPTHS.length || unders.length !== SHADE_UNDERS.length) return null;
  const bands = (Array.isArray(raw.depthBands) ? raw.depthBands : [])
    .filter(b => b && SHADE_DEPTHS.includes(b.id) && Number.isInteger(b.min) && Number.isInteger(b.max) && b.min <= b.max)
    .slice().sort((a, b) => a.min - b.min);
  if (bands.length !== SHADE_DEPTHS.length) return null;
  const seasons = (Array.isArray(raw.seasons) ? raw.seasons : [])
    .filter(s => s && typeof s.id === "string" && isLangMap(s.label) && isLangMap(s.desc) && isLangMap(s.tip));
  const tips = (Array.isArray(raw.tips) ? raw.tips : [])
    .filter(x => x && typeof x.id === "string" && isLangMap(x.text));
  const anchors = (Array.isArray(raw.anchors) ? raw.anchors : [])
    .filter(a => a && (a.system === "mac" || a.system === "fenty") && typeof a.code === "string" && a.code.trim() !== ""
      && SHADE_DEPTHS.includes(a.depth) && SHADE_UNDERS.includes(a.undertone));
  const lines = (Array.isArray(raw.lines) ? raw.lines : []).map(line => {
    if (!line || typeof line.id !== "string") return null;
    if (!(typeof line.brand === "string" && line.brand.trim())) return null;
    if (!(Number.isInteger(line.price) && line.price > 0)) return null;
    if (!(Number.isInteger(line.listPrice) && line.listPrice >= line.price)) return null;
    if (!(typeof line.url === "string" && /^https?:\/\//.test(line.url))) return null;
    if (!isD(line.checkedAt)) return null;
    const seen = new Set();
    const shades = (Array.isArray(line.shades) ? line.shades : []).filter(s => {
      if (!s || typeof s.code !== "string" || seen.has(s.code)) return false;
      const parsed = underOfCode(s.code);
      if (!parsed) return false;
      if (s.depth !== depthOfNum(parsed.num, bands) || s.under !== parsed.under) return false;
      if (!(typeof s.name === "string" && s.name.trim())) return false;
      seen.add(s.code);
      return true;
    });
    if (shades.length < 4) return null;
    return {
      id: line.id, brand: line.brand,
      name: typeof line.name === "string" ? line.name : line.brand,
      nameKo: typeof line.nameKo === "string" ? line.nameKo : "",
      store: line.store, price: line.price, listPrice: line.listPrice,
      url: line.url, checkedAt: line.checkedAt, shades
    };
  }).filter(Boolean);
  const stores = (Array.isArray(raw.stores) ? raw.stores : [])
    .filter(s => s && typeof s.id === "string" && isLangMap(s.name) && isLangMap(s.area)
      && typeof s.url === "string" && /^https?:\/\//.test(s.url) && Number.isFinite(s.lat) && Number.isFinite(s.lng))
    .map(s => ({ id: s.id, name: s.name, area: s.area, hours: typeof s.hours === "string" && s.hours.trim() ? s.hours : null, url: s.url, lat: s.lat, lng: s.lng }));
  if (!lines.length || !anchors.length || !seasons.length || !isLangMap(raw.storeNote)) return null;
  return { updatedAt: raw.updatedAt, depthBands: bands, depths, undertones: unders, seasons, tips, anchors, lines, stores, storeNote: raw.storeNote };
}

function sanitizePicks(raw) {
  if (!raw || typeof raw !== "object") return null;
  const BANDS = ["g20", "g30"];
  const one = (p, needBand) => {
    if (!p || typeof p.id !== "string" || !isLangMap(p.why)) return null;
    if (needBand && !BANDS.includes(p.band)) return null;
    if (p.id.startsWith("ext_")) {
      if (!(typeof p.brand === "string" && p.brand.trim())) return null;
      if (!isLangMap(p.name)) return null;
      if (!(Number.isInteger(p.price) && p.price > 0)) return null;
      if (!(typeof p.url === "string" && /^https?:\/\//.test(p.url))) return null;
      if (p.store !== "brand" && !OFFER_STORES.includes(p.store)) return null;
      if (p.store === "brand" && !(typeof p.storeLabel === "string" && p.storeLabel.trim())) return null;
      if (needBand && pickBandOf(p.price) !== p.band) return null;
      return { ...p, band: needBand ? p.band : null };
    }
    return { ...p, band: needBand ? p.band : null };
  };
  const men = (Array.isArray(raw.men) ? raw.men : []).map(p => one(p, false)).filter(Boolean);
  const gifts = (Array.isArray(raw.gifts) ? raw.gifts : []).map(p => one(p, true)).filter(Boolean);
  if (!men.length && !gifts.length) return null;
  return { updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "", men, gifts };
}

// ---- v12: 관광객 편의 (찜·매장가·인기 검색어) — test/ui-v12.test.js ----
/** 매장에서 내는 값: 올리브영 판매가(배송비 없음). 올리브영 판매처가 없으면 null */
function storePriceOf(item) {
  const offers = item && Array.isArray(item.offers) ? item.offers : [];
  const o = offers.find(x => x && x.store === "oliveyoung" && Number.isInteger(x.productPrice) && x.productPrice > 0);
  return o ? o.productPrice : null;
}
/** 외국어 화면에서는 매장가를 크게 보여 준다(관광객은 매장에서 산다). 한국어는 배송비 포함 최저가 그대로 */
function showsStorePrice(lang, item) { return !isKo(lang) && storePriceOf(item) !== null; }
/** 찜 목록: 저장된 id를 약국 품목(items)과 화장품(beauty)에서 찾아 저장한 순서대로. 못 찾는 id는 건너뛴다 */
function savedEntries(ids, items, beauty) {
  const out = [];
  for (const id of Array.isArray(ids) ? ids : []) {
    const hit = (items || []).find(x => x.id === id) || (beauty || []).find(x => x.id === id);
    if (hit) out.push(hit);
  }
  return out;
}
// 인기 검색어: 한국어는 한글, 다른 언어는 영어 표기(제목·브랜드에 실제로 있는 낱말이라 누르면 결과가 나온다)
const SEARCH_SUGGESTS = [
  { ko: "마녀공장", en: "ma:nyo" }, { ko: "일리윤", en: "Illiyoon" }, { ko: "아토베리어", en: "Atobarrier" },
  { ko: "리들샷", en: "Reedle Shot" }, { ko: "헤라", en: "HERA" }, { ko: "토리든", en: "Torriden" },
  { ko: "조선미녀", en: "Beauty of Joseon" }, { ko: "세라마이드", en: "Ceramide" }, { ko: "다이소", en: "Daiso" }
];
function suggestTerms(lang) { return SEARCH_SUGGESTS.map(s => isKo(lang) ? s.ko : s.en); }
/** 태그 줄 중복 제거: 대소문자·공백만 다른 같은 낱말(#soothing #Soothing, #진정 #진정)은 처음 것만 남긴다 */
function uniqueLabels(labels) {
  const seen = new Set();
  return (labels || []).filter(l => {
    const k = String(l || "").replace(/\s+/g, "").toLowerCase();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
/** 최저가 탭: 확인된 판매처 중 가장 비싼 총액 − 가장 싼 총액(원). 2곳 미만이면 0 */
function savingOf(item) {
  const known = compareOffers(item && item.offers).rows.filter(r => r.total !== null);
  if (known.length < 2) return 0;
  return known[known.length - 1].total - known[0].total;
}
/** 기기에 저장된 문자열 배열을 안전하게 읽는다. 깨진 값·배열이 아닌 값·저장소 접근 오류면 [] (앱이 첫 화면에서 멈추지 않게) */
function readStoredArray(key, store) {
  try {
    const s = store || (typeof localStorage !== "undefined" ? localStorage : null);
    const v = JSON.parse((s && s.getItem(key)) || "[]");
    return Array.isArray(v) ? v.filter(x => typeof x === "string") : [];
  } catch (_) {
    return [];
  }
}

// ---- v13: 매장 도구 (바코드 스캔 · 택스리펀 계산 · 내 피부 타입) ----
/** 바코드 숫자만 남긴다. 길이가 8·12·13·14자리가 아니면 "" */
function normBarcode(raw) {
  const s = String(raw == null ? "" : raw).replace(/\D/g, "");
  return [8, 12, 13, 14].includes(s.length) ? s : "";
}
/** 비교용 키: UPC-A(12자리)는 앞에 0을 붙여 EAN-13과 같게 만든다 */
function barcodeKey(raw) {
  const c = normBarcode(raw);
  return c.length === 12 ? "0" + c : c;
}
/** GTIN 체크숫자 검사(EAN-8/13, UPC, GTIN-14 공통) */
function gtinCheckOk(raw) {
  const c = normBarcode(raw);
  if (!c) return false;
  const digits = c.split("").map(Number);
  const check = digits.pop();
  let sum = 0;
  digits.reverse().forEach((n, i) => { sum += n * (i % 2 === 0 ? 3 : 1); });
  return (10 - (sum % 10)) % 10 === check;
}
/** 880으로 시작하는 EAN-13 = 한국에서 등록한 상품 코드(만든 나라가 아니라 등록한 나라) */
function isKoreanBarcode(raw) { const c = barcodeKey(raw); return c.length === 13 && c.startsWith("880"); }
/**
 * 스캔한 바코드 → 상품 id. ① 데이터의 barcodes ② 이 폰에서 사용자가 직접 연결해 둔 값(learned: {코드: id}).
 * 어느 쪽에도 없으면 null.
 */
function matchBarcode(raw, items, learned) {
  const key = barcodeKey(raw);
  if (!key) return null;
  const list = Array.isArray(items) ? items : [];
  const hit = list.find(it => it && Array.isArray(it.barcodes) && it.barcodes.some(b => barcodeKey(b) === key));
  if (hit) return { id: hit.id, source: "data" };
  const id = learned && typeof learned === "object" ? learned[key] : null;
  if (typeof id === "string" && list.some(it => it && it.id === id)) return { id, source: "learned" };
  return null;
}

// 외국인 관광객 택스리펀(한국관광공사 안내, 2026-12 확인): 한 번 결제 ₩15,000 이상,
// 즉시환급은 한 번 결제 ₩1,000,000 미만·여행 합계 ₩5,000,000 이하, 체류 6개월 미만. 돌려받는 돈은 대략 5~8%.
const TAX_MIN = 15000;
const TAX_INSTANT_MAX = 1000000;
const TAX_RATE_LOW = 0.05;
const TAX_RATE_HIGH = 0.08;
/** 한 번 결제 금액 → { status: "empty" | "under" | "instant" | "airport", short?, low?, high? } */
function taxRefundInfo(total) {
  const n = Math.floor(Number(total));
  if (!Number.isFinite(n) || n <= 0) return { status: "empty" };
  if (n < TAX_MIN) return { status: "under", short: TAX_MIN - n };
  const r10 = x => Math.floor(x / 10) * 10;
  return { status: n < TAX_INSTANT_MAX ? "instant" : "airport", low: r10(n * TAX_RATE_LOW), high: r10(n * TAX_RATE_HIGH) };
}

/** 내 피부 타입별로 한 번 더 확인할 핵심 성분(데이터의 ing·keyIngredients 최대 3개만 본다) */
const SKIN_WARN_RULES = [
  { key: "fragrance", skins: ["sensitive"], re: /fragrance|parfum|perfume|향료/i },
  { key: "alcohol", skins: ["sensitive", "dry"], re: /\balcohol\b|ethanol|에탄올|알코올|알콜/i },
  { key: "retinol", skins: ["sensitive"], re: /retin|bakuchiol|레티놀|레티날|레티노/i },
  { key: "acid", skins: ["sensitive", "dry"], re: /\b(aha|bha|pha|lha)\b|salicylic|glycolic|lactic|살리실|글리콜|젖산/i },
  { key: "heavyOil", skins: ["oily", "trouble"], re: /shea|coconut|mineral oil|petrolatum|lanolin|시어|코코넛|미네랄 ?오일|페트롤라툼|바세린|라놀린/i }
];
function skinWarnings(item, skin) {
  if (!item || !SKIN_TYPES.includes(skin)) return [];
  const text = [...(Array.isArray(item.ing) ? item.ing : []), ...(Array.isArray(item.keyIngredients) ? item.keyIngredients : [])].join(" ");
  return SKIN_WARN_RULES.filter(r => r.skins.includes(skin) && r.re.test(text)).map(r => r.key);
}
/** 내 피부에 맞는 제품을 앞으로(같은 그룹 안의 순서는 그대로) */
function skinFirst(list, skin) {
  const rows = Array.isArray(list) ? list.slice() : [];
  if (!SKIN_TYPES.includes(skin)) return rows;
  return [...rows.filter(b => skinMatches(b, skin)), ...rows.filter(b => !skinMatches(b, skin))];
}
/** 찜 목록 중 올리브영 상품의 매장가 합계(택스리펀 계산기 기본값). 매장가가 없으면 최저가로. */
function savedOliveyoungTotal(entries) {
  return (Array.isArray(entries) ? entries : [])
    .filter(x => x && x.kind === "beauty" && x.channel === "oliveyoung")
    .reduce((sum, x) => { const p = storePriceOf(x) || priceOf(x); return sum + (p || 0); }, 0);
}


// ---- v18: 모두가 보는 한줄 리뷰(Supabase reviews / review_feed / review_stats) ----
const REVIEW_LANGS = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"];
const REVIEW_ID_RE = /^[a-z0-9_-]{2,60}$/;       // 제품 id 형식(ITEMS·weekly-hot.json). schema의 reviews_product_id_check와 같다
const REVIEW_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REVIEW_LINK_RE = /(https?:\/\/|www\.|\.(com|net|kr|co|io|me|ly)\b)/i;   // 광고·도배 방지: 링크는 받지 않는다
/** 쓰기 전 검사: 별점 1–5, 2–120자, 링크 금지. ok면 다듬은 본문을 돌려준다 */
function reviewInputCheck(stars, text) {
  const s = Number(stars);
  const body = String(text == null ? "" : text).replace(/\s+/g, " ").trim().slice(0, 120);
  if (!Number.isInteger(s) || s < 1 || s > 5) return { ok: false, why: "stars" };
  if (body.length < 2) return { ok: false, why: "short" };
  if (REVIEW_LINK_RE.test(body)) return { ok: false, why: "link" };
  return { ok: true, stars: s, body };
}
/** 서버(review_feed) 행을 화면에 넣기 전에 화이트리스트로 거른다 */
function sanitizeReviewRows(rows) {
  return (Array.isArray(rows) ? rows : []).filter(r => r
    && typeof r.id === "string" && REVIEW_UUID_RE.test(r.id)
    && typeof r.product_id === "string" && REVIEW_ID_RE.test(r.product_id)
    && Number.isInteger(r.stars) && r.stars >= 1 && r.stars <= 5
    && typeof r.body === "string" && r.body.trim().length >= 2 && r.body.length <= 120
    && typeof r.created_at === "string" && !Number.isNaN(Date.parse(r.created_at))
  ).map(r => ({
    id: r.id, product_id: r.product_id, stars: r.stars, body: r.body.trim(),
    lang: REVIEW_LANGS.includes(r.lang) ? r.lang : "", created_at: r.created_at
  }));
}
/** review_stats 행 → { 제품id: { count, avg } } */
function reviewStatsMap(rows) {
  const out = {};
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r.product_id !== "string" || !REVIEW_ID_RE.test(r.product_id)) continue;
    const count = Number(r.review_count), avg = Number(r.avg_stars);
    if (!Number.isInteger(count) || count < 1 || !(avg >= 1 && avg <= 5)) continue;
    out[r.product_id] = { count, avg: Math.round(avg * 10) / 10 };
  }
  return out;
}
/** 공유 리뷰 + 이 기기에만 있는 리뷰(서버 미설정·전송 실패)를 최신순으로 합친다. 같은 id는 한 번만 */
function mergeReviewLists(shared, local, myIds) {
  const mine = new Set(Array.isArray(myIds) ? myIds : []);
  const seen = new Set();
  const rows = [];
  for (const r of Array.isArray(shared) ? shared : []) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    rows.push({ ...r, mine: mine.has(r.id), shared: true });
  }
  for (const r of Array.isArray(local) ? local : []) {
    if (r && r.id && seen.has(r.id)) continue;
    rows.push({ id: r.id || "", stars: r.s, body: r.t, lang: r.lang || "", created_at: r.at, mine: true, shared: false });
  }
  return rows.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

// ---- v19: 제품 사진 — 판매처 대표 이미지 주소(허용 서버만) + 없거나 깨지면 카테고리 아이콘 ----
// v24: 올리브영(정품 매장) + 다이소몰(공식 판매처) 이미지 서버만 허용. 다른 서버는 null → 카테고리 아이콘
const IMAGE_HOSTS = ["image.oliveyoung.co.kr", "cdn.daisomall.co.kr"];
function sanitizeImageUrl(u) {
  if (typeof u !== "string" || u.length > 300 || /["'<>\s\\]/.test(u)) return null;
  const m = u.match(/^https:\/\/([a-z0-9.-]+)\//i);
  return m && IMAGE_HOSTS.includes(m[1].toLowerCase()) ? u : null;
}
/** 올리브영 이미지 서버는 RS=가로x0 로 줄인 사진을 준다(데이터 절약). 다른 서버 주소는 그대로 */
function imageAt(u, width) {
  if (!u) return null;
  if (!/^https:\/\/image\.oliveyoung\.co\.kr\//.test(u)) return u;
  const base = u.replace(/([?&])RS=[^&]*&?/, "$1").replace(/[?&]$/, "");
  return base + (base.includes("?") ? "&" : "?") + "RS=" + Math.max(40, Math.min(1200, Math.round(width))) + "x0";
}
const CAT_ICONS = { skincare: "🧴", suncare: "☀️", cushion: "🪞", powder: "🌸", lip: "💄", cleansing: "🫧", mask: "🧖", eye: "👁️", haircare: "💇" };
function categoryIcon(item) {
  if (item && item.kind !== "beauty") return "💊";
  return CAT_ICONS[item && item.category] || "✨";
}

// ---- v21: 무료 OCR(Tesseract.js) 결과 → 상품 후보 매칭 · 사진 없는 상품 플레이스홀더 ----
/** OCR 글자 비교용: 소문자, 공백·기호 제거(한글·영문·숫자만) */
function ocrNorm(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/[^0-9a-z가-힣]/g, "");
}
/** OCR로 읽은 글자에서 우리 상품(화장품 + 약국템) 후보를 찾는다. 오탈자가 많아 낱말 단위로 점수를 매긴다.
 *  - 한국어 이름 전체가 들어 있으면 가장 높게, 아니면 브랜드가 맞고 이름 낱말이 하나 이상 맞아야 후보
 *  - 반환: [{ id, kind, score }] 점수 높은 순, 최대 max개 */
function matchProductsFromText(text, beauty, items, max = 3) {
  const hay = ocrNorm(text);
  if (hay.length < 2) return [];
  const words = s => String(s || "").split(/[\s·,()\/\[\]+-]+/).map(ocrNorm).filter(w => w.length >= 2);
  const rows = [];
  const consider = (id, kind, krName, enName, brand) => {
    const kr = ocrNorm(krName);
    let score = 0;
    if (kr.length >= 4 && hay.includes(kr)) score += 10;
    const krWords = words(krName);
    const brandWords = [...words(brand), krWords[0]].filter(Boolean);
    const brandHit = brandWords.some(w => hay.includes(w));
    const nameWords = [...new Set([...krWords.slice(1), ...words(enName).filter(w => !brandWords.includes(w))])].filter(w => w.length >= 2);
    const hits = nameWords.filter(w => hay.includes(w)).length;
    if (brandHit) score += 3;
    score += hits * 2;
    if (score >= 10 || (brandHit && hits >= 1) || hits >= 3) rows.push({ id, kind, score });
  };
  for (const b of Array.isArray(beauty) ? beauty : []) {
    if (b && b.id) consider(b.id, "beauty", b.krName, b.title && b.title.en, b.brand);
  }
  for (const it of Array.isArray(items) ? items : []) {
    if (it && it.id) consider(it.id, "item", it.krName, it.title && it.title.en, "");
  }
  rows.sort((a, b) => b.score - a.score);
  // 1등보다 한참 낮은 후보(공통 낱말 몇 개만 겹친 것)는 뺀다
  const top = rows.length ? rows[0].score : 0;
  return rows.filter(r => r.score >= top * 0.4).slice(0, max);
}
/** 플레이스홀더 이니셜: 브랜드 첫 글자(영문은 대문자), 없으면 한국어 이름 첫 글자 */
function brandInitial(item) {
  const src = String((item && (item.brand || item.krName || (item.title && item.title.en))) || "").trim();
  const ch = Array.from(src.replace(/^[^0-9A-Za-z가-힣]+/, ""))[0] || "K";
  return ch.toUpperCase();
}
/** 같은 브랜드는 늘 같은 파스텔 색(0~5) */
const PASTEL_COUNT = 6;
function pastelIndex(key) {
  let h = 0;
  for (const c of String(key || "")) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h % PASTEL_COUNT;
}

// ---- v22: 휴대폰 뒤로가기 — 한 번에 한 단계만, 앱 종료는 두 번 연속 ----
const BACK_EXIT_MS = 2000;
/** 뒤로가기를 눌렀을 때 할 일:
 *  "close" = 열린 팝업·시트 닫기 / "home" = 다른 탭이면 홈으로 / "warn" = 홈에서 처음 → "한 번 더 누르면 종료" / "exit" = 2초 안에 또 누름 → 종료 */
function backAction({ overlayOpen = false, tab = "home", lastBackAt = 0, now = 0, windowMs = BACK_EXIT_MS } = {}) {
  if (overlayOpen) return "close";
  if (tab && tab !== "home") return "home";
  return lastBackAt && now - lastBackAt <= windowMs ? "exit" : "warn";
}

// v23: 카드 어디를 눌러도 대표 동작이 실행되는 카드들(90-events-init.js의 위임 클릭)과 그 대표 동작 요소
const TAP_CARDS = ["#pick-view .pick-row", "#item-grid .card", "#saved-list .card", "#shade-body .line-card", "#shade-body .store-row", "#sale-list .sale-item"];
const TAP_PRIMARY = "[data-pb], [data-show], a[href]";

// v23: 남자·선물 픽 순서 = 올리브영 공개 리뷰 수가 많은 순(사용자 결정 2026-12-12).
// 올리브영 리뷰 수가 없는 항목(외부 상품 ext_*, 글로우픽 평점만 있는 상품)은 뒤로, 그 안에서는 파일 순서 그대로
function pickReviewKey(pick, findFn) {
  const b = findFn ? findFn(pick.id) : null;
  return b && b.rating && b.rating.src === "oliveyoung" && Number.isFinite(b.rating.reviews) ? b.rating.reviews : -1;
}
function sortPicksByReviews(list, findFn) {
  return (list || []).map((p, i) => ({ p, i, k: pickReviewKey(p, findFn) }))
    .sort((a, b) => (b.k - a.k) || (a.i - b.i)).map(x => x.p);
}

// ---- v33: 0원 스캔 1단계 — 사진(무료 OCR) 후보 → 대체품 · 이름으로 고르기 ----
/** 1단계는 사진을 서버(AI)로 보내지 않는다. 키가 있어도·설정 확인 중이어도 기기 OCR만 쓴다.
 *  나중에 AI를 켤 때만 true로 바꾼다(모델 교체와 같은 PR, CLAUDE.md 2장) */
const SCAN_PHOTO_AI = false;
/** 사진을 어디서 읽을지: "ai"는 AI 허용 + 서버가 AI 모드로 확인됐을 때만. 그 밖(null·checking·free)은 모두 "device" */
function photoScanRoute(mode, aiAllowed) {
  return aiAllowed === true && mode === "ai" ? "ai" : "device";
}
/** 스캔용 대체품: dupeOf와 달리 같은 카테고리 + 같은 제형인 화장품만. 없으면 null(숨김) */
function strictDupeOf(item, list) {
  if (!item || !Array.isArray(list)) return null;
  const forms = new Set(dupeForms(item));
  if (!forms.size) return null;
  const pool = list.filter(c => c && c.id !== item.id && c.category === item.category &&
    dupeForms(c).some(f => forms.has(f)));
  return pool.length ? dupeOf(item, [item, ...pool]) : null;
}
/** OCR 후보(matchProductsFromText 결과) 최대 3개. 대체품은 여기서 붙이지 않는다 —
 *  사용자가 후보를 눌러 확정한 뒤에만 confirmedDupe()로 찾는다(다른 상품의 대체품으로 오인 방지) */
function scanCandidates(matches, max = 3) {
  return (Array.isArray(matches) ? matches : []).slice(0, max)
    .filter(m => m && m.id).map(m => ({ id: m.id, kind: m.kind }));
}
/** 확정된 후보의 대체품: 화장품만, 다른 후보와 겹치지 않게, 같은 카테고리·제형만 */
function confirmedDupe(id, kind, beauty, shownIds) {
  if (kind !== "beauty") return null;
  const list = Array.isArray(beauty) ? beauty : [];
  const item = list.find(b => b && b.id === id);
  const shown = new Set(shownIds || []);
  return item ? strictDupeOf(item, list.filter(b => b && (b.id === id || !shown.has(b.id)))) : null;
}
/** 이름으로 고르기: 화면 언어 이름·영문·한국어·브랜드에 검색어가 들어 있는 상품(최대 max개) */
function searchByName(all, q, lang, max = 6) {
  const needle = String(q == null ? "" : q).trim().toLowerCase();
  if (!needle) return [];
  return (Array.isArray(all) ? all : []).filter(it => it && it.id && [
    it.title && (it.title[lang] || ""), it.title && it.title.en, it.krName, it.brand
  ].filter(Boolean).join(" ").toLowerCase().includes(needle)).slice(0, max);
}

// ---- v34 모바일 홈: 상단 3탭 [홈 · 뷰티 · 약국] + 시즌 가이드 배너 ----
const HOME_MODES = ["home", "beauty", "pharm"];
const BEAUTY_SEG_TABS = ["oliveyoung", "daiso", "department", "shade", "picks"];
/** 저장된 3탭 값. 없으면 예전에 고른 채널 탭에서 추론(약국 → 약국, 화장품 채널 → 뷰티), 첫 방문은 홈.
 *  주의: state 초기화 중에 호출된다 — 위쪽 const를 쓰지 않는다(TDZ) */
function homeModeOf(saved, savedGuideTab) {
  if (saved === "home" || saved === "beauty" || saved === "pharm") return saved;
  if (savedGuideTab === "pharm") return "pharm";
  if (["oliveyoung", "daiso", "department", "shade", "picks", "beauty"].indexOf(savedGuideTab) >= 0) return "beauty";
  return "home";   // 첫 방문
}
/** 3탭을 고르면 어느 채널 탭(guideTab)을 보여 줄지. 뷰티는 직전에 고른 뷰티 채널을 이어 간다 */
function guideTabForMode(mode, lastBeauty) {
  if (mode === "pharm") return "pharm";
  if (mode === "home") return "oliveyoung";
  return BEAUTY_SEG_TABS.includes(lastBeauty) ? lastBeauty : "oliveyoung";
}
/** 공유 링크(#item=…)·퀵메뉴가 여는 화면 → { mode, tab }. 클릭과 같은 상태 전환(enterHomeMode)에 넘긴다.
 *  kind: "beauty"(화장품, channel = 판매 채널) | "pharm"(약국템) */
function homeTargetFor(kind, channel) {
  if (kind === "pharm") return { mode: "pharm", tab: "pharm" };
  const tab = ["daiso", "department"].indexOf(channel) >= 0 ? channel : "oliveyoung";
  return { mode: "beauty", tab };
}
/** 뷰티 탭에서 고른 채널만 '직전 뷰티 채널'로 기억한다. 홈·약국이 고른 목록(올영·약국)은 덮어쓰지 않는다 */
function rememberBeautyTab(mode, tab) { return mode === "beauty" && BEAUTY_SEG_TABS.includes(tab); }
/** 채널 탭 줄에 보일 탭: 뷰티 탭에서만(홈·약국은 줄 자체를 숨긴다) */
function segTabsFor(mode) { return mode === "beauty" ? BEAUTY_SEG_TABS.slice() : []; }
/** 기기 날짜의 월(1–12) → 계절. 한국 기준: 3–5 봄, 6–8 여름, 9–11 가을, 12–2 겨울 */
function calendarSeason(month) {
  const m = Number(month);
  if (m >= 3 && m <= 5) return "spring";
  if (m >= 6 && m <= 8) return "summer";
  if (m >= 9 && m <= 11) return "autumn";
  return "winter";
}
/** 배너 버튼이 거는 실제 필터(기존 화장품 필터 값만 사용). 효과: moisture/soothing, 카테고리: suncare */
const SEASON_FILTER = {
  winter: { effect: "moisture" },
  spring: { effect: "soothing" },
  summer: { bcat: "suncare" },
  autumn: { effect: "moisture" }
};

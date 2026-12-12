// 카카오 로컬 API로 주변 매장을 찾는다. REST 키는 서버 환경변수에만 둔다.
// 문서: https://developers.kakao.com/docs/latest/ko/local/dev-guide
//  - 약국: 카테고리 검색(PM9)
//  - 올리브영·다이소: 키워드 검색(브랜드명이 상호에 들어가는 매장만 남긴다)
//  - 백화점: 카카오에 백화점 카테고리 그룹 코드가 없어 "백화점" 키워드 검색 → 카테고리가 백화점이고
//    상호가 주요 백화점(신세계·롯데·현대·더현대·갤러리아·AK플라자·NC·대구·동아·세이)으로 시작하는 본 매장만 남긴다
//  - 전국 검색: q(지역·역·주소)를 키워드 → 주소 검색 순으로 좌표로 바꾼다(geocode)

export const RADII = [500, 1000, 2000, 3000];
export const PLACE_TYPES = ["pharmacy", "oliveyoung", "daiso", "department"];
export const MAX_QUERY_LEN = 60;

const CATEGORY_URL = "https://dapi.kakao.com/v2/local/search/category.json";
const KEYWORD_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";
const ADDRESS_URL = "https://dapi.kakao.com/v2/local/search/address.json";

// 키워드 검색은 상호가 브랜드명으로 시작하는 매장만 남긴다
// (예: "다이소" 검색에 섞이는 무관한 점포, "하파크리스틴 올리브영센트럴명동타운점" 같은 입점 매장 제외).
const SEARCH = {
  pharmacy: { kind: "category", params: "category_group_code=PM9" },
  oliveyoung: { kind: "keyword", query: "올리브영", must: /^\s*올리브영/ },
  daiso: { kind: "keyword", query: "다이소", must: /^\s*다이소/ },
  // 백화점 안의 브랜드 매장("샤넬 롯데백화점본점")·주차장·출입구·ATM 같은 부속 장소는 뺀다.
  // 카카오에 백화점 카테고리 그룹 코드가 없어 "백화점" 키워드로 먼저 찾고(가까운 순 45곳),
  // 상호가 주요 백화점인 본 매장이 그 안에 들지 못하는 지역(명동역·강남·잠실 등, 2026-12-12 확인)을 위해
  // 주요 백화점 상호도 하나씩 더 물어 합친다.
  department: {
    kind: "keywordMulti",
    queries: ["백화점", "신세계백화점", "롯데백화점", "현대백화점", "더현대", "갤러리아백화점", "AK플라자", "NC백화점", "대구백화점", "동아백화점", "세이백화점"],
    pages: 3,
    must: /^\s*(신세계|롯데|현대|더현대|갤러리아|AK\s*플라자|에이케이플라자|NC|엔씨|대구백화점|동아백화점|세이백화점)/i,
    category: /백화점/,
    exclude: /주차|출입구|정문|후문|입구|ATM|하차|승차|셔틀|물류|사무소|문화센터|아울렛|아웃렛|면세점/i
  }
};

/** 카카오 문서가 이 매장 종류의 본 매장인지(상호·카테고리·제외어 검사) */
export function matchesSpec(spec, d) {
  const name = String((d && d.place_name) || "");
  if (spec.must && !spec.must.test(name)) return false;
  if (spec.category && !spec.category.test(String((d && d.category_name) || ""))) return false;
  if (spec.exclude && spec.exclude.test(name)) return false;
  return true;
}

export class PharmacyError extends Error {
  constructor(code, detail) { super(detail || code); this.code = code; } // bad_request | not_configured | upstream
}

export function normalizeType(t) {
  const s = String(t || "").trim().toLowerCase();
  if (!s) return "pharmacy";                 // 기존 호출(lat/lng/radius만)은 약국
  return PLACE_TYPES.includes(s) ? s : null;
}

export function parseQuery(q) {
  const lat = Number(q.lat), lng = Number(q.lng);
  const radius = Number(q.radius || 1000);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (!RADII.includes(radius)) return null;
  const type = normalizeType(q.type);
  if (!type) return null;
  return { lat: round5(lat), lng: round5(lng), radius, type };
}

/** 전국 검색어(q). 공백 정리 후 1~60자만 통과. */
export function parseSearchTerm(raw) {
  const s = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!s || s.length > MAX_QUERY_LEN) return null;
  return s;
}

function round5(n) { return Math.round(n * 1e5) / 1e5; }

async function kakaoGet(url, key, fetchImpl) {
  let res;
  try {
    res = await fetchImpl(url, { headers: { Authorization: `KakaoAK ${key}` }, signal: AbortSignal.timeout(8000) });
  } catch (e) {
    throw new PharmacyError("upstream", e && e.message);
  }
  if (!res.ok) throw new PharmacyError("upstream", `kakao ${res.status}`);
  return res.json();
}

function usable(d) {
  const lat = Number(d && d.y), lng = Number(d && d.x);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0);
}

/**
 * 지역·역·동네·주소 검색어를 좌표로 바꾼다.
 * 1) 키워드 검색(장소·역·동네 이름: "부산 서면", "강남역", "오산") → 2) 주소 검색(도로명·지번).
 * 둘 다 없으면 null(앱은 "찾지 못했어요"를 보여 준다).
 */
export async function geocode(query, { key, fetchImpl = fetch } = {}) {
  if (!key) throw new PharmacyError("not_configured");
  const q = parseSearchTerm(query);
  if (!q) throw new PharmacyError("bad_request", "empty_query");

  const kw = await kakaoGet(`${KEYWORD_URL}?query=${encodeURIComponent(q)}&size=5&sort=accuracy`, key, fetchImpl);
  const docs = (kw.documents || []).filter(usable);
  // 여러 후보 중 검색어 낱말이 상호·주소에 가장 많이 들어간 곳을 고른다
  // ("제주 연동"에 제주시청이 먼저 나와도 주소에 '연동'이 있는 곳을 고른다).
  const tokens = q.split(" ").filter(t => t.length >= 2);
  const cover = d => {
    const hay = `${d.place_name || ""} ${d.address_name || ""} ${d.road_address_name || ""}`;
    return tokens.filter(t => hay.includes(t)).length;
  };
  let place = null, best = -1;
  for (const d of docs) { const s = cover(d); if (s > best) { place = d; best = s; } }
  if (place) {
    // 지역 이름으로 검색했으면 결과가 공원·건물일 수 있다. 검색어가 상호에 없으면
    // 사용자가 입력한 지역 이름을 그대로 보여 준다("오산" → "물향기수목원" 대신 "오산").
    const pname = String(place.place_name || "").slice(0, 60);
    const nameMatches = tokens.some(t => pname.includes(t));
    return {
      lat: round5(Number(place.y)),
      lng: round5(Number(place.x)),
      name: nameMatches ? pname : q.slice(0, 60),
      address: String(place.road_address_name || place.address_name || "").slice(0, 120),
      source: "keyword"
    };
  }

  const ad = await kakaoGet(`${ADDRESS_URL}?query=${encodeURIComponent(q)}&size=5`, key, fetchImpl);
  const addr = (ad.documents || []).find(usable);
  if (addr) {
    return {
      lat: round5(Number(addr.y)),
      lng: round5(Number(addr.x)),
      name: String(addr.address_name || q).slice(0, 60),
      address: String(addr.road_address_name || addr.address_name || "").slice(0, 120),
      source: "address"
    };
  }
  return null;
}

export function mapDoc(d, type = "pharmacy") {
  return {
    id: String(d.id),
    type,
    name: String(d.place_name || "").slice(0, 80),
    address: String(d.road_address_name || d.address_name || "").slice(0, 120),
    phone: String(d.phone || "").slice(0, 30),
    lat: Number(d.y),
    lng: Number(d.x),
    distance: Number(d.distance) || 0,
    url: /^https?:\/\/place\.map\.kakao\.com\//.test(d.place_url || "") ? d.place_url : ""
  };
}

/** @param {{lat:number,lng:number,radius:number,type?:string,key:string,fetchImpl?:typeof fetch}} p */
export async function findPlaces({ lat, lng, radius, type = "pharmacy", key, fetchImpl = fetch }) {
  if (!key) throw new PharmacyError("not_configured");
  const spec = SEARCH[type];
  if (!spec) throw new PharmacyError("bad_request", "unknown_type");
  const out = [];
  const seen = new Set();
  const collect = (data) => {
    for (const d of (data && data.documents) || []) {
      if (!matchesSpec(spec, d)) continue;
      const p = mapDoc(d, type);
      if (!p.id || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || seen.has(p.id)) continue;
      seen.add(p.id);
      out.push(p);
    }
  };
  if (spec.kind === "keywordMulti") {
    // 첫 검색어("백화점")는 spec.pages(page)까지, 나머지 상호는 가까운 15곳만 묻는다.
    // 동시에 보내 함수 시간 제한(10초) 안에 끝낸다.
    const reqs = [];
    const pages = Math.max(1, Math.min(3, spec.pages || 1));
    for (let page = 1; page <= pages; page++) reqs.push([spec.queries[0], page]);
    for (const q of spec.queries.slice(1)) reqs.push([q, 1]);
    const docs = await Promise.all(reqs.map(([q, page]) =>
      kakaoGet(`${KEYWORD_URL}?query=${encodeURIComponent(q)}&x=${lng}&y=${lat}&radius=${radius}&sort=distance&size=15&page=${page}`, key, fetchImpl)
    ));
    for (const data of docs) collect(data);
    return out.sort((a, b) => a.distance - b.distance);
  }
  const base = spec.kind === "category"
    ? `${CATEGORY_URL}?${spec.params}`
    : `${KEYWORD_URL}?query=${encodeURIComponent(spec.query)}`;
  for (let page = 1; page <= 3; page++) {
    const url = `${base}&x=${lng}&y=${lat}&radius=${radius}&sort=distance&size=15&page=${page}`;
    const data = await kakaoGet(url, key, fetchImpl);
    collect(data);
    if (!data.meta || data.meta.is_end) break;
  }
  return out;
}

/** 약국 전용 호출(하위 호환). */
export function findPharmacies({ lat, lng, radius, key, fetchImpl = fetch }) {
  return findPlaces({ lat, lng, radius, type: "pharmacy", key, fetchImpl });
}

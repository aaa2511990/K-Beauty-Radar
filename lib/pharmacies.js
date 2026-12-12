// 카카오 로컬 API로 주변 매장을 찾는다. REST 키는 서버 환경변수에만 둔다.
// 문서: https://developers.kakao.com/docs/latest/ko/local/dev-guide
//  - 약국: 카테고리 검색(PM9)
//  - 올리브영·다이소: 키워드 검색(브랜드명이 상호에 들어가는 매장만 남긴다)
//  - 백화점: 카카오에 백화점 카테고리 코드가 없고 키워드 검색은 가까운 매장 안에서
//    입점 브랜드 매장이 먼저 차지해 명동·강남·잠실에서 0곳이 나왔다(v14까지).
//    그래서 카카오 API에서 확인한 전국 주요 백화점 좌표 고정목록(data/department-stores.json)을 두고
//    요청 좌표에서 하버사인 거리로 걸러 가까운 순으로 내려준다. 카카오 호출·REST 키가 필요 없다.
//  - 전국 검색: q(지역·역·주소)를 키워드 → 주소 검색 순으로 좌표로 바꾼다(geocode)

import { createRequire } from "node:module";

export const RADII = [500, 1000, 2000, 3000];
// 백화점은 매장이 드물어 5km까지 허용(v16: 강남역 → 현대 무역센터점 약 3.2km). 고정목록이라 카카오 호출 없음
export const DEPARTMENT_RADII = [...RADII, 5000];
export const PLACE_TYPES = ["pharmacy", "oliveyoung", "daiso", "department"];
export const MAX_QUERY_LEN = 60;

const CATEGORY_URL = "https://dapi.kakao.com/v2/local/search/category.json";
const KEYWORD_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";
const ADDRESS_URL = "https://dapi.kakao.com/v2/local/search/address.json";

// v15: 백화점 고정목록. 2026-12-12 카카오 로컬 키워드 검색 응답(place_name·road_address_name·x·y·place_url)으로
// 확인한 본 매장만 넣는다(입점 브랜드·주차장·별관·아울렛 제외). 좌표를 추정한 값은 없다.
const requireJson = createRequire(import.meta.url);
const DEPARTMENT_DATA = requireJson("../data/department-stores.json");
export const DEPARTMENT_STORES = Object.freeze((DEPARTMENT_DATA.stores || []).map(s => Object.freeze({
  id: String(s.id),
  name: String(s.name),
  nameEn: String(s.nameEn || ""),
  brand: String(s.brand || ""),
  region: String(s.region || ""),
  address: String(s.address || ""),
  phone: String(s.phone || ""),
  lat: Number(s.lat),
  lng: Number(s.lng),
  placeUrl: String(s.placeUrl || "")
})));

// 키워드 검색은 상호가 브랜드명으로 시작하는 매장만 남긴다
// (예: "다이소" 검색에 섞이는 무관한 점포, "하파크리스틴 올리브영센트럴명동타운점" 같은 입점 매장 제외).
const SEARCH = {
  pharmacy: { kind: "category", params: "category_group_code=PM9" },
  oliveyoung: { kind: "keyword", query: "올리브영", must: /^\s*올리브영/ },
  daiso: { kind: "keyword", query: "다이소", must: /^\s*다이소/ }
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
  const type = normalizeType(q.type);
  if (!type) return null;
  if (!(type === "department" ? DEPARTMENT_RADII : RADII).includes(radius)) return null;
  return { lat: round5(lat), lng: round5(lng), radius, type };
}

/** 전국 검색어(q). 공백 정리 후 1~60자만 통과. */
export function parseSearchTerm(raw) {
  const s = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!s || s.length > MAX_QUERY_LEN) return null;
  return s;
}

function round5(n) { return Math.round(n * 1e5) / 1e5; }

const EARTH_R = 6371000;
/** 두 좌표 사이 거리(미터). 하버사인. */
export function haversineMeters(lat1, lng1, lat2, lng2) {
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * 고정목록에서 요청 좌표 기준 radius(m) 안의 백화점을 가까운 순으로 고른다.
 * 카카오 API를 부르지 않으므로 키가 없어도 동작한다.
 */
export function findDepartmentStores({ lat, lng, radius, stores = DEPARTMENT_STORES }) {
  const out = [];
  for (const s of stores) {
    if (!Number.isFinite(s.lat) || !Number.isFinite(s.lng)) continue;
    const meters = haversineMeters(lat, lng, s.lat, s.lng);
    if (meters > radius) continue;
    out.push({
      id: s.id,
      type: "department",
      name: s.name,
      nameEn: s.nameEn,
      address: s.address,
      phone: s.phone,
      lat: s.lat,
      lng: s.lng,
      distance: Math.round(meters),
      placeUrl: s.placeUrl,
      url: s.placeUrl            // 기존 클라이언트(p.url) 호환
    });
  }
  return out.sort((a, b) => a.distance - b.distance);
}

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
  // 백화점은 고정목록에서 거리로 고른다(카카오 호출 없음 → REST 키 불필요).
  if (type === "department") return findDepartmentStores({ lat, lng, radius });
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

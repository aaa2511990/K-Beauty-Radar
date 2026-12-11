// 카카오 로컬 API로 주변 매장을 찾는다. REST 키는 서버 환경변수에만 둔다.
// 문서: https://developers.kakao.com/docs/latest/ko/local/dev-guide
//  - 약국: 카테고리 검색(PM9)
//  - 올리브영·다이소: 키워드 검색(브랜드명이 상호에 들어가는 매장만 남긴다)

export const RADII = [500, 1000];
export const PLACE_TYPES = ["pharmacy", "oliveyoung", "daiso"];

const CATEGORY_URL = "https://dapi.kakao.com/v2/local/search/category.json";
const KEYWORD_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";

// 키워드 검색은 상호가 브랜드명으로 시작하는 매장만 남긴다
// (예: "다이소" 검색에 섞이는 무관한 점포, "하파크리스틴 올리브영센트럴명동타운점" 같은 입점 매장 제외).
const SEARCH = {
  pharmacy: { kind: "category", params: "category_group_code=PM9" },
  oliveyoung: { kind: "keyword", query: "올리브영", must: /^\s*올리브영/ },
  daiso: { kind: "keyword", query: "다이소", must: /^\s*다이소/ }
};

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
  return { lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, radius, type };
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
  const base = spec.kind === "category"
    ? `${CATEGORY_URL}?${spec.params}`
    : `${KEYWORD_URL}?query=${encodeURIComponent(spec.query)}`;
  const out = [];
  for (let page = 1; page <= 3; page++) {
    const url = `${base}&x=${lng}&y=${lat}&radius=${radius}&sort=distance&size=15&page=${page}`;
    let res;
    try {
      res = await fetchImpl(url, { headers: { Authorization: `KakaoAK ${key}` }, signal: AbortSignal.timeout(8000) });
    } catch (e) {
      throw new PharmacyError("upstream", e && e.message);
    }
    if (!res.ok) throw new PharmacyError("upstream", `kakao ${res.status}`);
    const data = await res.json();
    out.push(...(data.documents || [])
      .filter(d => (spec.must ? spec.must.test(String(d.place_name || "")) : true))
      .map(d => mapDoc(d, type))
      .filter(p => p.id && Number.isFinite(p.lat) && Number.isFinite(p.lng)));
    if (!data.meta || data.meta.is_end) break;
  }
  return out;
}

/** 약국 전용 호출(하위 호환). */
export function findPharmacies({ lat, lng, radius, key, fetchImpl = fetch }) {
  return findPlaces({ lat, lng, radius, type: "pharmacy", key, fetchImpl });
}

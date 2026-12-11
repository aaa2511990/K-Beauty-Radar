// 카카오 로컬 API(카테고리 검색 PM9 = 약국)로 주변 약국을 찾는다. REST 키는 서버 환경변수에만 둔다.
// 문서: https://developers.kakao.com/docs/latest/ko/local/dev-guide#search-by-category

export const RADII = [500, 1000];
const KAKAO_URL = "https://dapi.kakao.com/v2/local/search/category.json";

export class PharmacyError extends Error {
  constructor(code, detail) { super(detail || code); this.code = code; } // bad_request | not_configured | upstream
}

export function parseQuery(q) {
  const lat = Number(q.lat), lng = Number(q.lng);
  const radius = Number(q.radius || 1000);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (!RADII.includes(radius)) return null;
  return { lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, radius };
}

export function mapDoc(d) {
  return {
    id: String(d.id),
    name: String(d.place_name || "").slice(0, 80),
    address: String(d.road_address_name || d.address_name || "").slice(0, 120),
    phone: String(d.phone || "").slice(0, 30),
    lat: Number(d.y),
    lng: Number(d.x),
    distance: Number(d.distance) || 0,
    url: /^https?:\/\/place\.map\.kakao\.com\//.test(d.place_url || "") ? d.place_url : ""
  };
}

/** @param {{lat:number,lng:number,radius:number,key:string,fetchImpl?:typeof fetch}} p */
export async function findPharmacies({ lat, lng, radius, key, fetchImpl = fetch }) {
  if (!key) throw new PharmacyError("not_configured");
  const out = [];
  for (let page = 1; page <= 3; page++) {
    const url = `${KAKAO_URL}?category_group_code=PM9&x=${lng}&y=${lat}&radius=${radius}&sort=distance&size=15&page=${page}`;
    let res;
    try {
      res = await fetchImpl(url, { headers: { Authorization: `KakaoAK ${key}` }, signal: AbortSignal.timeout(8000) });
    } catch (e) {
      throw new PharmacyError("upstream", e && e.message);
    }
    if (!res.ok) throw new PharmacyError("upstream", `kakao ${res.status}`);
    const data = await res.json();
    out.push(...(data.documents || []).map(mapDoc).filter(p => p.id && Number.isFinite(p.lat) && Number.isFinite(p.lng)));
    if (!data.meta || data.meta.is_end) break;
  }
  return out;
}

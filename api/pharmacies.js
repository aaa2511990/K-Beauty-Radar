import { findPlaces, parseQuery, PharmacyError } from "../lib/pharmacies.js";
import { sendJson, methodGuard } from "../lib/http.js";

// 로컬 개발용 목 데이터(명동역 주변 가상 매장). --mock 이고 키가 없을 때만 쓴다.
const MOCK = [
  { id: "mock-1", type: "pharmacy", name: "명동 온누리약국 (MOCK)", address: "서울 중구 명동길 1", phone: "", lat: 37.5636, lng: 126.9850, distance: 120, url: "" },
  { id: "mock-2", type: "pharmacy", name: "명동 중앙약국 (MOCK)", address: "서울 중구 명동8길 2", phone: "", lat: 37.5622, lng: 126.9862, distance: 260, url: "" },
  { id: "mock-3", type: "pharmacy", name: "을지로 건강약국 (MOCK)", address: "서울 중구 을지로 3", phone: "", lat: 37.5660, lng: 126.9840, distance: 480, url: "" },
  { id: "mock-4", type: "pharmacy", name: "회현 미소약국 (MOCK)", address: "서울 중구 회현동 4", phone: "", lat: 37.5590, lng: 126.9800, distance: 820, url: "" },
  { id: "mock-5", type: "oliveyoung", name: "올리브영 명동 본점 (MOCK)", address: "서울 중구 명동길 5", phone: "", lat: 37.5639, lng: 126.9846, distance: 150, url: "" },
  { id: "mock-6", type: "oliveyoung", name: "올리브영 명동 중앙점 (MOCK)", address: "서울 중구 명동8길 7", phone: "", lat: 37.5628, lng: 126.9852, distance: 310, url: "" },
  { id: "mock-7", type: "daiso", name: "다이소 명동역점 (MOCK)", address: "서울 중구 명동길 10", phone: "", lat: 37.5645, lng: 126.9860, distance: 210, url: "" },
  { id: "mock-8", type: "daiso", name: "다이소 을지로점 (MOCK)", address: "서울 중구 을지로 12", phone: "", lat: 37.5662, lng: 126.9830, distance: 640, url: "" }
];

export function makeHandler({ key = process.env.KAKAO_REST_KEY, fetchImpl, mock = false } = {}) {
  return async function handler(req, res) {
    if (!methodGuard(req, res, "GET")) return;
    const q = parseQuery(req.query || {});
    if (!q) return sendJson(res, 400, { ok: false, error: "bad_request" });
    if (!key && mock) {
      const places = MOCK.filter(p => p.distance <= q.radius && (q.type === "pharmacy" ? p.type === "pharmacy" : p.type === q.type));
      return sendJson(res, 200, { ok: true, type: q.type, places, pharmacies: places });
    }
    try {
      const places = await findPlaces({ ...q, key, fetchImpl });
      res.setHeader("Cache-Control", "public, max-age=300");
      // places(새 이름) + pharmacies(기존 클라이언트 호환)를 같이 내려준다.
      return sendJson(res, 200, { ok: true, type: q.type, places, pharmacies: places });
    } catch (e) {
      if (e instanceof PharmacyError && e.code === "not_configured") return sendJson(res, 503, { ok: false, error: "not_configured" });
      console.error("places error:", e.message);
      return sendJson(res, 502, { ok: false, error: "upstream" });
    }
  };
}

export default makeHandler();

import { findPharmacies, parseQuery, PharmacyError } from "../lib/pharmacies.js";
import { sendJson, methodGuard } from "../lib/http.js";

// 로컬 개발용 목 데이터(명동역 주변 가상 약국). --mock 이고 키가 없을 때만 쓴다.
const MOCK = [
  { id: "mock-1", name: "명동 온누리약국 (MOCK)", address: "서울 중구 명동길 1", phone: "", lat: 37.5636, lng: 126.9850, distance: 120, url: "" },
  { id: "mock-2", name: "명동 중앙약국 (MOCK)", address: "서울 중구 명동8길 2", phone: "", lat: 37.5622, lng: 126.9862, distance: 260, url: "" },
  { id: "mock-3", name: "을지로 건강약국 (MOCK)", address: "서울 중구 을지로 3", phone: "", lat: 37.5660, lng: 126.9840, distance: 480, url: "" },
  { id: "mock-4", name: "회현 미소약국 (MOCK)", address: "서울 중구 회현동 4", phone: "", lat: 37.5590, lng: 126.9800, distance: 820, url: "" }
];

export function makeHandler({ key = process.env.KAKAO_REST_KEY, fetchImpl, mock = false } = {}) {
  return async function handler(req, res) {
    if (!methodGuard(req, res, "GET")) return;
    const q = parseQuery(req.query || {});
    if (!q) return sendJson(res, 400, { ok: false, error: "bad_request" });
    if (!key && mock) return sendJson(res, 200, { ok: true, pharmacies: MOCK.filter(p => p.distance <= q.radius) });
    try {
      const pharmacies = await findPharmacies({ ...q, key, fetchImpl });
      res.setHeader("Cache-Control", "public, max-age=300");
      return sendJson(res, 200, { ok: true, pharmacies });
    } catch (e) {
      if (e instanceof PharmacyError && e.code === "not_configured") return sendJson(res, 503, { ok: false, error: "not_configured" });
      console.error("pharmacies error:", e.message);
      return sendJson(res, 502, { ok: false, error: "upstream" });
    }
  };
}

export default makeHandler();

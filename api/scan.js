import Anthropic from "@anthropic-ai/sdk";
import { scanImage, ScanError } from "../lib/scan.js";
import { sendJson, readBody, methodGuard, makeRateLimiter, clientIp } from "../lib/http.js";

let client;
function getClient() {
  // 키는 서버리스 환경변수(ANTHROPIC_API_KEY)에서만 읽는다.
  if (!client) client = new Anthropic({ timeout: 50_000, maxRetries: 1 });
  return client;
}

// 같은 IP 분당 6회 초과 차단 (비용 방어). 실패 응답이므로 클라이언트 무료 횟수는 차감되지 않는다.
// v21: 키가 없으면 Anthropic을 부르지 않고 503 no_key → 화면이 브라우저 무료 OCR로 바꾼다.
//      테스트·목 서버처럼 클라이언트를 따로 넘기면 키 검사를 하지 않는다.
export function makeHandler(clientFactory = getClient, limiter = makeRateLimiter({ limit: 6, windowMs: 60_000 }),
  hasKey = () => clientFactory !== getClient || !!process.env.ANTHROPIC_API_KEY) {
  return async function handler(req, res) {
    if (!methodGuard(req, res, "POST")) return;
    if (!hasKey()) return sendJson(res, 503, { ok: false, error: "no_key" });
    if (!limiter(clientIp(req))) return sendJson(res, 429, { ok: false, error: "rate_limited" });
    const body = readBody(req);
    if (!body) return sendJson(res, 400, { ok: false, error: "bad_request" });
    try {
      const result = await scanImage({ client: clientFactory(), image: body.image, lang: body.lang });
      return sendJson(res, 200, result);
    } catch (err) {
      if (err instanceof ScanError) {
        if (err.code === "bad_image") return sendJson(res, 400, { ok: false, error: "bad_image" });
        if (err.code === "unreadable") return sendJson(res, 422, { ok: false, error: "unreadable" });
        console.error("scan upstream error:", err.message);
        return sendJson(res, 502, { ok: false, error: "upstream" });
      }
      console.error("scan error:", err);
      return sendJson(res, 500, { ok: false, error: "server" });
    }
  };
}

export default makeHandler();

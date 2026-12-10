import Anthropic from "@anthropic-ai/sdk";
import { scanImage, ScanError } from "../lib/scan.js";
import { sendJson, readBody, methodGuard } from "../lib/http.js";

let client;
function getClient() {
  // 키는 서버리스 환경변수(ANTHROPIC_API_KEY)에서만 읽는다.
  if (!client) client = new Anthropic({ timeout: 50_000, maxRetries: 1 });
  return client;
}

export function makeHandler(clientFactory = getClient) {
  return async function handler(req, res) {
    if (!methodGuard(req, res, "POST")) return;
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

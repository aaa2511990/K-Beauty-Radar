import { analyzeText } from "../lib/scan.js";
import { sendJson, readBody, methodGuard } from "../lib/http.js";

export default function handler(req, res) {
  if (!methodGuard(req, res, "POST")) return;
  const body = readBody(req);
  if (!body || typeof body.text !== "string") return sendJson(res, 400, { ok: false, error: "bad_request" });
  return sendJson(res, 200, analyzeText({ text: body.text, lang: body.lang }));
}

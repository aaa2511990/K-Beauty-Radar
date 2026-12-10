export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/** Vercel은 JSON 본문을 req.body로 파싱해 준다. 문자열로 올 때도 대비. */
export function readBody(req) {
  const b = req.body;
  if (b && typeof b === "object") return b;
  if (typeof b === "string") {
    try { return JSON.parse(b); } catch { return null; }
  }
  return null;
}

export function methodGuard(req, res, method) {
  if (req.method !== method) {
    res.setHeader("Allow", method);
    sendJson(res, 405, { ok: false, error: "method_not_allowed" });
    return false;
  }
  return true;
}

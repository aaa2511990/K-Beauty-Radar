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

/**
 * 간단한 IP별 분당 호출 상한 (서버리스 인스턴스 메모리 기준, 최선 노력).
 * 정확한 일일 쿼터가 아니라 과다 호출(스크립트 남용) 차단용이다. 일일 쿼터는 클라이언트(kbr_scan_quota)가 담당.
 */
export function makeRateLimiter({ limit, windowMs, now = () => Date.now(), maxKeys = 5000 }) {
  const hits = new Map(); // key -> [timestamps]
  return function allow(key) {
    const t = now();
    const recent = (hits.get(key) || []).filter(x => t - x < windowMs);
    if (recent.length >= limit) { hits.set(key, recent); return false; }
    recent.push(t);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > maxKeys) hits.delete(hits.keys().next().value);
    return true;
  };
}

export function clientIp(req) {
  const xff = req.headers && req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff) return xff.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

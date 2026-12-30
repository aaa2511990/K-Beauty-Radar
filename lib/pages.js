import { sendJson } from "./http.js";

export function pages(handler) {
  return async ({ request }) => {
    const headers = new Headers({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(self), geolocation=(self)"
    });
    let body;
    const res = {
      statusCode: 200,
      setHeader(key, value) { headers.set(key, value); },
      end(value) { body = value; }
    };
    try {
      const incoming = Object.fromEntries(request.headers);
      incoming["x-forwarded-for"] = request.headers.get("CF-Connecting-IP") || "";
      await handler({
        method: request.method,
        headers: incoming,
        query: Object.fromEntries(new URL(request.url).searchParams),
        body: request.method === "POST" ? await request.text() : undefined
      }, res);
    } catch {
      sendJson(res, 500, { ok: false, error: "server" });
    }
    return new Response(request.method === "HEAD" ? null : body, { status: res.statusCode, headers });
  };
}

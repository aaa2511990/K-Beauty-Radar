import { sendJson } from "./http.js";

class PayloadTooLarge extends Error {}

// Count streamed bytes too: Content-Length may be absent or inaccurate.
async function readLimited(request, limit) {
  if (Number(request.headers.get("content-length")) > limit) throw new PayloadTooLarge();
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > limit) {
        reader.cancel().catch(() => {});
        throw new PayloadTooLarge();
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export function pages(handler, limit) {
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
        body: request.method === "POST" ? await readLimited(request, limit) : undefined
      }, res);
    } catch (error) {
      if (error instanceof PayloadTooLarge) {
        sendJson(res, 413, { ok: false, error: "payload_too_large" });
      } else {
        sendJson(res, 500, { ok: false, error: "server" });
      }
    }
    return new Response(request.method === "HEAD" ? null : body, { status: res.statusCode, headers });
  };
}

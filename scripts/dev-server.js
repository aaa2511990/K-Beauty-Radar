// 로컬 개발 서버: index.html + /api/* 핸들러를 Vercel과 같은 형태(req.body 파싱)로 띄운다.
//   node scripts/dev-server.js            # 실제 API (ANTHROPIC_API_KEY 필요)
//   node scripts/dev-server.js --mock   # 비전 API 대신 고정 응답(스테로이드 연고) 사용
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* .env 없으면 무시 */ }
const MOCK = process.argv.includes("--mock") || !!process.env.SCAN_MOCK;
const PORT = Number(process.env.PORT || 8000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

const mockClient = {
  beta: { messages: { create: async () => ({
    stop_reason: "end_turn",
    content: [{ type: "text", text: JSON.stringify({
      readable: true,
      raw_text_ko: "유효성분: 히드로코르티손아세테이트 10mg\n첨가제: 백색바셀린, 유동파라핀, 세틸알코올",
      ingredients: [
        { ko: "히드로코르티손아세테이트", en: "Hydrocortisone acetate", translated: "Hydrocortisone acetate", risks: ["steroid"] },
        { ko: "백색바셀린", en: "White petrolatum", translated: "White petrolatum", risks: [] },
        { ko: "유동파라핀", en: "Liquid paraffin", translated: "Liquid paraffin", risks: [] },
        { ko: "세틸알코올", en: "Cetyl alcohol", translated: "Cetyl alcohol", risks: [] }
      ]
    }) }]
  }) } }
};

async function loadHandler(name) {
  const file = path.join(root, "api", `${name}.js`);
  if (!/^[a-z-]+$/.test(name) || !fs.existsSync(file)) return null;
  const mod = await import(pathToFileURL(file).href);
  if (name === "scan" && MOCK) return mod.makeHandler(() => mockClient);
  if (name === "pharmacies" && MOCK) return mod.makeHandler({ mock: true });
  return mod.default;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api/")) {
    const handler = await loadHandler(url.pathname.slice(5));
    if (!handler) { res.statusCode = 404; return res.end(JSON.stringify({ ok: false, error: "not_found" })); }
    const bufs = [];
    for await (const chunk of req) bufs.push(chunk);
    const raw = Buffer.concat(bufs).toString("utf8");
    req.query = Object.fromEntries(url.searchParams);
    if (raw && (req.headers["content-type"] || "").includes("application/json")) {
      try { req.body = JSON.parse(raw); } catch { req.body = raw; }
    }
    try { return await handler(req, res); }
    catch (e) { console.error(e); res.statusCode = 500; return res.end("{}"); }
  }
  let rel = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
  // 정적 가이드 페이지(/en/.../)는 폴더의 index.html을 서빙한다 (Vercel과 같은 동작)
  if (rel.endsWith("/")) rel += "index.html";
  else if (fs.existsSync(path.join(root, rel)) && fs.statSync(path.join(root, rel)).isDirectory()) rel = `${rel}/index.html`;
  const file = path.join(root, rel);
  if (!file.startsWith(root) || rel.startsWith(".") || rel.includes("node_modules") || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.statusCode = 404; return res.end("Not found");
  }
  res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`KBeauty Radar dev server: http://localhost:${PORT}${MOCK ? " (scan mock)" : ""}`));

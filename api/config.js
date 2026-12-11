import { sendJson, methodGuard } from "../lib/http.js";

// 브라우저에 공개해도 되는 값만 내려준다.
//  - KAKAO_JS_KEY: 카카오 JavaScript 키 (카카오 개발자 콘솔에서 허용 도메인으로 제한됨)
//  - SUPABASE_URL / SUPABASE_ANON_KEY: anon 키는 RLS로 보호되는 공개 키
// REST 키·서비스 롤 키·ANTHROPIC_API_KEY는 절대 여기에 넣지 않는다.
export default function handler(req, res) {
  if (!methodGuard(req, res, "GET")) return;
  sendJson(res, 200, {
    ok: true,
    kakaoJsKey: process.env.KAKAO_JS_KEY || "",
    supabaseUrl: (process.env.SUPABASE_URL || "").replace(/\/+$/, ""),
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ""
  });
}

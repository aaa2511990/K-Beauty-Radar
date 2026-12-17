// v29 (2026-12-17): 비공개 제품 요청함 — 서버 쪽 검증·IP 해시
//  - 앱(js/05-pure.js productRequestCheck)과 같은 규칙이다. 한쪽을 고치면 다른 쪽도 같이 고친다
//    (test/product-request.test.js가 두 구현에 같은 사례를 넣어 결과가 같은지 검사한다).
//  - 받는 것: 제품 이름 1줄(1~100자) + 화면 언어. 이메일·연락처·피부 고민은 받지 않는다.
//  - IP는 원문을 저장하지 않고 소금(salt)을 섞어 SHA-256 해시로만 남긴다(하루 횟수 세는 용도).
import { createHash } from "node:crypto";

export const REQUEST_MAX = 100;
export const REQUEST_LANGS = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"];

// 링크·주소는 받지 않는다(광고·스팸 방지). 앱도 같은 정규식으로 먼저 막는다.
const LINK_RE = /(https?:\/\/|ftp:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|co|kr|io|ly|me|app|shop|store|info|biz|xyz)\b|@[a-z0-9._-]+\.[a-z]{2,})/i;

/** 제품 이름 1줄 검증: 공백·제어문자 정리 → 1~100자 → 링크 금지 */
export function requestTextCheck(raw) {
  const text = String(raw == null ? "" : raw)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return { ok: false, why: "empty" };
  if (text.length > REQUEST_MAX) return { ok: false, why: "too_long", text };
  if (LINK_RE.test(text)) return { ok: false, why: "link", text };
  return { ok: true, text };
}

/** 화면 언어는 앱이 쓰는 7개 국어만 받는다(모르는 값은 en). */
export function cleanRequestLang(v) {
  const s = String(v == null ? "" : v);
  return REQUEST_LANGS.includes(s) ? s : "en";
}

/** IP 원문 대신 해시만 저장한다. 소금은 Vercel 환경변수 PRODUCT_REQUEST_IP_SALT(없으면 고정 기본값). */
export function hashClientIp(ip, salt) {
  const s = salt == null ? (process.env.PRODUCT_REQUEST_IP_SALT || "kbr-v29") : salt;
  return createHash("sha256").update(`${s}:${String(ip || "unknown")}`).digest("hex");
}

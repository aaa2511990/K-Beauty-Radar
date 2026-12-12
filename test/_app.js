// 테스트 공용: 화면 코드를 index.html + css/app.css + js/*.js 에서 읽는다.
//  - html: index.html 마크업 + css/app.css (마크업 id·CSS 규칙 검사용)
//  - script: index.html의 <script src="./js/…"> 순서대로 이어 붙인 앱 코드 (브라우저 실행 순서와 같음)
import fs from "node:fs";

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

const markup = read("index.html");
const css = read("css/app.css");

export const scriptFiles = [...markup.matchAll(/<script src="\.\/(js\/[^"]+\.js)"><\/script>/g)].map(m => m[1]);
if (!scriptFiles.length) throw new Error("index.html에서 <script src=\"./js/…\">를 찾지 못했다");

export const html = markup + "\n" + css;
export const script = scriptFiles.map(read).join("\n");

// 순수 함수 블록(js/05-pure.js의 userCountry() ~ 파일 끝). 예전 index.html의 "userCountry() ~ renderModalActions 직전" 구간과 같다.
const pure = read("js/05-pure.js");
export const pureBlock = pure.slice(pure.indexOf("function userCountry()"));

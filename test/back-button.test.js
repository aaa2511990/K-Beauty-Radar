// v22 — 휴대폰 뒤로가기: 한 번에 한 단계, 홈에서는 두 번 연속 눌러야 종료
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { LANG_CODES } from "../lib/ingredients.js";
import { script, pureBlock } from "./_app.js";

const ctx = { navigator: { languages: ["en-US"] } };
vm.runInNewContext(pureBlock + "\n;Object.assign(globalThis, { backAction, BACK_EXIT_MS });", ctx);

test("backAction: 팝업 닫기 → 다른 탭이면 홈 → 홈에서 첫 번째는 안내 → 2초 안에 두 번째면 종료", () => {
  assert.equal(ctx.backAction({ overlayOpen: true, tab: "price" }), "close", "팝업이 먼저");
  assert.equal(ctx.backAction({ overlayOpen: false, tab: "price" }), "home");
  assert.equal(ctx.backAction({ tab: "home", lastBackAt: 0, now: 5000 }), "warn");
  assert.equal(ctx.backAction({ tab: "home", lastBackAt: 5000, now: 6500 }), "exit");
  assert.equal(ctx.backAction({ tab: "home", lastBackAt: 5000, now: 5000 + ctx.BACK_EXIT_MS + 1 }), "warn", "너무 늦으면 다시 안내");
  assert.equal(ctx.backAction(), "warn");
});

test("화면: 팝업이 열리면 history에 한 칸, 뒤로가기는 맨 위 팝업만 닫는다", () => {
  assert.match(script, /history\.replaceState\(\{ kbr: "base" \}, ""\)/);
  assert.match(script, /history\.pushState\(\{ kbr: "guard" \}, ""\)/);
  assert.match(script, /history\.pushState\(\{ kbr: "overlay" \}, ""\)/);
  assert.match(script, /window\.addEventListener\("popstate"/);
  assert.match(script, /if \(!backNav\.closingByBack\) \{ backNav\.skipPop\+\+; history\.back\(\); \}/, "✕로 닫으면 쌓은 칸을 되돌린다");
  for (const id of ["card-modal", "filter-sheet", "bc-modal", "list-modal", "cmp-modal", "sale-modal", "lang-modal"]) {
    assert.ok(script.includes(`["${id}"`), id);
  }
  assert.match(script, /\["bc-modal", \(\) => closeBarcode\(\)\]/, "바코드 카메라는 끄면서 닫는다");
  assert.match(script, /id === "lang-modal" && !state\.lang/, "첫 실행 언어 선택은 뒤로가기로 닫지 않는다");
  assert.match(script, /toast\(t\(\)\.backExit\)/);
});

test("v22 문구는 7개 국어", () => {
  const s = script.indexOf("const UI_V22 = ");
  const e = script.indexOf("for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V22", s);
  const V = vm.runInNewContext(`(${script.slice(script.indexOf("{", s), script.lastIndexOf("};", e) + 1)})`);
  for (const l of LANG_CODES) assert.ok(V[l] && V[l].backExit && V[l].backExit.trim(), l);
});

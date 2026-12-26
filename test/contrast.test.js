// v34 ④ 대비: 색이 있는 바탕 위 글자가 라이트·다크 모두 WCAG AA(4.5:1) 이상인지
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { script } from "./_app.js";

const css = readFileSync(new URL("../css/app.css", import.meta.url), "utf8");
const lum = hex => {
  const n = hex.replace("#", "");
  return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const firstVar = (block, name) => (block.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`)) || [])[1];
const light = css.slice(0, css.indexOf("@media (prefers-color-scheme: dark)"));
const darkStart = css.indexOf("@media (prefers-color-scheme: dark)");
const dark = css.slice(darkStart, css.indexOf("}\n}", darkStart));

test("v34 ④ 라이트: 흰 글자/진한 빨강 글자 대비 4.5:1 이상", () => {
  const ink = (css.match(/--accent-ink:\s*(#[0-9A-Fa-f]{6})/) || [])[1];
  assert.ok(ratio(ink, firstVar(light, "--accent-soft")) >= 4.5);
  assert.ok(ratio("#FFFFFF", firstVar(light, "--brand")) >= 4.5);
  assert.ok(ratio("#FFFFFF", firstVar(light, "--accent")) >= 4.5);
  assert.ok(ratio("#FFFFFF", firstVar(light, "--warn")) >= 4.5);
});

test("v34 ④ 다크: 밝은 바탕 위 어두운 글자 대비 4.5:1 이상", () => {
  const pick = n => (css.match(new RegExp(`dark\\)\\s*{\\s*:root\\s*{[^}]*${n}:\\s*(#[0-9A-Fa-f]{6})`)) || [])[1];
  assert.ok(ratio(pick("--on-brand"), firstVar(dark, "--brand")) >= 4.5);
  assert.ok(ratio(pick("--on-accent"), firstVar(dark, "--accent")) >= 4.5);
  assert.ok(ratio(pick("--on-warn"), firstVar(dark, "--warn")) >= 4.5);
  assert.ok(ratio(firstVar(dark, "--accent"), firstVar(dark, "--accent-soft")) >= 4.5);
});

test("v34 ④ 색 바탕 버튼·배지는 #fff 대신 on-* 변수를 쓴다", () => {
  const tail = css.slice(css.indexOf("v34 ④ 대비 보정"));
  for (const sel of [".chip.active", ".btn-primary", ".sale-flag", ".tax-badge", ".mini-btn.on", ".filter-count"]) {
    assert.ok(tail.includes(sel), sel);
  }
  assert.match(tail, /\.tag\.hot[^{]*\{\s*color:\s*var\(--accent-ink\)/);
});

test("v34 ④ 행사 줄: 마감 문구가 제목 앞에 와서 360px 말줄임에 잘리지 않는다", () => {
  assert.match(script, /<span class="sale-dday-inline">\$\{esc\(dd\.text\)\}<\/span> · ` : ""\}\$\{esc\(title\)\}/);
});

// 파일 분리 구조 검증: index.html이 js/*.js를 빠짐없이, 정해진 순서로 로드하는지
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scriptFiles, script } from "./_app.js";

test("js 폴더의 모든 파일을 index.html이 한 번씩 로드한다", () => {
  const onDisk = fs.readdirSync(new URL("../js/", import.meta.url)).filter(f => f.endsWith(".js")).map(f => `js/${f}`).sort();
  assert.deepEqual([...scriptFiles].sort(), onDisk);
  assert.equal(new Set(scriptFiles).size, scriptFiles.length);
});

test("로드 순서: 문구·데이터 → 순수 함수 → state(10-core) → … → 이벤트·초기화(맨 끝)", () => {
  const i = f => scriptFiles.indexOf(`js/${f}`);
  // 10-core.js의 state 초기값이 defaultGuideTab()(05-pure.js)을 로드 즉시 부른다
  assert.ok(i("05-pure.js") < i("10-core.js"));
  assert.ok(i("01-i18n.js") < i("03-i18n-features.js"), "UI 위에 기능별 문구를 합친다");
  assert.equal(scriptFiles.at(-1), "js/90-events-init.js");
});

test("인라인 <script>나 <style>이 index.html에 다시 생기지 않았다", () => {
  const markup = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.doesNotMatch(markup, /<script>(?!\s*<\/script>)/);
  assert.doesNotMatch(markup, /<style>/);
  assert.match(markup, /<link rel="stylesheet" href="\.\/css\/app\.css"/);
  assert.ok(script.includes("function defaultGuideTab("));
});

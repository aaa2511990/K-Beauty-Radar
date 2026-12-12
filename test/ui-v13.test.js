// v13: 배포 확인 중 찾은 수정 — 약국 탭 빈 검색 안내, 찜 목록 화장품 버튼 문구
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("약국 탭: 검색 결과가 없으면 안내와 올영 탭 이동 버튼을 보여 준다", () => {
  const js = read("js/40-sale-compare-share.js");
  assert.match(js, /if \(!list\.length\)/);
  assert.match(js, /d\.pharmNoMatch\.replace\("\{q\}"/);
  assert.match(js, /setGuideTab\("oliveyoung"\)/);
});

test("찜 목록: 화장품은 '약사에게 보여주기' 대신 '자세히 보기'", () => {
  const js = read("js/40-sale-compare-share.js");
  assert.match(js, /item\.kind === "beauty" \? esc\(d\.detailBtn\)/);
});

test("새 문구 3개가 7개 언어에 모두 있다", () => {
  const src = read("js/03-i18n-features.js");
  const block = src.slice(src.indexOf("const UI_V12 = {"));
  for (const k of ["detailBtn", "pharmNoMatch", "pharmNoMatchBtn"]) {
    const n = (block.match(new RegExp(`"${k}":`, "g")) || []).length;
    assert.strictEqual(n, 7, k);
  }
  assert.ok((block.match(/\{q\}/g) || []).length >= 7);
});

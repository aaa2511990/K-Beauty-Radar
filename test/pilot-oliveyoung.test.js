// data/pilot-oliveyoung.json — 파일럿 4종 검수 기록(PR #34) 회귀 테스트
// goodsNo 형식·URL 일치·중복, 필드별 검수 근거(PASS/HOLD/FAIL), 아누아 국내/미국 SKU 분리·가격 보류
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const data = JSON.parse(fs.readFileSync(new URL("../data/pilot-oliveyoung.json", import.meta.url), "utf8"));
const items = data.items;
const OY = /^https:\/\/www\.oliveyoung\.co\.kr\/store\/goods\/getGoodsDetail\.do\?goodsNo=(A\d{12})$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ["PASS", "HOLD", "FAIL"];
const DATA_FIELDS = ["goodsNo", "volumeMl", "quantity", "priceKrw", "startingPriceKrw", "krName", "nameEn"];
const byId = Object.fromEntries(items.map(i => [i.id, i]));

test("pilot: id 중복 없음, 파일 확인일 형식", () => {
  assert.match(data.checkedAt, DATE);
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
});

test("pilot: 올리브영 품목은 goodsNo 형식·URL 상품번호 일치·중복 없음", () => {
  const oy = items.filter(i => i.store === "oliveyoung");
  assert.equal(oy.length, 4);
  for (const it of oy) {
    assert.match(it.goodsNo, /^A\d{12}$/, it.id);
    const m = it.url.match(OY);
    assert.ok(m, `${it.id}: 올리브영 상세 URL 형식`);
    assert.equal(m[1], it.goodsNo, `${it.id}: URL과 goodsNo 불일치`);
    assert.equal(it.market, "KR");
  }
  assert.equal(new Set(oy.map(i => i.goodsNo)).size, oy.length);
});

test("pilot: 방 검수(seq 584·585)로 확인된 상품번호 고정", () => {
  const map = Object.fromEntries(items.filter(i => i.goodsNo).map(i => [i.brand, i.goodsNo]));
  assert.deepEqual(map, { "코스알엑스": "A000000103391", "아누아": "A000000252696", "에스트라": "A000000198320", "조선미녀": "A000000188876" });
});

test("pilot: 값이 있는 데이터 필드마다 검수 근거가 있다", () => {
  for (const it of items) {
    for (const f of DATA_FIELDS) {
      if (it[f] === undefined) continue;
      assert.ok(it.verification?.[f], `${it.id}.${f}: verification 없음`);
    }
    for (const [f, v] of Object.entries(it.verification)) {
      assert.ok(STATUSES.includes(v.status), `${it.id}.${f}: status`);
      assert.match(v.sourceUrl, /^https:\/\//, `${it.id}.${f}: sourceUrl`);
      assert.match(v.checkedAt, DATE);
      assert.ok(v.checkedAt <= data.checkedAt, `${it.id}.${f}: 확인일이 파일 기준일보다 뒤`);
      assert.ok(Array.isArray(v.by) && v.by.length > 0, `${it.id}.${f}: 검수자`);
      if (v.status !== "PASS") assert.ok(v.note, `${it.id}.${f}: HOLD/FAIL은 사유 필수`);
    }
    // 화면에 쓸 수 있는 값(가격·용량 등)은 PASS일 때만 데이터에 둔다
    for (const f of DATA_FIELDS) {
      if (it[f] !== undefined) assert.equal(it.verification[f].status, "PASS", `${it.id}.${f}: PASS 아닌 값이 들어 있음`);
    }
  }
});

test("pilot: 아누아 국내(올영 350mL)와 미국 SKU 분리", () => {
  const kr = byId["pilot_anua-heartleaf77-toner-kr-oy"];
  const us = byId["pilot_anua-heartleaf77-toner-us"];
  assert.ok(kr && us);
  assert.equal(kr.volumeMl, 350);
  assert.equal(kr.krName, "어성초 77 히알루론산 수분 진정 토너");
  assert.equal(us.market, "US");
  assert.equal(us.goodsNo, undefined, "미국 SKU에 올영 상품번호 금지");
  assert.doesNotMatch(us.url, /oliveyoung/);
  assert.ok(kr.notSameSkuAs.includes(us.id) && us.notSameSkuAs.includes(kr.id));
  assert.equal(us.verification.ingredients.status, "FAIL", "국내외 동일 처방 병합 FAIL 유지");
});

test("pilot: 아누아 가격 보류 — 가격 필드 없음, 가격 근거는 HOLD", () => {
  for (const it of items.filter(i => i.brand === "아누아")) {
    for (const f of ["priceKrw", "startingPriceKrw", "offers", "fixedPrice"]) assert.equal(it[f], undefined, `${it.id}.${f}`);
    assert.equal(it.verification.priceKrw.status, "HOLD");
  }
});

test("pilot: 조선미녀는 2입 기획 시작가만(단품가와 분리)", () => {
  const j = items.find(i => i.brand === "조선미녀");
  assert.equal(j.quantity, 2);
  assert.equal(j.priceKrw, undefined);
  assert.equal(j.startingPriceKrw, 24000);
});

test("pilot: 제휴 링크 없음", () => {
  assert.doesNotMatch(JSON.stringify(data), /affiliate/i);
});

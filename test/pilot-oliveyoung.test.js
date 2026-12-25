// data/pilot-oliveyoung.json — 파일럿 4종 검수 기록(PR #34) 회귀 테스트
// goodsNo는 외부 접속 없이 형식·URL 일치·중복만 검사(올리브영 429 방지)
// verification = 가격·용량·goodsNo·공식 제품명 4개만 PASS/HOLD + sourceUrl·checkedAt, 아누아 국내/미국 SKU 분리·가격 보류
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const data = JSON.parse(fs.readFileSync(new URL("../data/pilot-oliveyoung.json", import.meta.url), "utf8"));
const items = data.items;
const OY = /^https:\/\/www\.oliveyoung\.co\.kr\/store\/goods\/getGoodsDetail\.do\?goodsNo=(A\d{12})$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ["PASS", "HOLD"];
const VFIELDS = ["goodsNo", "volume", "price", "officialName"];
// 검수 필드 → 그 필드가 PASS일 때만 둘 수 있는 데이터 키
const DATA_OF = { goodsNo: ["goodsNo"], volume: ["volumeMl", "quantity"], price: ["priceKrw", "startingPriceKrw"], officialName: ["officialName"] };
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

test("pilot: verification은 4개 필드만, 각각 PASS/HOLD·sourceUrl·checkedAt", () => {
  for (const it of items) {
    assert.deepEqual(Object.keys(it.verification).sort(), [...VFIELDS].sort(), `${it.id}: 검수 필드`);
    for (const [f, v] of Object.entries(it.verification)) {
      assert.ok(STATUSES.includes(v.status), `${it.id}.${f}: status는 PASS/HOLD`);
      assert.match(v.sourceUrl, /^https:\/\//, `${it.id}.${f}: sourceUrl`);
      assert.match(v.checkedAt, DATE, `${it.id}.${f}: checkedAt`);
      assert.ok(v.checkedAt <= data.checkedAt, `${it.id}.${f}: 확인일이 파일 기준일보다 뒤`);
      assert.ok(Array.isArray(v.by) && v.by.length > 0, `${it.id}.${f}: 검수자`);
      if (v.status === "HOLD") assert.ok(v.note, `${it.id}.${f}: HOLD는 사유 필수`);
      // 미확인(HOLD) 값은 데이터에 두지 않는다
      for (const k of DATA_OF[f]) {
        if (v.status === "HOLD") assert.equal(it[k], undefined, `${it.id}.${k}: HOLD인데 값이 있음`);
      }
    }
    for (const f of VFIELDS) {
      if (it.verification[f].status === "PASS") assert.ok(DATA_OF[f].some(k => it[k] !== undefined), `${it.id}.${f}: PASS인데 값 없음`);
    }
  }
});

test("pilot: 올리브영 품목의 goodsNo·용량·가격 출처는 그 상품 상세", () => {
  for (const it of items.filter(i => i.store === "oliveyoung")) {
    for (const f of ["goodsNo", "volume", "price"]) assert.equal(it.verification[f].sourceUrl, it.url, `${it.id}.${f}`);
  }
});

test("pilot: 아누아 국내(올영 350mL)와 미국(anua.com) SKU 분리", () => {
  const kr = byId["pilot_anua-heartleaf77-toner-kr-oy"];
  const us = byId["pilot_anua-heartleaf77-toner-us"];
  assert.ok(kr && us);
  assert.equal(kr.volumeMl, 350);
  assert.equal(kr.officialName, "어성초 77 히알루론산 수분 진정 토너");
  assert.equal(us.market, "US");
  assert.match(us.url, /^https:\/\/anua\.com\/products\/heartleaf-77-soothing-toner/, "미국 SKU 출처는 anua.com 공식몰");
  assert.equal(us.officialName, "Heartleaf 77 Soothing Toner");
  assert.equal(us.goodsNo, undefined, "미국 SKU에 올영 상품번호 금지");
  assert.equal(us.volumeMl, undefined);
  for (const f of ["goodsNo", "volume", "price"]) assert.equal(us.verification[f].status, "HOLD", `us.${f}: 미확인은 HOLD`);
  assert.ok(kr.notSameSkuAs.includes(us.id) && us.notSameSkuAs.includes(kr.id));
  assert.equal(us.otherChecks.ingredients.result, "FAIL", "국내외 동일 처방 병합 FAIL 유지");
});

test("pilot: 아누아 가격 보류 — 가격 필드 없음, 가격 근거는 HOLD", () => {
  for (const it of items.filter(i => i.brand === "아누아")) {
    for (const f of ["priceKrw", "startingPriceKrw", "offers", "fixedPrice"]) assert.equal(it[f], undefined, `${it.id}.${f}`);
    assert.equal(it.verification.price.status, "HOLD");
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

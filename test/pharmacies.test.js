import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuery, findPharmacies, mapDoc } from "../lib/pharmacies.js";
import { makeHandler } from "../api/pharmacies.js";
import configHandler from "../api/config.js";

function mockRes() {
  return { statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = JSON.parse(b); } };
}
const doc = (i) => ({ id: String(i), place_name: `약국${i}`, road_address_name: "서울 중구", phone: "02-000", x: "126.98", y: "37.56", distance: String(i * 10), place_url: `http://place.map.kakao.com/${i}` });

test("parseQuery validates coordinates and radius", () => {
  assert.deepEqual(parseQuery({ lat: "37.563612", lng: "126.985", radius: "500" }), { lat: 37.56361, lng: 126.985, radius: 500 });
  assert.equal(parseQuery({ lat: "abc", lng: "1" }), null);
  assert.equal(parseQuery({ lat: "37", lng: "127", radius: "5000" }), null);
  assert.equal(parseQuery({ lat: "100", lng: "127" }), null);
});

test("findPharmacies calls Kakao PM9 with the REST key and paginates", async () => {
  const urls = [];
  const fetchImpl = async (url, opts) => {
    urls.push(url);
    assert.equal(opts.headers.Authorization, "KakaoAK test-key");
    const page = Number(new URL(url).searchParams.get("page"));
    return { ok: true, json: async () => ({ documents: [doc(page * 2), doc(page * 2 + 1)], meta: { is_end: page === 2 } }) };
  };
  const list = await findPharmacies({ lat: 37.56, lng: 126.98, radius: 1000, key: "test-key", fetchImpl });
  assert.equal(urls.length, 2);
  assert.match(urls[0], /category_group_code=PM9/);
  assert.match(urls[0], /x=126.98&y=37.56&radius=1000/);
  assert.equal(list.length, 4);
  assert.equal(list[0].name, "약국2");
});

test("mapDoc drops non-Kakao place URLs", () => {
  assert.equal(mapDoc({ ...doc(1), place_url: "javascript:alert(1)" }).url, "");
  assert.equal(mapDoc(doc(1)).url, "http://place.map.kakao.com/1");
});

test("handler: 503 without key, 502 on upstream error, 400 on bad query", async () => {
  let res = mockRes();
  await makeHandler({ key: "" })({ method: "GET", query: { lat: "37.5", lng: "127" } }, res);
  assert.equal(res.statusCode, 503);
  res = mockRes();
  await makeHandler({ key: "k", fetchImpl: async () => ({ ok: false, status: 401 }) })({ method: "GET", query: { lat: "37.5", lng: "127" } }, res);
  assert.equal(res.statusCode, 502);
  res = mockRes();
  await makeHandler({ key: "k" })({ method: "GET", query: {} }, res);
  assert.equal(res.statusCode, 400);
  res = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { lat: "37.5", lng: "127", radius: "500" } }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.pharmacies.length >= 3);
});

test("config exposes only public keys", () => {
  process.env.ANTHROPIC_API_KEY = "secret-should-not-leak";
  process.env.KAKAO_REST_KEY = "rest-should-not-leak";
  const res = mockRes();
  configHandler({ method: "GET" }, res);
  const s = JSON.stringify(res.body);
  assert.ok(!s.includes("should-not-leak"));
  assert.deepEqual(Object.keys(res.body).sort(), ["kakaoJsKey", "ok", "supabaseAnonKey", "supabaseUrl"]);
  delete process.env.ANTHROPIC_API_KEY; delete process.env.KAKAO_REST_KEY;
});

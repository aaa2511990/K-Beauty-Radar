import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuery, findPharmacies, findPlaces, mapDoc, normalizeType, PLACE_TYPES } from "../lib/pharmacies.js";
import { makeHandler } from "../api/pharmacies.js";
import configHandler from "../api/config.js";

function mockRes() {
  return { statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = JSON.parse(b); } };
}
const doc = (i) => ({ id: String(i), place_name: `약국${i}`, road_address_name: "서울 중구", phone: "02-000", x: "126.98", y: "37.56", distance: String(i * 10), place_url: `http://place.map.kakao.com/${i}` });

test("parseQuery validates coordinates, radius and place type", () => {
  assert.deepEqual(parseQuery({ lat: "37.563612", lng: "126.985", radius: "500" }),
    { lat: 37.56361, lng: 126.985, radius: 500, type: "pharmacy" });
  assert.deepEqual(parseQuery({ lat: "37.563612", lng: "126.985", radius: "1000", type: "oliveyoung" }),
    { lat: 37.56361, lng: 126.985, radius: 1000, type: "oliveyoung" });
  assert.equal(parseQuery({ lat: "abc", lng: "1" }), null);
  assert.equal(parseQuery({ lat: "37", lng: "127", radius: "5000" }), null);
  assert.equal(parseQuery({ lat: "100", lng: "127" }), null);
  assert.equal(parseQuery({ lat: "37", lng: "127", type: "스타벅스" }), null, "unknown type is rejected");
});

test("normalizeType accepts only the three supported store types", () => {
  assert.equal(normalizeType(""), "pharmacy");
  assert.equal(normalizeType(undefined), "pharmacy");
  assert.equal(normalizeType("DAISO"), "daiso");
  assert.equal(normalizeType("oliveyoung"), "oliveyoung");
  assert.equal(normalizeType("cvs"), null);
  assert.deepEqual([...PLACE_TYPES], ["pharmacy", "oliveyoung", "daiso"]);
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
  assert.equal(list[0].type, "pharmacy");
});

test("findPlaces: oliveyoung/daiso use keyword search and drop stores without the brand name", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    const brand = decodeURIComponent(url).includes("query=다이소") ? "다이소" : "올리브영";
    return { ok: true, json: async () => ({
      documents: [
        { ...doc(1), place_name: `${brand} 명동본점` },
        { ...doc(2), place_name: "명동 미용실" },
        { ...doc(3), place_name: `${brand} 명동중앙점` },
        { ...doc(4), place_name: `하파크리스틴 ${brand}센트럴명동타운점` }
      ],
      meta: { is_end: true }
    }) };
  };
  const oy = await findPlaces({ lat: 37.56, lng: 126.98, radius: 1000, type: "oliveyoung", key: "test-key", fetchImpl });
  assert.match(urls[0], /\/search\/keyword\.json\?query=/);
  assert.match(decodeURIComponent(urls[0]), /query=올리브영/);
  assert.ok(!/category_group_code/.test(urls[0]));
  assert.deepEqual(oy.map(p => p.name), ["올리브영 명동본점", "올리브영 명동중앙점"]);
  assert.ok(oy.every(p => p.type === "oliveyoung"));
  urls.length = 0;
  const daiso = await findPlaces({ lat: 37.56, lng: 126.98, radius: 500, type: "daiso", key: "test-key", fetchImpl });
  assert.match(decodeURIComponent(urls[0]), /query=다이소/);
  assert.equal(daiso.length, 2);
  assert.ok(daiso.every(p => p.type === "daiso"));
});

test("findPlaces rejects an unknown type without calling Kakao", async () => {
  let called = false;
  await assert.rejects(
    findPlaces({ lat: 37.56, lng: 126.98, radius: 1000, type: "cvs", key: "k", fetchImpl: async () => { called = true; } }),
    (e) => e.code === "bad_request"
  );
  assert.equal(called, false);
});

test("mapDoc drops non-Kakao place URLs", () => {
  assert.equal(mapDoc({ ...doc(1), place_url: "javascript:alert(1)" }).url, "");
  assert.equal(mapDoc(doc(1)).url, "http://place.map.kakao.com/1");
  assert.equal(mapDoc(doc(1), "daiso").type, "daiso");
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
  await makeHandler({ key: "k" })({ method: "GET", query: { lat: "37.5", lng: "127", type: "cvs" } }, res);
  assert.equal(res.statusCode, 400);
  res = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { lat: "37.5", lng: "127", radius: "500" } }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.pharmacies.length >= 3);
  assert.equal(res.body.type, "pharmacy");
});

test("handler: type=oliveyoung responds with places and the legacy pharmacies key", async () => {
  const res = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { lat: "37.5636", lng: "126.9850", radius: "1000", type: "oliveyoung" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.type, "oliveyoung");
  assert.equal(res.body.places.length, 2);
  assert.deepEqual(res.body.places, res.body.pharmacies);
  assert.ok(res.body.places.every(p => p.type === "oliveyoung"));

  const daiso = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { lat: "37.5636", lng: "126.9850", radius: "500", type: "daiso" } }, daiso);
  assert.equal(daiso.body.places.length, 1, "500m 반경 필터");
  assert.equal(daiso.body.places[0].type, "daiso");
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

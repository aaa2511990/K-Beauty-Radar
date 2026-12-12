import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuery, findPharmacies, findPlaces, mapDoc, normalizeType, PLACE_TYPES, DEPARTMENT_STORES, haversineMeters } from "../lib/pharmacies.js";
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

test("normalizeType accepts only the four supported store types", () => {
  assert.equal(normalizeType(""), "pharmacy");
  assert.equal(normalizeType(undefined), "pharmacy");
  assert.equal(normalizeType("DAISO"), "daiso");
  assert.equal(normalizeType("oliveyoung"), "oliveyoung");
  assert.equal(normalizeType("cvs"), null);
  assert.equal(normalizeType("Department"), "department");
  assert.deepEqual([...PLACE_TYPES], ["pharmacy", "oliveyoung", "daiso", "department"]);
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

test("department-stores.json: 45~60 verified stores, unique ids, Korean coordinates", () => {
  assert.ok(DEPARTMENT_STORES.length >= 45 && DEPARTMENT_STORES.length <= 60, String(DEPARTMENT_STORES.length));
  const ids = new Set();
  for (const s of DEPARTMENT_STORES) {
    assert.ok(s.id && s.name && s.address, JSON.stringify(s));
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    assert.ok(s.lat > 33 && s.lat < 39 && s.lng > 124 && s.lng < 132, `${s.name} ${s.lat},${s.lng}`);
    assert.match(s.placeUrl, /^http:\/\/place\.map\.kakao\.com\/\d+$/);
  }
  const brands = new Set(DEPARTMENT_STORES.map(s => s.brand));
  for (const b of ["롯데백화점", "신세계백화점", "현대백화점", "갤러리아백화점", "AK플라자"]) assert.ok(brands.has(b), b);
  const regions = new Set(DEPARTMENT_STORES.map(s => s.region));
  for (const r of ["서울", "경기", "부산", "대구", "대전", "광주", "울산"]) assert.ok(regions.has(r), r);
});

test("haversineMeters: 명동→롯데 본점 is ~160m and ignoring order", () => {
  const d = haversineMeters(37.5636, 126.9827, 37.564906, 126.981754);
  assert.ok(d > 120 && d < 220, String(d));
  assert.equal(Math.round(d), Math.round(haversineMeters(37.564906, 126.981754, 37.5636, 126.9827)));
});

test("department: fixed list with haversine radius, sorted by distance, no Kakao call", async () => {
  let called = false;
  const fetchImpl = async () => { called = true; return { ok: true, json: async () => ({ documents: [] }) }; };
  const list = await findPlaces({ lat: 37.5636, lng: 126.9827, radius: 1000, type: "department", key: "test-key", fetchImpl });
  assert.equal(called, false, "고정목록은 카카오를 부르지 않는다");
  const names = list.map(p => p.name);
  for (const n of ["롯데백화점 본점", "롯데에비뉴엘 본점", "롯데영플라자 본점", "신세계백화점 본점"]) {
    assert.ok(names.includes(n), `${n} missing in ${names.join(",")}`);
  }
  assert.ok(list.every(p => p.type === "department"));
  assert.ok(list.every(p => p.distance <= 1000));
  assert.deepEqual(list.map(p => p.distance), [...list.map(p => p.distance)].sort((a, b) => a - b));
  const lotte = list.find(p => p.name === "롯데백화점 본점");
  assert.equal(lotte.placeUrl, "http://place.map.kakao.com/7858517");
  assert.equal(lotte.url, lotte.placeUrl, "기존 클라이언트(p.url) 호환");
  assert.equal(lotte.lat, 37.564906);
});

test("department: radius filters out stores and grows with 3km", async () => {
  const small = await findPlaces({ lat: 37.5219, lng: 126.9245, radius: 1000, type: "department", key: "k" }); // 여의도
  const big = await findPlaces({ lat: 37.5219, lng: 126.9245, radius: 3000, type: "department", key: "k" });
  assert.ok(big.length > small.length, `${small.length} vs ${big.length}`);
  assert.ok(small.every(p => p.distance <= 1000));
  assert.ok(big.every(p => p.distance <= 3000));
  assert.ok(small.some(p => p.name === "더현대 서울"));
  assert.ok(big.some(p => p.name === "롯데백화점 영등포점"));
});

test("department: 강남역·잠실·부산 서면 cores are no longer empty", async () => {
  const gangnam = await findPlaces({ lat: 37.4979, lng: 127.0276, radius: 3000, type: "department" });
  assert.ok(gangnam.some(p => p.name === "롯데백화점 강남점"), gangnam.map(p => p.name).join(","));
  assert.ok(gangnam.some(p => p.name === "신세계백화점 강남점"));
  const jamsil = await findPlaces({ lat: 37.5133, lng: 127.1001, radius: 1000, type: "department" });
  assert.ok(jamsil.some(p => p.name === "롯데백화점 잠실점"));
  const seomyeon = await findPlaces({ lat: 35.1579, lng: 129.0594, radius: 1000, type: "department" });
  assert.ok(seomyeon.some(p => p.name === "롯데백화점 부산본점"));
});

test("handler: department works without a Kakao key (fixed list)", async () => {
  const res = mockRes();
  await makeHandler({ key: "" })({ method: "GET", query: { lat: "37.5636", lng: "126.9827", radius: "1000", type: "department" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.type, "department");
  assert.ok(res.body.places.length >= 4, String(res.body.places.length));
  assert.ok(res.body.places.every(p => p.type === "department"));
  assert.ok(res.body.places.every(p => p.distance <= 1000));
});

test("handler (mock): type=department returns department stores within the radius", async () => {
  const res = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { lat: "37.5636", lng: "126.9850", radius: "500", type: "department" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.type, "department");
  assert.equal(res.body.places.length, 2, "500m 반경 필터");
  assert.ok(res.body.places.every(p => p.type === "department"));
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
  assert.deepEqual(Object.keys(res.body).sort(), ["kakaoJsKey", "ok", "scanAi", "supabaseAnonKey", "supabaseUrl"]);
  assert.equal(res.body.scanAi, true, "키가 있다는 사실(불리언)만 알려 준다");
  delete process.env.ANTHROPIC_API_KEY; delete process.env.KAKAO_REST_KEY;
});

// ---- 전국 검색(q) : 지역·역·동네 이름 → 좌표 → 주변 매장 ----
import { geocode, parseSearchTerm, RADII, MAX_QUERY_LEN } from "../lib/pharmacies.js";

const kwDoc = (name, y, x, extra = {}) => ({ place_name: name, y: String(y), x: String(x), road_address_name: "부산 부산진구 서면로 1", address_name: "부산 부산진구 부전동", ...extra });

test("parseQuery accepts 500m/1km/2km/3km and rejects anything outside", () => {
  assert.deepEqual([...RADII], [500, 1000, 2000, 3000]);
  for (const r of RADII) assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: String(r) }).radius, r);
  assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: "5000" }), null);
  assert.equal(parseQuery({ lat: "37.5", lng: "127" }).radius, 1000, "default radius");
});

test("parseSearchTerm trims spaces, keeps Korean/English, and bounds the length", () => {
  assert.equal(parseSearchTerm("  부산   서면 "), "부산 서면");
  assert.equal(parseSearchTerm("오산"), "오산");
  assert.equal(parseSearchTerm(""), null);
  assert.equal(parseSearchTerm("   "), null);
  assert.equal(parseSearchTerm(undefined), null);
  assert.equal(parseSearchTerm("가".repeat(MAX_QUERY_LEN + 1)), null);
});

test("geocode uses keyword search first and returns the coordinates of the first usable place", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    assert.match(url, /\/(keyword|address)\.json/);
    return { ok: true, json: async () => ({ documents: [kwDoc("서면역", 35.1579, 129.0594)], meta: { is_end: true } }) };
  };
  const c = await geocode("부산 서면", { key: "test-key", fetchImpl });
  assert.match(urls[0], /\/search\/keyword\.json\?query=/);
  assert.match(decodeURIComponent(urls[0]), /query=부산 서면/);
  assert.equal(urls.length, 1, "keyword hit does not fall back to address search");
  assert.deepEqual({ lat: c.lat, lng: c.lng, name: c.name, source: c.source }, { lat: 35.1579, lng: 129.0594, name: "서면역", source: "keyword" });
});

test("geocode falls back to the address search when the keyword search finds nothing", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    const body = /\/keyword\.json/.test(url)
      ? { documents: [], meta: { is_end: true } }
      : { documents: [{ address_name: "경기 오산시 오산동", road_address_name: "경기 오산시 오산로 1", y: "37.1498", x: "127.0695" }] };
    return { ok: true, json: async () => body };
  };
  const c = await geocode("오산", { key: "test-key", fetchImpl });
  assert.equal(urls.length, 2);
  assert.match(urls[1], /\/search\/address\.json\?query=/);
  assert.equal(c.source, "address");
  assert.equal(c.lat, 37.1498);
  assert.equal(c.lng, 127.0695);
});

test("geocode returns null when neither search knows the place, and rejects without a key", async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ documents: [] }) });
  assert.equal(await geocode("없는동네", { key: "k", fetchImpl }), null);
  await assert.rejects(geocode("부산", { key: "", fetchImpl }), (e) => e.code === "not_configured");
  await assert.rejects(geocode("   ", { key: "k", fetchImpl }), (e) => e.code === "bad_request");
});

test("handler: q search returns the resolved center together with the places of that type", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    if (/\/keyword\.json\?query=%EB%B6%80%EC%82%B0|\/keyword\.json\?query=부산/.test(decodeURIComponent(url))) {
      return { ok: true, json: async () => ({ documents: [kwDoc("서면역", 35.1579, 129.0594)], meta: { is_end: true } }) };
    }
    const brand = decodeURIComponent(url).includes("query=다이소") ? "다이소" : "올리브영";
    return { ok: true, json: async () => ({ documents: [{ ...doc(1), place_name: `${brand} 서면점` }], meta: { is_end: true } }) };
  };
  const res = mockRes();
  await makeHandler({ key: "k", fetchImpl })({ method: "GET", query: { q: "부산 서면", radius: "3000", type: "daiso" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.type, "daiso");
  assert.deepEqual({ lat: res.body.center.lat, lng: res.body.center.lng, name: res.body.center.name }, { lat: 35.1579, lng: 129.0594, name: "서면역" });
  assert.equal(res.body.places.length, 1);
  assert.deepEqual(res.body.places, res.body.pharmacies);
  const listed = urls.map(u => decodeURIComponent(u));
  assert.ok(listed.some(u => /keyword\.json\?query=부산 서면/.test(u)), "geocode keyword call");
  assert.ok(listed.some(u => /keyword\.json\?query=다이소/.test(u) && /radius=3000/.test(u)), "3km radius is passed to the place search");
});

test("handler: unknown area is 404, bad q/radius/type is 400, upstream failure is 502", async () => {
  let res = mockRes();
  await makeHandler({ key: "k", fetchImpl: async () => ({ ok: true, json: async () => ({ documents: [] }) }) })({ method: "GET", query: { q: "없는동네" } }, res);
  assert.equal(res.statusCode, 404);
  for (const query of [{ q: "" }, { q: "   " }, { q: "부산", radius: "5000" }, { q: "부산", type: "cvs" }]) {
    res = mockRes();
    await makeHandler({ key: "k", fetchImpl: async () => ({ ok: true, json: async () => ({ documents: [] }) }) })({ method: "GET", query }, res);
    assert.equal(res.statusCode, 400, JSON.stringify(query));
  }
  res = mockRes();
  await makeHandler({ key: "k", fetchImpl: async () => ({ ok: false, status: 401 }) })({ method: "GET", query: { q: "부산 서면" } }, res);
  assert.equal(res.statusCode, 502);
  res = mockRes();
  await makeHandler({ key: "" })({ method: "GET", query: { q: "부산 서면" } }, res);
  assert.equal(res.statusCode, 503);
});

test("handler mock mode answers a q search without a key (local dev)", async () => {
  const res = mockRes();
  await makeHandler({ key: "", mock: true })({ method: "GET", query: { q: "오산", radius: "3000", type: "daiso" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.center.lat, 37.5636);
  assert.ok(res.body.places.length >= 2, "mock daiso within 3 km");
  assert.ok(res.body.places.every(p => p.type === "daiso"));
});

test("geocode shows the searched area name when the matched place is not that area (region search)", async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ documents: [kwDoc("물향기수목원", 37.16631, 127.05953)], meta: { is_end: true } }) });
  const c = await geocode("오산", { key: "k", fetchImpl });
  assert.equal(c.name, "오산", "park name is replaced by the searched area");
  assert.equal(c.lat, 37.16631);
});

test("geocode prefers the candidate whose address matches the area words (제주 연동)", async () => {
  const docs = [
    { place_name: "한라수목원", y: "33.46978", x: "126.49327", address_name: "제주특별자치도 제주시 수목원길 72" },
    { place_name: "제주연동우체국", y: "33.4890", x: "126.4930", address_name: "제주특별자치도 제주시 연동 123-4" }
  ];
  const fetchImpl = async () => ({ ok: true, json: async () => ({ documents: docs, meta: { is_end: true } }) });
  const c = await geocode("제주 연동", { key: "k", fetchImpl });
  assert.equal(c.lat, 33.489);
  assert.equal(c.lng, 126.493);
});

// ---- v16: 영문 매장명 · 백화점 5km ----
test("department: every store has an English name (nameEn) and it reaches the API response", async () => {
  for (const s of DEPARTMENT_STORES) {
    assert.ok(/^[A-Za-z0-9 .,&()'\-]{6,80}$/.test(s.nameEn), `${s.name}: nameEn "${s.nameEn}"`);
  }
  const list = await findPlaces({ lat: 37.5636, lng: 126.9827, radius: 1000, type: "department" });
  const lotte = list.find(p => p.name === "롯데백화점 본점");
  assert.equal(lotte.nameEn, "Lotte Department Store Main Branch (Myeongdong)");
});

test("department: 5km radius is allowed only for department stores", async () => {
  assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: "5000", type: "department" }).radius, 5000);
  assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: "5000", type: "pharmacy" }), null);
  assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: "5000", type: "oliveyoung" }), null);
  assert.equal(parseQuery({ lat: "37.5", lng: "127", radius: "10000", type: "department" }), null);
  const gangnam = await findPlaces({ lat: 37.4979, lng: 127.0276, radius: 5000, type: "department" });
  assert.ok(gangnam.some(p => p.name === "현대백화점 무역센터점"), gangnam.map(p => p.name).join(","));
  assert.ok(gangnam.every(p => p.distance <= 5000));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { scanImage, validateModelOutput, parseDataUrl, ScanError, analyzeText, OUTPUT_SCHEMA } from "../lib/scan.js";
import { makeHandler } from "../api/scan.js";
import { makeRateLimiter } from "../lib/http.js";
import analyzeHandler from "../api/analyze.js";

const IMG = "data:image/jpeg;base64," + Buffer.from("fake-jpeg-bytes").toString("base64");

function mockClient(payload, extra = {}) {
  const calls = [];
  return {
    calls,
    beta: { messages: { create: async (params) => {
      calls.push(params);
      if (extra.throws) throw extra.throws;
      return {
        stop_reason: extra.stop_reason || "end_turn",
        content: [{ type: "thinking", thinking: "" }, { type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload) }]
      };
    } } }
  };
}

const STEROID_LABEL = {
  readable: true,
  raw_text_ko: "유효성분: 히드로코르티손 10mg / 첨가제: 백색바셀린",
  ingredients: [
    { ko: "히드로코르티손", en: "Hydrocortisone", translated: "ヒドロコルチゾン", risks: ["steroid"] },
    { ko: "백색바셀린", en: "White petrolatum", translated: "白色ワセリン", risks: [] }
  ]
};

function mockRes() {
  return { statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = JSON.parse(b); } };
}

test("scanImage sends a schema-constrained vision request and returns warnings", async () => {
  const client = mockClient(STEROID_LABEL);
  const r = await scanImage({ client, image: IMG, lang: "ja" });
  const p = client.calls[0];
  assert.equal(p.model, "claude-opus-5-5");
  assert.equal(p.fallbacks, "default");
  assert.deepEqual(p.output_config.format, { type: "json_schema", schema: OUTPUT_SCHEMA });
  assert.equal(p.messages[0].content[0].source.media_type, "image/jpeg");
  assert.match(p.system, /Japanese/);
  assert.equal(r.ok, true);
  assert.equal(r.ingredients.length, 2);
  assert.equal(r.ingredients[0].flagged, true);
  assert.deepEqual(r.warnings.map(w => w.category), ["steroid"]);
  assert.ok(r.rawKo.includes("히드로코르티손"));
});

test("unreadable photo -> ScanError unreadable", async () => {
  const client = mockClient({ readable: false, raw_text_ko: "", ingredients: [] });
  await assert.rejects(scanImage({ client, image: IMG, lang: "en" }), e => e instanceof ScanError && e.code === "unreadable");
});

test("refusal / invalid JSON / schema mismatch -> unreadable", async () => {
  for (const c of [mockClient(STEROID_LABEL, { stop_reason: "refusal" }), mockClient("not json"), mockClient({ readable: "yes" })]) {
    await assert.rejects(scanImage({ client: c, image: IMG, lang: "en" }), e => e.code === "unreadable");
  }
});

test("API failure -> upstream", async () => {
  const c = mockClient(null, { throws: new Error("529 overloaded") });
  await assert.rejects(scanImage({ client: c, image: IMG, lang: "en" }), e => e.code === "upstream");
});

test("bad images are rejected before calling the API", async () => {
  const c = mockClient(STEROID_LABEL);
  for (const img of [undefined, "hello", "data:image/gif;base64,AAAA", "data:text/html;base64,AAAA"]) {
    await assert.rejects(scanImage({ client: c, image: img, lang: "en" }), e => e.code === "bad_image");
  }
  assert.equal(c.calls.length, 0);
  assert.equal(parseDataUrl("data:image/png;base64," + "A".repeat(5 * 1024 * 1024)), null);
});

test("validateModelOutput clips strings, strips control chars, whitelists risks", () => {
  const v = validateModelOutput({ readable: true, raw_text_ko: "x", ingredients: [
    { ko: "<img src=x onerror=alert(1)>" + "가".repeat(300), en: "a\u0000b", translated: "", risks: ["steroid", "pwn", "steroid"] },
    { ko: "   ", en: "", translated: "", risks: [] }
  ] });
  assert.equal(v.ingredients.length, 1);
  assert.equal(v.ingredients[0].ko.length, 120);
  assert.equal(v.ingredients[0].en, "a b");
  assert.deepEqual(v.ingredients[0].risks, ["steroid"]);
  assert.equal(v.ingredients[0].translated, "a b");
});

test("analyzeText uses the dictionary only", () => {
  const r = analyzeText({ text: "판테놀, 무피로신", lang: "th" });
  assert.equal(r.source, "text");
  assert.deepEqual(r.warnings.map(w => w.category), ["antibiotic"]);
  assert.equal(r.actives.length, 1);
});

test("POST /api/scan maps errors to status codes", async () => {
  const cases = [
    [mockClient(STEROID_LABEL), { image: IMG, lang: "en" }, 200],
    [mockClient(STEROID_LABEL), { image: "nope", lang: "en" }, 400],
    [mockClient({ readable: false, raw_text_ko: "", ingredients: [] }), { image: IMG }, 422],
    [mockClient(null, { throws: new Error("boom") }), { image: IMG }, 502]
  ];
  for (const [client, body, status] of cases) {
    const res = mockRes();
    await makeHandler(() => client)({ method: "POST", body }, res);
    assert.equal(res.statusCode, status, JSON.stringify(res.body));
    if (status !== 200) assert.equal(res.body.ok, false);
  }
  const res = mockRes();
  await makeHandler(() => mockClient(STEROID_LABEL))({ method: "GET" }, res);
  assert.equal(res.statusCode, 405);
});

test("POST /api/analyze", () => {
  const res = mockRes();
  analyzeHandler({ method: "POST", body: { text: "betamethasone", lang: "zh-TW" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.warnings[0].category, "steroid");
  const bad = mockRes();
  analyzeHandler({ method: "POST", body: {} }, bad);
  assert.equal(bad.statusCode, 400);
});

test("POST /api/scan blocks too many calls from one IP per minute", async () => {
  let clock = 0;
  const limiter = makeRateLimiter({ limit: 2, windowMs: 60_000, now: () => clock });
  const handler = makeHandler(() => mockClient(STEROID_LABEL), limiter);
  const call = async ip => {
    const res = mockRes();
    await handler({ method: "POST", headers: { "x-forwarded-for": `${ip}, 10.0.0.1` }, body: { image: IMG, lang: "en" } }, res);
    return res.statusCode;
  };
  assert.equal(await call("1.1.1.1"), 200);
  assert.equal(await call("1.1.1.1"), 200);
  assert.equal(await call("1.1.1.1"), 429);
  assert.equal(await call("2.2.2.2"), 200, "other IPs are not affected");
  clock = 60_001;
  assert.equal(await call("1.1.1.1"), 200, "window slides");
});

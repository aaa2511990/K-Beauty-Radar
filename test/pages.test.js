import test from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { pages } from "../lib/pages.js";
import { makeHandler } from "../api/scan.js";

const post = (body, headers) => new Request("https://local.invalid/api/test", {
  method: "POST", body, headers, duplex: "half"
});

test("Pages checks declared length before reading and counts actual UTF-8 bytes", async () => {
  let hits = 0;
  const handle = pages((req, res) => { hits++; res.end(req.body); }, 3);
  const request = post("a", { "content-length": "4" });
  assert.equal((await handle({ request })).status, 413);
  assert.equal(request.bodyUsed, false);
  const stream = new ReadableStream({ start(c) {
    c.enqueue(new Uint8Array([1,2]));
    c.enqueue(new Uint8Array([3,4]));
    c.close();
  }});
  assert.equal((await handle({request:post(stream)})).status, 413);
  assert.equal(hits, 0);
  assert.equal(await (await handle({request:post("한")})).text(), "한");
});

for (const [name, max] of Object.entries({
  event:4096, "request-product":4096, analyze:65536, scan:4198400
})) {
  test(name + " rejects oversized body without side effects", async () => {
    const { onRequest } = await import("../functions/api/" + name + ".js");
    const res = await onRequest({request:post("x".repeat(max + 1))});
    assert.equal(res.status, 413);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(res.headers.get("permissions-policy"), "camera=(self), geolocation=(self)");
  });
}

test("scan runs through SDK serialization with an offline HTTP transport", async () => {
  let calls = 0;
  const client = new Anthropic({ apiKey:"offline-only", maxRetries:0, fetch:async (url, init) => {
    calls++;
    assert.equal(JSON.parse(init.body).messages[0].content[0].type, "image");
    const result = {readable:true, raw_text_ko:"판테놀", ingredients:[
      {ko:"판테놀", en:"Panthenol", translated:"Panthenol", risks:[]}
    ]};
    return Response.json({stop_reason:"end_turn",content:[{type:"text",text:JSON.stringify(result)}]});
  }});
  const handle = pages(makeHandler(() => client), 4198400);
  const res = await handle({request:post(JSON.stringify({image:"data:image/png;base64,AAAA"}))});
  assert.equal(calls, 1);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test("only public config fields are returned, even with server keys configured", async t => {
  const {onRequest} = await import("../functions/api/config.js");
  const old = process.env;
  t.after(() => { process.env = old; });
  process.env = {...old, ANTHROPIC_API_KEY:"offline-private", KAKAO_REST_KEY:"offline-private",
    PRODUCT_REQUEST_IP_SALT:"offline-private", EVENT_SUMMARY_KEY:"offline-private"};
  const res = await onRequest({request:new Request("https://local.invalid/api/config")});
  const data = await res.json();
  assert.deepEqual(Object.keys(data).sort(), ["kakaoJsKey","ok","scanAi","supabaseAnonKey","supabaseUrl"]);
  assert.equal(data.scanAi, true);
  assert.ok(!JSON.stringify(data).includes("offline-private"));
});

test("Pages Supabase bindings exercise insert and summary paths offline", async t => {
  const original = process.env;
  t.after(() => { process.env = original; });
  process.env = {...original, SUPABASE_URL:"https://db.invalid", SUPABASE_ANON_KEY:"offline-anon",
    EVENT_SUMMARY_KEY:"offline-summary", PRODUCT_REQUEST_IP_SALT:"offline-salt"};
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({url, key:init.headers.apikey, body:JSON.parse(init.body)});
    return url.endsWith("kbr_event_summary") ? Response.json([]) : new Response(null,{status:201});
  });
  const {onRequest:event} = await import("../functions/api/event.js");
  const {onRequest:product} = await import("../functions/api/request-product.js");
  const {onRequest:stats} = await import("../functions/api/public-stats.js");
  assert.equal((await (await event({request:post('{"name":"referral_visit"}')})).json()).stored,true);
  assert.equal((await product({request:post('{"text":"offline test"}')})).status,201);
  assert.equal((await stats({request:new Request("https://local.invalid/api/public-stats")})).status,200);
  assert.deepEqual(calls.map(c=>c.url), ["kbr_events","product_requests","kbr_events","rpc/kbr_event_summary"]
    .map(path=>"https://db.invalid/rest/v1/"+path));
  assert.ok(calls.every(c=>c.key==="offline-anon"));
  assert.equal(calls.at(-1).body.p_key,"offline-summary");
});

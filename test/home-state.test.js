// v34 Dot HOLD(2026-12-26) 수정 검증: 상단 3탭 상태 전환 · 새로고침 · 공유 링크(#item=) · 행사 원문 기준
// 앱 코드(js/*.js)에서 실제 함수를 꺼내 가짜 localStorage·렌더 위에서 실행한다
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
import { script, pureBlock } from "./_app.js";

function fnSrc(name) {
  const s = script.indexOf(`function ${name}(`);
  assert.ok(s >= 0, `${name} not found`);
  const open = script.indexOf("{", s);
  let depth = 0, str = null;
  for (let i = open; i < script.length; i++) {
    const c = script[i];
    if (str) { if (c === "\\") i++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; continue; }
    if (c === "{") depth++;
    if (c === "}") { depth--; if (depth === 0) return script.slice(s, i + 1); }
  }
  throw new Error("unbalanced " + name);
}
const core = fs.readFileSync(new URL("../js/10-core.js", import.meta.url), "utf8");
const initLine = core.split("\n").find(l => l.startsWith("state.guideTab = guideTabForMode("));

function boot(stored = {}, hash = "") {
  const store = new Map(Object.entries(stored));
  const calls = [];
  const ctx = {
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    location: { hash },
    GUIDE_TABS: ["pharm", "oliveyoung", "daiso", "department", "shade", "picks"],
    ITEMS: [{ id: "madecassol" }],
    WEEKLY_BEAUTY: [{ id: "cos_a", channel: "oliveyoung" }, { id: "cos_d", channel: "daiso" }, { id: "cos_p", channel: "pharmacy" }, { id: "cos_dept", channel: "department" }],
    calls
  };
  vm.createContext(ctx);
  vm.runInContext(pureBlock, ctx);
  vm.runInContext(`
    var state = { homeMode: homeModeOf(localStorage.getItem("kbr_home_mode"), localStorage.getItem("kbr_guide_tab")),
                  guideTab: localStorage.getItem("kbr_guide_tab") || "pharm", pick: "all", moreOpen: false };
    ${initLine}
    function renderGuideTab() {} function renderBeauty() {} function renderTaxLine() {}
    function goTab(t) { calls.push("goTab:" + t); }
    function openCardModal(id) { calls.push("modal:" + id + "@" + state.homeMode + "/" + state.guideTab); }
    function findBeauty(id) { return WEEKLY_BEAUTY.find(b => b.id === id) || null; }
    ${fnSrc("setGuideTab")} ${fnSrc("enterHomeMode")} ${fnSrc("setHomeMode")} ${fnSrc("openFromHash")}
    globalThis.S = () => state; globalThis.store = localStorage;`, ctx);
  return { ctx, store, calls, st: () => ctx.S() };
}

test("클릭: 뷰티→다이소→홈→뷰티면 다이소로 돌아온다", () => {
  const { ctx, st } = boot();
  ctx.setHomeMode("beauty"); ctx.setGuideTab("daiso");
  ctx.setHomeMode("home");
  assert.equal(st().guideTab, "oliveyoung");
  ctx.setHomeMode("beauty");
  assert.equal(st().homeMode, "beauty"); assert.equal(st().guideTab, "daiso");
  ctx.setHomeMode("pharm"); ctx.setHomeMode("beauty");
  assert.equal(st().guideTab, "daiso", "약국을 거쳐도 유지");
});

test("새로고침: 뷰티 채널·홈 모드가 그대로 복원된다", () => {
  const a = boot();
  a.ctx.setHomeMode("beauty"); a.ctx.setGuideTab("department"); a.ctx.setHomeMode("home");
  const saved = Object.fromEntries(a.store);
  const b = boot(saved);
  assert.equal(b.st().homeMode, "home"); assert.equal(b.st().guideTab, "oliveyoung");
  b.ctx.setHomeMode("beauty");
  assert.equal(b.st().guideTab, "department");
  const c = boot(Object.fromEntries(b.store));
  assert.equal(c.st().homeMode, "beauty"); assert.equal(c.st().guideTab, "department");
});

test("공유 링크: 상단 3탭·채널 탭·목록이 함께 바뀐다(약국 링크 포함)", () => {
  const cases = [
    ["#item=cos_d", "beauty", "daiso"], ["#item=cos_dept", "beauty", "department"],
    ["#item=cos_a", "beauty", "oliveyoung"], ["#item=cos_p", "beauty", "oliveyoung"],
    ["#item=madecassol", "pharm", "pharm"]
  ];
  for (const [hash, mode, tab] of cases) {
    const { ctx, st, calls, store } = boot({ kbr_home_mode: "home" }, hash);
    ctx.openFromHash();
    assert.equal(st().homeMode, mode, hash); assert.equal(st().guideTab, tab, hash);
    assert.equal(store.get("kbr_home_mode"), mode, hash + " 새로고침 후에도 같은 탭");
    assert.deepEqual(calls, ["goTab:home", `modal:${hash.slice(6)}@${mode}/${tab}`]);
  }
  const { ctx, calls } = boot({}, "#item=nope");
  ctx.openFromHash();
  assert.deepEqual(calls, [], "모르는 id는 아무것도 바꾸지 않는다");
});

test("약국 공유 링크는 직전 뷰티 채널을 지우지 않는다", () => {
  const { ctx, st } = boot({}, "#item=madecassol");
  ctx.setHomeMode("beauty"); ctx.setGuideTab("shade");
  ctx.openFromHash();
  ctx.setHomeMode("beauty");
  assert.equal(st().guideTab, "shade");
});

test("화면 코드는 enterHomeMode 하나로 전환한다", () => {
  assert.match(fnSrc("openFromHash"), /enterHomeMode\(target\.mode, target\.tab\)/);
  assert.doesNotMatch(fnSrc("openFromHash"), /setGuideTab\(/);
  assert.match(fnSrc("openSeasonPicks"), /enterHomeMode\("beauty", "oliveyoung"\)/);
  assert.doesNotMatch(fnSrc("openSeasonPicks"), /kbr_home_mode/);
});

test("행사: 일반 행사 목록·첫 화면 링크는 날짜 행사로 올리지 않는다", () => {
  const ctx = { URL }; vm.createContext(ctx); vm.runInContext(pureBlock, ctx);
  const has = u => vm.runInContext(`hasEventSource(${JSON.stringify({ url: u })})`, ctx);
  assert.equal(has("https://www.oliveyoung.co.kr/store/main/getEventList.do"), false);
  assert.equal(has("https://www.daisomall.co.kr/"), false);
  assert.equal(has("http://www.oliveyoung.co.kr/store/planshop/getPlanShopDetail.do?dispCatNo=1"), false);
  assert.equal(has("https://www.oliveyoung.co.kr/store/planshop/getPlanShopDetail.do?dispCatNo=500000100019BUM"), true);

  const ev = JSON.parse(fs.readFileSync(new URL("../data/events.json", import.meta.url), "utf8"));
  vm.runInContext(`var EV = sanitizeEvents(${JSON.stringify(ev)}).events;`, ctx);
  const datedSrc = fnSrc("datedSaleEvents");
  vm.runInContext(datedSrc, ctx);
  const bar = vm.runInContext(`splitEvents(datedSaleEvents(EV), "2026-12-26")`, ctx);
  const ids = [...bar.active, ...bar.upcoming].map(e => e.id);
  assert.ok(ids.length >= 1);
  for (const e of [...bar.active, ...bar.upcoming]) assert.doesNotMatch(e.url, /getEventList\.do/);
  assert.ok(!ids.includes("oy-oliveday-dec") && !ids.includes("oy-yearend-random-coupon"));
  assert.match(fnSrc("openSaleModal"), /ev\.always \|\| hasEventSource\(ev\)/);
});

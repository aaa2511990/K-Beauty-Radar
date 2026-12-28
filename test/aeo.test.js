// 무료 AEO 검증: llms.txt · robots.txt(AI 크롤러 허용) · index.html JSON-LD(WebApplication + FAQPage) · 서빙 설정
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const ORIGIN = "https://k-beauty-radar-pied.vercel.app";
const markup = read("index.html");
const llms = read("llms.txt");
const robots = read("robots.txt");

function graphs() {
  const blocks = [...markup.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 1, "index.html에 application/ld+json 블록이 있어야 한다");
  return blocks.flatMap((m) => {
    const data = JSON.parse(m[1]);
    return data["@graph"] || [data];
  });
}

function robotsGroups(txt) {
  return txt.split(/\n\s*\n/).map((block) => {
    const agents = [];
    const rules = [];
    for (const raw of block.split("\n")) {
      const line = raw.replace(/#.*$/, "").trim();
      if (!line) continue;
      const i = line.indexOf(":");
      const key = line.slice(0, i).trim().toLowerCase();
      const value = line.slice(i + 1).trim();
      if (key === "user-agent") agents.push(value);
      else rules.push({ key, value });
    }
    return { agents, rules };
  }).filter((g) => g.agents.length);
}

test("llms.txt: llmstxt.org 형식 — H1 이름, 요약 blockquote, 섹션, 핵심 URL", () => {
  const lines = llms.split("\n");
  assert.equal(lines[0], "# KBeauty Radar", "첫 줄은 H1 프로젝트 이름");
  const quoteIdx = lines.findIndex((l) => /^>\s+\S/.test(l));
  assert.ok(quoteIdx > 0 && quoteIdx < 6, "H1 아래에 blockquote 요약이 있다");
  assert.match(llms, /^## Key URLs$/m);
  assert.match(llms, /^## Core features$/m);
  assert.match(llms, /^## Channels and representative categories$/m);
  assert.match(llms, /^## Popular questions \(FAQ\)$/m);
  assert.ok(llms.includes(`${ORIGIN}/`), "핵심 URL을 담는다");

  const links = [...llms.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => m[2]);
  assert.ok(links.length >= 8, "주요 기능·URL 링크가 여러 개 있다");
  for (const url of links) assert.ok(url.startsWith(`${ORIGIN}/`), `링크는 사이트 주소여야 한다: ${url}`);
});

test("llms.txt: 무료·7개 국어·4개 판매처·약사 카드·대표 카테고리·의료 면책을 담는다", () => {
  assert.match(llms, /100% free/i);
  assert.match(llms, /No account, no subscription, no payment/i);
  for (const lang of ["English", "日本語", "简体中文", "繁體中文", "Tiếng Việt", "ภาษาไทย", "한국어"]) {
    assert.ok(llms.includes(lang), `언어 이름 누락: ${lang}`);
  }
  for (const ch of ["Olive Young", "Daiso", "department store", "pharmac"]) {
    assert.match(llms, new RegExp(ch, "i"), `판매처 누락: ${ch}`);
  }
  assert.match(llms, /Pharmacist communication card/i);
  for (const cat of ["skincare", "sun care", "cleansing", "cushion", "lip"]) {
    assert.match(llms, new RegExp(cat, "i"), `대표 카테고리 누락: ${cat}`);
  }
  assert.match(llms, /not medical advice/i);
  assert.match(llms, /not real-time sales rankings/i);
  assert.match(llms, /130\+/);
  assert.ok(!/tesseract/i.test(llms), "내부 구현(무료 OCR 엔진) 이름은 노출하지 않는다");
});

test("robots.txt: 전체 허용 + AI 검색 크롤러 허용, /api/ 차단, 사이트 전체 차단 없음", () => {
  const groups = robotsGroups(robots);
  const all = groups.find((g) => g.agents.includes("*"));
  assert.ok(all, "User-agent: * 그룹이 있다");
  assert.ok(all.rules.some((r) => r.key === "allow" && r.value === "/"), "* 그룹이 /를 허용한다");
  assert.ok(all.rules.some((r) => r.key === "disallow" && r.value === "/api/"), "/api/는 차단한다");
  for (const g of groups) {
    assert.ok(!g.rules.some((r) => r.key === "disallow" && (r.value === "/" || r.value === "/*")), "사이트 전체를 막지 않는다");
  }

  const bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
    "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];
  for (const bot of bots) {
    const g = groups.find((x) => x.agents.some((a) => a.toLowerCase() === bot.toLowerCase()));
    assert.ok(g, `${bot} 그룹이 있다`);
    assert.ok(g.rules.some((r) => r.key === "allow" && r.value === "/"), `${bot}은 /를 허용한다`);
    assert.ok(!g.rules.some((r) => r.key === "disallow" && (r.value === "/" || r.value === "/*")), `${bot}을 전체 차단하지 않는다`);
  }
  assert.match(robots, /llms\.txt/, "llms.txt 위치를 안내한다");
});

test("index.html JSON-LD: WebApplication — 무료·7개 언어·핵심 URL·기능 목록", () => {
  const app = graphs().find((n) => n["@type"] === "WebApplication");
  assert.ok(app, "WebApplication 스키마가 있다");
  assert.equal(app.name, "KBeauty Radar");
  assert.equal(app.url, `${ORIGIN}/`);
  assert.equal(app.isAccessibleForFree, true);
  assert.equal(app.offers["@type"], "Offer");
  assert.equal(String(app.offers.price), "0");
  assert.equal(app.offers.priceCurrency, "KRW");
  assert.deepEqual(app.inLanguage, ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]);
  assert.ok(Array.isArray(app.featureList) && app.featureList.length >= 5, "기능 목록이 5개 이상");
  assert.match(app.featureList.join(" "), /Olive Young[\s\S]*Daiso[\s\S]*department stores[\s\S]*pharmacies/i);
  assert.match(app.description, /free/i);
  assert.match(app.description, /7 languages/i);
});

test("index.html JSON-LD: FAQPage — 질문 4~5개, 빈 답 없음, 핵심 질문 포함", () => {
  const faq = graphs().find((n) => n["@type"] === "FAQPage");
  assert.ok(faq, "FAQPage 스키마가 있다");
  const qs = faq.mainEntity;
  assert.ok(Array.isArray(qs) && qs.length >= 4 && qs.length <= 5, "질문은 4~5개");
  assert.equal(new Set(qs.map((q) => q.name)).size, qs.length, "질문이 중복되지 않는다");
  for (const q of qs) {
    assert.equal(q["@type"], "Question");
    assert.ok(q.name.length >= 10, `질문이 너무 짧다: ${q.name}`);
    assert.equal(q.acceptedAnswer["@type"], "Answer");
    assert.ok(q.acceptedAnswer.text.length >= 60, `답이 너무 짧다: ${q.name}`);
    assert.doesNotMatch(q.name + " " + q.acceptedAnswer.text, /<[a-z/]/i, "HTML 태그가 없다");
  }
  const all = qs.map((q) => `${q.name} ${q.acceptedAnswer.text}`).join(" ");
  assert.match(all, /Olive Young[\s\S]*Daiso/i, "올리브영·다이소 가격 질문");
  assert.match(all, /pharmacist[\s\S]*without speaking Korean/i, "한국어 없이 약사에게 묻는 질문");
  assert.match(all, /Is K-Beauty Radar free\?/i, "무료 여부 질문");
  assert.match(all, /steroids or hydroquinone/i, "성분 질문");
  assert.match(all, /not medical advice/i, "의료 면책 문구");
  assert.match(all, /not real-time sales rankings/i);
});

test("vercel.json: /llms.txt·/robots.txt를 text/plain으로 명시하고 기존 보안 헤더를 유지한다", () => {
  const cfg = JSON.parse(read("vercel.json"));
  const entry = (src) => cfg.headers.find((h) => h.source === src);
  for (const file of ["/llms.txt", "/robots.txt"]) {
    const h = entry(file);
    assert.ok(h, `${file} 헤더 규칙이 있다`);
    const ct = h.headers.find((x) => x.key.toLowerCase() === "content-type");
    assert.ok(ct && /^text\/plain;\s*charset=utf-8$/i.test(ct.value), `${file} Content-Type은 text/plain; charset=utf-8`);
  }
  const wildcard = entry("/(.*)");
  assert.ok(wildcard && wildcard.headers.some((h) => h.key === "X-Content-Type-Options"), "기존 보안 헤더 유지");
  assert.equal(cfg.functions["api/scan.js"].maxDuration, 60, "기존 함수 설정 유지");
});

test("로컬 dev 서버도 .txt를 text/plain으로 서빙한다", () => {
  const src = read("scripts/dev-server.js");
  assert.match(src, /"\.txt":\s*"text\/plain; charset=utf-8"/);
});

test("색인 기본: canonical·og:locale(en_US)·sitemap.xml·robots.txt Sitemap 안내", () => {
  assert.match(markup, /<link rel="canonical" href="https:\/\/k-beauty-radar-pied\.vercel\.app\/" \/>/);
  assert.match(markup, /<meta property="og:locale" content="en_US" \/>/);
  assert.match(markup, /<meta property="og:locale:alternate" content="ko_KR" \/>/);
  assert.match(robots, /^Sitemap: https:\/\/k-beauty-radar-pied\.vercel\.app\/sitemap\.xml$/m);

  const sitemap = read("sitemap.xml");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.includes(`${ORIGIN}/`), "홈 URL을 담는다");
  assert.ok(locs.length <= 10, "실제 공개된 소수 URL만 담는다");
  for (const loc of locs) {
    assert.ok(loc.startsWith(`${ORIGIN}/`), `사이트 주소여야 한다: ${loc}`);
    const rel = loc.slice(ORIGIN.length);
    const file = rel === "/" ? "index.html" : rel.endsWith("/") ? `${rel.slice(1)}index.html` : rel.slice(1);
    assert.ok(fs.existsSync(new URL(`../${file}`, import.meta.url)), `실제 파일이 있어야 한다: ${loc}`);
  }
  for (const path of ["/", "/llms.txt"]) {
    assert.ok(sitemap.includes(`<loc>${ORIGIN}${path}</loc>\n    <lastmod>2026-12-28</lastmod>`), path);
  }
});

test("홈 FAQ와 llms.txt의 데이터셋 날짜가 weekly-hot과 일치한다", () => {
  const { updatedAt } = JSON.parse(read("data/weekly-hot.json"));
  const phrase = `product dataset was updated on ${updatedAt}.`;
  assert.ok(JSON.stringify(graphs().find(g => g["@type"] === "FAQPage")).includes(phrase));
  assert.ok(llms.includes(phrase));
});

// 정적 영문 SEO 가이드 5페이지 검증 (pilot)
// - 본문 텍스트가 HTML에 직접 들어 있고(JS 렌더링 의존 없음), canonical·hreflang·sitemap이 자기 자신과 일치한다.
// - 금지 문구(최저가·price comparison·Compare prices·丽珠兰) 0건, 의약품 가격/구매 링크 없음, 내부 링크·에셋 깨짐 없음.
// - 표시한 가격·평점은 data/weekly-hot.json의 확인된 값과 일치한다.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "https://k-beauty-radar-pied.vercel.app";
const TODAY = "2026-12-24";
const SLUGS = [
  "korea-pharmacy-guide",
  "olive-young-best-sellers",
  "daiso-beauty-picks",
  "korea-pharmacy-acne-care",
  "korean-sunscreen-guide",
];
const PHARMACY_SLUGS = ["korea-pharmacy-guide", "korea-pharmacy-acne-care"];

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const pages = Object.fromEntries(SLUGS.map((s) => [s, read(`en/${s}/index.html`)]));
const data = JSON.parse(read("data/weekly-hot.json"));

const decode = (s) => s
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ");

function visibleText(html) {
  const body = (html.split(/<body[^>]*>/i)[1] || html)
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decode(body).replace(/\s+/g, " ").trim();
}
const text = Object.fromEntries(SLUGS.map((s) => [s, visibleText(pages[s])]));

const anchors = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map((m) => m[1]);
const unescapeAttr = (s) => decode(s).replace(/&amp;/g, "&");

function resolveLocal(href, slug) {
  let p = href.split("#")[0].split("?")[0];
  if (!p) return null;
  if (p.startsWith(ORIGIN)) p = p.slice(ORIGIN.length) || "/";
  if (/^[a-z]+:/i.test(p)) return { external: true, href };
  let abs = p.startsWith("/") ? path.join(ROOT, p.slice(1)) : path.resolve(ROOT, "en", slug, p);
  if (p.endsWith("/") || (fs.existsSync(abs) && fs.statSync(abs).isDirectory())) abs = path.join(abs, "index.html");
  return { external: false, file: abs, rel: path.relative(ROOT, abs).split(path.sep).join("/") };
}

test("정적 영문 5페이지 존재 · 본문 텍스트가 HTML에 직접 들어 있고 JS에 의존하지 않는다", () => {
  for (const slug of SLUGS) {
    const file = path.join(ROOT, "en", slug, "index.html");
    assert.ok(fs.existsSync(file), `파일이 있어야 한다: en/${slug}/index.html`);
    const html = pages[slug];
    assert.ok(html.length > 6000, `${slug}: 파일이 너무 작다`);
    assert.doesNotMatch(html, /<script\b/i, `${slug}: 정적 페이지에 스크립트가 없다(본문은 HTML에 직접)`);
    assert.doesNotMatch(html, /<style\b/i, `${slug}: 스타일은 공용 CSS(en-pages.css)를 쓴다`);
    const words = text[slug].split(/\s+/).filter(Boolean);
    assert.ok(words.length >= 500, `${slug}: 본문 단어 수가 충분하다 (${words.length})`);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1, `${slug}: h1은 하나`);
    assert.match(html, /<html lang="en">/, `${slug}: html lang=en`);
    assert.match(text[slug], new RegExp(`Updated: ${TODAY}`), `${slug}: 확인일 표기`);
  }
});

test("head: title·description·canonical·hreflang(en, x-default) 자기 일치, 다른 언어 hreflang 없음", () => {
  const titles = new Set(), descs = new Set(), h1s = new Set();
  for (const slug of SLUGS) {
    const html = pages[slug];
    const self = `${ORIGIN}/en/${slug}/`;
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    assert.ok(title && title.length >= 30 && title.length <= 80, `${slug}: title 길이 (${title})`);
    const desc = (html.match(/<meta name="description" content="([^"]+)"/) || [])[1];
    assert.ok(desc && desc.length >= 80 && desc.length <= 200, `${slug}: meta description 길이 (${desc && desc.length})`);
    assert.ok(title.endsWith(")") || /2026|Guide|Picks/i.test(title), `${slug}: title에 주제·연도`);
    titles.add(title); descs.add(decode(desc));

    const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]+>/g, "").trim();
    assert.ok(h1.length >= 20, `${slug}: h1`);
    h1s.add(h1);

    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(canonicals, [self], `${slug}: canonical은 자기 자신 하나`);

    const alts = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(alts.sort(), [["en", self], ["x-default", self]].sort(), `${slug}: hreflang en·x-default 자기 자신만`);

    assert.match(html, new RegExp(`<meta property="og:url" content="${self.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" />`), `${slug}: og:url`);
    assert.match(html, new RegExp(`<meta property="og:image" content="${ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/assets/og-image.png" />`), `${slug}: og:image`);
    assert.match(html, new RegExp(`<meta property="og:title" content="${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" />`), `${slug}: og:title = title`);
  }
  assert.equal(titles.size, SLUGS.length, "title이 페이지마다 다르다");
  assert.equal(descs.size, SLUGS.length, "description이 페이지마다 다르다");
  assert.equal(h1s.size, SLUGS.length, "h1이 페이지마다 다르다");
});

test("공통 요소: 메인 앱(/)으로 가는 버튼 · 5페이지 상호 링크 · 스타일·아이콘 에셋", () => {
  for (const slug of SLUGS) {
    const html = pages[slug];
    const hrefs = anchors(html);
    assert.ok(hrefs.filter((h) => h === "/").length >= 2, `${slug}: 메인 앱으로 가는 링크 2개 이상(헤더·CTA)`);
    assert.match(html, /<a class="cta" href="\/">/, `${slug}: 메인 앱 CTA 버튼`);
    for (const other of SLUGS) {
      assert.ok(hrefs.includes(`/en/${other}/`), `${slug}: ${other}로 가는 링크`);
    }
    assert.match(html, new RegExp(`<a href="/en/${slug}/" aria-current="page">`), `${slug}: 내비 자기 표시`);
    assert.match(html, /<link rel="stylesheet" href="\.\.\/en-pages\.css" \/>/, `${slug}: 공용 CSS`);
    assert.ok(fs.existsSync(path.join(ROOT, "en", "en-pages.css")), "en/en-pages.css가 있다");
  }
});

test("내부 링크·에셋 깨짐 없음 — 모든 링크는 사이트 내부이고 실제 파일로 이어진다", () => {
  for (const slug of SLUGS) {
    const html = pages[slug];
    for (const raw of anchors(html)) {
      const href = unescapeAttr(raw);
      const r = resolveLocal(href, slug);
      assert.ok(r, `${slug}: 빈 링크 "${href}"`);
      assert.equal(r.external, false, `${slug}: 외부 링크 없음(구매·제휴 링크 금지) — ${href}`);
      assert.ok(fs.existsSync(r.file), `${slug}: 깨진 링크 ${href} → ${r.rel}`);
      assert.ok(r.rel === "index.html" || r.rel.startsWith("en/"), `${slug}: 사이트 내부 페이지만 가리킨다 — ${href}`);
    }
    const assets = [
      ...[...html.matchAll(/<link rel="(?:icon|apple-touch-icon|stylesheet)" href="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]),
    ];
    assert.ok(assets.length >= 3, `${slug}: 스타일·아이콘·로고`);
    for (const raw of assets) {
      const r = resolveLocal(unescapeAttr(raw), slug);
      assert.ok(r && !r.external && fs.existsSync(r.file), `${slug}: 깨진 에셋 ${raw}`);
    }
    assert.ok(fs.existsSync(path.join(ROOT, "assets", "og-image.png")), "og-image.png 존재");
  }
});

test("금지 문구 0건 · 허위 리뷰/평점 JSON-LD 없음 · 의약품 가격·구매 링크 없음", () => {
  const banned = [/최저가/i, /price\s+comparison/i, /compare\s+prices/i, /丽珠兰|丽珠蘭/, /리쥬비넥스\s*재생/,
    /best\s+price\s+guarantee/i, /lowest\s+price/i, /guaranteed?\s+(?:lowest|results?|cure)/i, /100%\s+(?:cure|guaranteed)/i];
  for (const slug of SLUGS) {
    const html = pages[slug];
    for (const re of banned) assert.doesNotMatch(html + " " + text[slug], re, `${slug}: 금지 문구 ${re}`);
    assert.ok(!/aggregateRating|\bAggregateRating\b|"@type"\s*:\s*"Review"/.test(html), `${slug}: 평점·리뷰 JSON-LD 없음`);
    assert.ok(!/itemprop="(?:ratingValue|reviewCount|aggregateRating)"/.test(html), `${slug}: 리뷰 마크업 없음`);
    assert.ok(!/(?:oliveyoung\.co\.kr|coupang\.com|search\.shopping\.naver\.com|brand\.naver\.com|daisomall\.co\.kr)/.test(html), `${slug}: 판매처 구매 링크 없음`);
    assert.ok(!/affiliate/i.test(html), `${slug}: 제휴 링크 없음`);
  }
  for (const slug of PHARMACY_SLUGS) {
    assert.ok(!/₩\s*[\d,]+/.test(text[slug]), `${slug}: 의약품 페이지에 가격 금액 비노출`);
    assert.ok(!/\bKRW\b|\bwon\b/i.test(text[slug].replace(/Korean won/gi, "")), `${slug}: 통화 금액 비노출`);
    assert.match(text[slug], /not medical advice/i, `${slug}: 의료 면책`);
    assert.match(pages[slug], /Show this screen to any Korean pharmacist/i, `${slug}: 약사 문의 카드 톤`);
  }
  assert.match(text["korea-pharmacy-guide"], /이 제품이 있나요\? 사용법과 주의사항을 알려 주세요\./, "약사 문의 카드 한국어 문구 유지");
});

test("표시한 가격·평점은 data/weekly-hot.json에서 확인된 값만 사용한다", () => {
  const label = { oliveyoung: "Olive Young", daiso: "Daiso", glowpick: "Glowpick" };
  const prices = new Set(), ratings = new Set();
  for (const b of data.beauty) {
    if (b.fixedPrice) prices.add(b.fixedPrice);
    for (const o of b.offers || []) if (o.store === "oliveyoung" && o.checkedAt === TODAY) prices.add(o.productPrice);
    if (b.rating && label[b.rating.src]) ratings.add(`${b.rating.score}|${b.rating.reviews}|${label[b.rating.src]}`);
  }
  for (const slug of ["olive-young-best-sellers", "daiso-beauty-picks", "korean-sunscreen-guide"]) {
    const html = pages[slug];
    const lines = [...html.matchAll(/<p class="price-line">([\s\S]*?)<\/p>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, " ")));
    assert.ok(lines.length >= 9, `${slug}: 가격 줄이 아이템 수만큼 있다 (${lines.length})`);
    for (const line of lines) {
      const m = line.match(/(?:Olive Young: ₩([\d,]+)|Daiso fixed price: ₩([\d,]+))/);
      assert.ok(m, `${slug}: 가격 줄 형식 — ${line.slice(0, 60)}`);
      const amount = Number((m[1] || m[2]).replace(/,/g, ""));
      assert.ok(prices.has(amount), `${slug}: 확인되지 않은 가격 ₩${amount}`);
      if (slug === "olive-young-best-sellers") assert.match(line, /Olive Young: ₩/, "Olive Young 페이지만 올리브영 가격");
      if (slug === "daiso-beauty-picks") assert.match(line, /Daiso fixed price: ₩/, "Daiso 페이지는 다이소 정가만");
      assert.match(line, new RegExp(TODAY), `${slug}: 가격 확인일 ${TODAY}`);
    }
    const shown = [...html.matchAll(/Rating (\d\.\d)\/5 \(([\d,]+) reviews, (Olive Young|Glowpick|Daiso)\)/g)];
    assert.ok(shown.length >= 9, `${slug}: 평점 줄이 아이템 수만큼 있다 (${shown.length})`);
    for (const m of shown) {
      const key = `${m[1]}|${Number(m[2].replace(/,/g, ""))}|${m[3]}`;
      assert.ok(ratings.has(key), `${slug}: 데이터에 없는 평점 ${key}`);
    }
  }
  for (const slug of PHARMACY_SLUGS) {
    assert.equal((pages[slug].match(/Rating \d\.\d\/5/g) || []).length, 0, `${slug}: 약국 페이지에 평점 없음`);
  }
});

test("페이지별 고유 본문(얇은 중복 페이지 방지): 5단어 묶음의 대부분이 다른 페이지와 겹치지 않는다", () => {
  const grams = Object.fromEntries(SLUGS.map((s) => {
    const words = text[s].toLowerCase().match(/[a-z0-9]+/g) || [];
    const set = new Set();
    for (let i = 0; i < words.length - 4; i++) set.add(words.slice(i, i + 5).join(" "));
    return [s, set];
  }));
  for (const slug of SLUGS) {
    const others = new Set();
    for (const o of SLUGS) if (o !== slug) for (const g of grams[o]) others.add(g);
    const unique = [...grams[slug]].filter((g) => !others.has(g));
    const ratio = unique.length / grams[slug].size;
    assert.ok(unique.length >= 500 && ratio >= 0.5, `${slug}: 고유 본문 비율이 충분하다 (${unique.length}/${grams[slug].size}, ${(ratio * 100).toFixed(0)}%)`);
  }
  assert.match(text["olive-young-best-sellers"], /Torriden[\s\S]*DIVE-IN[\s\S]*₩16,500/, "올리브영 데이터");
  assert.match(text["daiso-beauty-picks"], /VT · Reedle Shot 100[\s\S]*₩3,000[\s\S]*₩5,000/, "다이소 데이터");
  assert.match(text["korean-sunscreen-guide"], /SPF 50\+|SPF50\+[\s\S]*PA\+\+\+\+/, "선크림 지표 안내");
  assert.match(text["korea-pharmacy-acne-care"], /Acnon Cream[\s\S]*Noscarna Gel[\s\S]*Hydroquinone/i, "여드름 품목 안내");
  assert.match(text["korea-pharmacy-guide"], /Rejuvenex PDRN Cream[\s\S]*Noscarna Gel[\s\S]*Artificial Tears/i, "약국 10품목 안내");
});

test("sitemap.xml: 5개 /en/{slug}/ URL 수록 + lastmod 2026-12-24, 홈 유지", () => {
  const sitemap = read("sitemap.xml");
  const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const byLoc = new Map(blocks.map((b) => [(b.match(/<loc>([^<]+)<\/loc>/) || [])[1], b]));
  assert.ok(byLoc.has(`${ORIGIN}/`), "홈 URL 유지");
  for (const slug of SLUGS) {
    const loc = `${ORIGIN}/en/${slug}/`;
    assert.ok(byLoc.has(loc), `sitemap에 ${loc}`);
    assert.match(byLoc.get(loc), new RegExp(`<lastmod>${TODAY}</lastmod>`), `${slug}: lastmod ${TODAY}`);
  }
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length, "중복 URL 없음");
});

test("vercel.json에 /en 정적 페이지를 가리는 rewrite가 없다", () => {
  const cfg = JSON.parse(read("vercel.json"));
  assert.ok(!cfg.rewrites || cfg.rewrites.length === 0, "모든 경로를 /로 보내는 rewrite가 없어 /en/... 정적 파일이 우선 서빙된다");
});

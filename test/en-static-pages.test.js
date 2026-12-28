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
// 2026-12-28 주간 갱신: 올리브영 카드의 가격·배송비·확인일은 12-28에 다시 확인한 값이다(다이소 카드·페이지 배지는 12-24 유지).
const OY_CHECKED = "2026-12-28";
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

const SOURCE_LABEL = { oliveyoung: "Olive Young", daiso: "Daiso", glowpick: "Glowpick" };
const DATA_BY_ID = new Map(data.beauty.map((b) => [b.id, b]));
// 아누아 국내 350mL(올리브영 A000000252696): #34 가격 보류 SKU.
// 확인된 국내 공식명만 쓰고 가격·배송비는 표시하지 않는다.
const HELD_SKU = "A000000252696";
const OFFICIAL_NAME_EN = {
  "cos_anua-heartleaf-77-toner": "Heartleaf 77 Hyaluronic Acid Soothing Toner, 350mL",
};
const OFFICIAL_NAME_KO = {
  "cos_anua-heartleaf-77-toner": "어성초 77 히알루론산 수분 진정 토너 350mL",
};
const goodsNoOf = (url) => {
  const m = String(url).match(/[?&]goodsNo=([A-Za-z0-9]+)/);
  return m ? m[1] : null;
};
const stripTags = (s) => decode(String(s).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? decode(m[1]) : null;
};

function pageCards(slug) {
  return [...pages[slug].matchAll(/<article class="card"([^>]*)>([\s\S]*?)<\/article>/g)].map((m) => {
    const body = m[2];
    const priceMatch = body.match(/<p class="price-line"([^>]*)>([\s\S]*?)<\/p>/);
    assert.ok(priceMatch, `${slug}: 카드에 price-line이 있어야 한다`);
    const priceAttrs = priceMatch[1];
    const priceInner = priceMatch[2];
    const smallMatch = priceInner.match(/<small>([\s\S]*?)<\/small>/);
    return {
      itemId: attr(m[1], "data-item"),
      h3: stripTags((body.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1] || ""),
      sub: stripTags((body.match(/<p class="sub">([\s\S]*?)<\/p>/) || [])[1] || ""),
      line: stripTags(priceInner),
      small: smallMatch ? stripTags(smallMatch[1]) : "",
      sku: attr(priceAttrs, "data-sku"),
      seller: attr(priceAttrs, "data-seller"),
      price: attr(priceAttrs, "data-price"),
      shipping: attr(priceAttrs, "data-shipping"),
      freeOver: attr(priceAttrs, "data-free-over"),
      pack: attr(priceAttrs, "data-pack"),
      checked: attr(priceAttrs, "data-checked"),
      priceStatus: attr(priceAttrs, "data-price-status"),
    };
  });
}

test("가격·평점은 카드마다 같은 행(SKU·제품명·판매처·가격·배송·팩·확인일·평점)과 일치한다", () => {
  const targets = { "olive-young-best-sellers": 10, "daiso-beauty-picks": 10, "korean-sunscreen-guide": 9 };
  const norm = (s) => s.toLowerCase().replace(/×/g, "x").replace(/\s+/g, " ");
  for (const [slug, count] of Object.entries(targets)) {
    const cards = pageCards(slug);
    assert.equal(cards.length, count, `${slug}: 카드 수`);
    const seenItems = new Set(), seenSkus = new Set();
    for (const c of cards) {
      assert.ok(c.itemId && DATA_BY_ID.has(c.itemId), `${slug}: data-item이 weekly-hot.json에 있어야 한다 (${c.itemId})`);
      assert.ok(!seenItems.has(c.itemId), `${slug}: 같은 item이 두 번 나오면 안 된다 (${c.itemId})`);
      seenItems.add(c.itemId);
      const item = DATA_BY_ID.get(c.itemId);

      // 제품명 — 카드 h3가 같은 행의 브랜드·제품명과 일치
      const rest = item.title.en.startsWith(item.brand) ? item.title.en.slice(item.brand.length).trim() : item.title.en;
      const sameName = (a, b) => norm(a).replace(/\s*([+()])\s*/g, " $1 ") === norm(b).replace(/\s*([+()])\s*/g, " $1 ");
      assert.ok(norm(c.h3).includes(norm(item.brand)), `${slug}: ${c.itemId} h3에 브랜드(${item.brand})`);
      if (OFFICIAL_NAME_EN[c.itemId]) {
        assert.ok(norm(c.h3).includes(norm(OFFICIAL_NAME_EN[c.itemId])), `${slug}: ${c.itemId} h3에 국내 공식명(${OFFICIAL_NAME_EN[c.itemId]})`);
      } else {
        assert.ok(norm(c.h3).includes(norm(rest)) || sameName(c.h3, `${item.brand} ${rest}`), `${slug}: ${c.itemId} h3에 제품명(${rest})`);
      }

      // 평점 — 같은 행의 rating
      const rm = c.sub.match(/Rating (\d\.\d)\/5 \(([\d,]+) reviews, (Olive Young|Glowpick|Daiso)\)/);
      assert.ok(rm, `${slug}: ${c.itemId} 평점 줄 형식 — ${c.sub}`);
      assert.ok(item.rating, `${slug}: ${c.itemId} 데이터에 평점이 있어야 한다`);
      assert.equal(rm[1], Number(item.rating.score).toFixed(1), `${slug}: ${c.itemId} 평점`);
      assert.equal(Number(rm[2].replace(/,/g, "")), item.rating.reviews, `${slug}: ${c.itemId} 리뷰 수`);
      assert.equal(rm[3], SOURCE_LABEL[item.rating.src], `${slug}: ${c.itemId} 평점 출처`);

      // 확인일·팩
      const cardDate = c.seller === "oliveyoung" ? OY_CHECKED : TODAY;
      assert.equal(c.checked, cardDate, `${slug}: ${c.itemId} data-checked`);
      assert.match(c.small, new RegExp(`Checked ${cardDate}`), `${slug}: ${c.itemId} 확인일 표시`);
      assert.ok(c.pack, `${slug}: ${c.itemId} data-pack`);
      assert.match(c.small, /Pack:/, `${slug}: ${c.itemId} Pack 표시 — ${c.small}`);
      if (!["not-listed", "not-confirmed"].includes(c.pack)) {
        const hay = [item.title?.en, item.desc?.en, item.note?.en, OFFICIAL_NAME_EN[c.itemId], OFFICIAL_NAME_KO[c.itemId]].filter(Boolean).map(norm).join(" | ");
        assert.ok(hay.includes(norm(c.pack)), `${slug}: ${c.itemId} 팩(${c.pack})이 데이터에 있어야 한다`);
      }

      if (c.seller === "oliveyoung") {
        assert.ok(c.sku && !seenSkus.has(c.sku), `${slug}: SKU 중복이거나 비었다 (${c.sku})`);
        seenSkus.add(c.sku);
        const offers = (item.offers || []).filter((o) => o.store === "oliveyoung" && o.checkedAt === OY_CHECKED && goodsNoOf(o.url) === c.sku);
        assert.equal(offers.length, 1, `${slug}: ${c.itemId} SKU ${c.sku}가 같은 행에 있어야 한다`);
        const o = offers[0];
        if (c.priceStatus === "check-store") {
          // 조선미녀 단품 SKU(A000000188610): 용량·팩이 확인되지 않았으므로 ₩15,000을 표시하지 않고 확인 안내로 대체
          assert.equal(c.itemId, "cos_beautyofjoseon-rice-sunscreen", `${slug}: 확인 안내는 미확정 단일 SKU에만`);
          assert.equal(c.sku, "A000000188610", `${slug}: 미확정 단품 SKU`);
          assert.equal(c.price, ""); assert.equal(c.shipping, ""); assert.equal(c.freeOver, ""); assert.equal(c.pack, "not-confirmed");
          assert.match(c.line, /Check current pack\/price on official store/, `${slug}: 확인 안내 문구`);
          assert.doesNotMatch(c.line, /Olive Young:\s*₩/, `${slug}: 미확정 가격을 표시하지 않는다`);
          assert.doesNotMatch(c.line, /₩15,000/, `${slug}: 단품 ₩15,000을 표시하지 않는다`);
          if (/₩24,000/.test(c.line)) {
            assert.match(c.line, /50mL×2/, `${slug}: 24,000은 50mL×2 팩에만`);
            assert.match(c.line, /A000000188876/, `${slug}: 24,000은 2팩 SKU에만`);
            assert.match(c.line, /not the same pack/i, `${slug}: 같은 SKU 아님 표시`);
          }
        } else if (c.priceStatus === "price-hold") {
          // 아누아 국내 350mL(A000000252696): #34 가격 보류 정책. 가격·배송비를 표시하지 않고 공식명·중립 안내만 둔다.
          assert.equal(c.itemId, "cos_anua-heartleaf-77-toner", `${slug}: 가격 보류는 아누아 보류 SKU에만`);
          assert.equal(c.sku, HELD_SKU, `${slug}: 아누아 국내 350mL SKU`);
          assert.equal(c.price, "", `${slug}: 보류 SKU data-price는 비어야 한다`);
          assert.equal(c.shipping, "", `${slug}: 보류 SKU data-shipping은 비어야 한다`);
          assert.equal(c.freeOver, "", `${slug}: 보류 SKU data-free-over는 비어야 한다`);
          assert.equal(c.pack, "350mL", `${slug}: 확인된 용량 350mL`);
          assert.match(c.line, /Check current price on official store/, `${slug}: 보류 SKU 중립 가격 안내`);
          assert.doesNotMatch(c.line, /Olive Young:\s*₩/, `${slug}: 보류 SKU 가격을 표시하지 않는다`);
          assert.doesNotMatch(c.line, /₩\s*[\d,]+/, `${slug}: 보류 SKU 금액 비노출`);
          assert.doesNotMatch(c.line, /22800|22,800/, `${slug}: 보류 SKU 가격(22,800) 비노출`);
          assert.doesNotMatch(c.line, /free\s+shipping/i, `${slug}: 보류 SKU 무료배송 표기 없음`);
          assert.ok(c.line.includes(OFFICIAL_NAME_EN[c.itemId]), `${slug}: 보류 SKU 국내 350mL 공식 영문명`);
          assert.ok(c.line.includes(OFFICIAL_NAME_KO[c.itemId]), `${slug}: 보류 SKU 국내 350mL 공식 국문명`);
          assert.match(c.small, new RegExp(`SKU ${HELD_SKU}`), `${slug}: 보류 SKU 표시`);
        } else {
          assert.equal(c.price, String(o.productPrice), `${slug}: ${c.itemId} 가격`);
          assert.equal(c.shipping, String(o.shipping), `${slug}: ${c.itemId} 배송비`);
          assert.equal(c.freeOver, String(o.freeOver ?? ""), `${slug}: ${c.itemId} 무료배송 기준`);
          assert.match(c.small, new RegExp(`SKU ${c.sku}`), `${slug}: ${c.itemId} SKU 표시`);
          assert.match(c.line, new RegExp(`Olive Young: ₩${o.productPrice.toLocaleString("en-US")}`), `${slug}: ${c.itemId} 가격 표시`);
          const amounts = [...c.line.matchAll(/₩([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
          const expected = o.shipping === 0 ? [o.productPrice] : [o.productPrice, o.shipping, o.freeOver];
          assert.deepEqual(amounts, expected, `${slug}: ${c.itemId} 금액은 같은 행의 가격·배송비·무료 기준뿐이어야 한다`);
          if (o.shipping === 0) assert.match(c.line, /free shipping/, `${slug}: ${c.itemId} 무료배송 표기`);
          else assert.match(c.line, new RegExp(`\\+ ₩${o.shipping.toLocaleString("en-US")} shipping \\(free over ₩${o.freeOver.toLocaleString("en-US")}\\)`), `${slug}: ${c.itemId} 배송비 문구`);
        }
      } else if (c.seller === "daiso") {
        assert.equal(c.sku, "daiso-fixed");
        assert.equal(item.channel, "daiso", `${slug}: ${c.itemId} 다이소 채널`);
        assert.ok(Number.isInteger(item.fixedPrice), `${slug}: ${c.itemId} fixedPrice`);
        assert.equal(c.price, String(item.fixedPrice), `${slug}: ${c.itemId} 다이소 가격`);
        assert.match(c.small, /SKU not in dataset \(Daiso listing\)/, `${slug}: ${c.itemId} 다이소 SKU 안내`);
        assert.match(c.line, new RegExp(`Daiso dataset price: ₩${item.fixedPrice.toLocaleString("en-US")} — confirm in-store`), `${slug}: ${c.itemId} 다이소 가격 문구`);
        const amounts = [...c.line.matchAll(/₩([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
        assert.deepEqual(amounts, [item.fixedPrice], `${slug}: ${c.itemId} 다이소 금액은 같은 행의 정가뿐이어야 한다`);
      } else {
        assert.fail(`${slug}: 알 수 없는 판매처 ${c.seller}`);
      }
    }
  }
  for (const slug of PHARMACY_SLUGS) {
    assert.equal((pages[slug].match(/Rating \d\.\d\/5/g) || []).length, 0, `${slug}: 약국 페이지에 평점 없음`);
  }
});

test("PR #39 재검수: 보류 SKU A000000252696(아누아) 가격·무료배송을 행 단위로 거부한다", () => {
  const heldPrice = /₩\s*22,800|22,800|22800/;
  const heldFree = /free\s+shipping/i;
  for (const slug of SLUGS) {
    const html = pages[slug];
    // 보류 SKU가 있는 price-line은 속성부터 가격·배송비가 비어 있어야 한다
    for (const m of html.matchAll(/<p class="price-line"([^>]*)>([\s\S]*?)<\/p>/g)) {
      if (attr(m[1], "data-sku") !== HELD_SKU) continue;
      assert.equal(slug, "olive-young-best-sellers", "보류 SKU price-line은 올영 페이지에만");
      assert.equal(attr(m[1], "data-price"), "", `${slug}: data-price는 비어야 한다`);
      assert.equal(attr(m[1], "data-shipping"), "", `${slug}: data-shipping은 비어야 한다`);
      assert.equal(attr(m[1], "data-free-over"), "", `${slug}: data-free-over는 비어야 한다`);
      assert.equal(attr(m[1], "data-price-status"), "price-hold", `${slug}: 가격 보류 상태 표시`);
      const line = stripTags(m[2]);
      assert.doesNotMatch(line, /₩/, `${slug}: 보류 SKU 본문에 금액 없음`);
      assert.doesNotMatch(line, heldFree, `${slug}: 보류 SKU 무료배송 문구 없음`);
      assert.match(line, /Check current price on official store/i, `${slug}: 보류 SKU 중립 안내`);
      assert.ok(line.includes(OFFICIAL_NAME_EN["cos_anua-heartleaf-77-toner"]), `${slug}: 보류 SKU 공식 영문명`);
      assert.ok(line.includes(OFFICIAL_NAME_KO["cos_anua-heartleaf-77-toner"]), `${slug}: 보류 SKU 공식 국문명`);
    }
    // 페이지 어디에도(속성·본문) 보류 SKU의 가격과 무료배송 표기가 없다
    assert.doesNotMatch(html, new RegExp(`data-sku="${HELD_SKU}"[^>]*data-price="(?!")`), `${slug}: 보류 SKU data-price 값`);
    assert.doesNotMatch(html, new RegExp(`data-sku="${HELD_SKU}"[^>]*data-shipping="(?!")`), `${slug}: 보류 SKU data-shipping 값`);
    assert.doesNotMatch(html + " " + text[slug], heldPrice, `${slug}: 보류 SKU 가격 22,800 비노출`);
    assert.doesNotMatch(text[slug], /A000000252696[\s\S]{0,240}free\s+shipping/i, `${slug}: 보류 SKU 무료배송 표기 없음`);
  }
  // 보류 SKU 카드가 실제로 1장 있고 상태가 price-hold다(빈 통과 방지)
  const heldCards = pageCards("olive-young-best-sellers").filter((c) => c.sku === HELD_SKU);
  assert.equal(heldCards.length, 1, "아누아 보류 SKU 카드 1장");
  assert.equal(heldCards[0].itemId, "cos_anua-heartleaf-77-toner");
  assert.equal(heldCards[0].priceStatus, "price-hold");
  assert.equal(heldCards[0].price, "");
});

test("PR #39 검수 지적 반영: 약국 단정 문구 삭제·다이소 동일가·근거 없는 판매량 문구 제거", () => {
  const pharmacy = PHARMACY_SLUGS.map((s) => pages[s] + " " + text[s]).join("\n");
  const pharmacyBanned = [
    /\bnight only\b/i, /\bonly at night\b/i, /\bat night on spots\b/i,
    /SPF\s*50\+/i, /sunscreen required/i,
    /hydrocolloid\s+100%/i, /100%\s+hydrocolloid/i, /42\s*[–-]\s*84/,
    /Easyderm/i, /이지덤/, /Madecassol/i, /마데카솔/, /neomycin/i, /네오마이신/, /Ceramide Cream/i,
  ];
  for (const re of pharmacyBanned) assert.doesNotMatch(pharmacy, re, `약국 2페이지: 지적 문구 ${re}`);
  for (const slug of PHARMACY_SLUGS) {
    assert.match(text[slug], /Ask a pharmacist about timing and sun protection/i, `${slug}: 약사 문의로 대체`);
    assert.match(text[slug], /ask a pharmacist which hydrocolloid patch fits your skin/i, `${slug}: 일반 패치 안내`);
  }

  const daiso = pages["daiso-beauty-picks"] + " " + text["daiso-beauty-picks"];
  for (const re of [/same at every/i, /every store/i, /fixed price/i, /price on the shelf is the price you pay/i,
    /million units/i, /over [\d,]+ (?:reviews|units)/i, /gathered reviews quickly/i]) {
    assert.doesNotMatch(daiso, re, `다이소 페이지: 지적 문구 ${re}`);
  }
  assert.match(text["daiso-beauty-picks"], /Prices shown from dataset; confirm in-store/i, "다이소 페이지: 중립 가격 안내");
  for (const slug of SLUGS) {
    assert.doesNotMatch(pages[slug], /same at every store/i, `${slug}: 모든 점포 동일가 문구 없음`);
    assert.doesNotMatch(pages[slug], /25 million bottles/i, `${slug}: 근거 없는 판매량`);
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

test("sitemap.xml: 5개 /en/{slug}/ URL 수록 + 페이지별 lastmod, 홈 유지", () => {
  const sitemap = read("sitemap.xml");
  const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const byLoc = new Map(blocks.map((b) => [(b.match(/<loc>([^<]+)<\/loc>/) || [])[1], b]));
  assert.ok(byLoc.has(`${ORIGIN}/`), "홈 URL 유지");
  for (const slug of SLUGS) {
    const loc = `${ORIGIN}/en/${slug}/`;
    assert.ok(byLoc.has(loc), `sitemap에 ${loc}`);
    const modified = ["olive-young-best-sellers", "korean-sunscreen-guide"].includes(slug) ? "2026-12-28" : TODAY;
    assert.ok(byLoc.get(loc).includes(`<lastmod>${modified}</lastmod>`), slug);
  }
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locs).size, locs.length, "중복 URL 없음");
});

test("vercel.json에 /en 정적 페이지를 가리는 rewrite가 없다", () => {
  const cfg = JSON.parse(read("vercel.json"));
  assert.ok(!cfg.rewrites || cfg.rewrites.length === 0, "모든 경로를 /로 보내는 rewrite가 없어 /en/... 정적 파일이 우선 서빙된다");
});

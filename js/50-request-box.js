// v29 (2026-12-17): 비공개 제품 요청함 — 검색 결과가 0건일 때만 보이는 1줄 요청 상자
//  - 로그인·이메일 없음. 보내는 것: 제품 이름 1줄(1~100자) + 지금 화면 언어.
//  - 서버: api/request-product.js → Supabase product_requests (supabase/migration_v6_product_requests.sql)
//    서버가 IP를 해시해 24시간 5건까지만 받는다. 이 기기에서도 하루 3건까지만 보낸다(localStorage).
//  - 노출 판단은 순수 함수 filterPharmItems · filterBeauty · requestBoxVisible(05-pure.js)을 그대로 쓴다.
const REQ_DAY_KEY = "kbr_req_day";
const REQ_DAY_LIMIT = 3;
const REQ_WHY = { empty: "reqEmpty", too_long: "reqTooLong", link: "reqLink" };

function reqToday() {
  return typeof todayISO === "function" ? todayISO(new Date()) : new Date().toISOString().slice(0, 10);
}

/** 이 기기에서 오늘 보낸 요청 수 */
function reqDayCount() {
  try {
    const v = JSON.parse(localStorage.getItem(REQ_DAY_KEY) || "null");
    if (v && v.d === reqToday() && Number.isInteger(v.n) && v.n >= 0) return v.n;
  } catch (_) { /* 저장값이 깨졌으면 0부터 */ }
  return 0;
}

function reqDayBump() {
  try { localStorage.setItem(REQ_DAY_KEY, JSON.stringify({ d: reqToday(), n: reqDayCount() + 1 })); } catch (_) { /* 저장 못 해도 전송은 그대로 */ }
}

function reqMsg(text, kind) {
  const el = document.getElementById("req-msg");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("warn", kind === "warn");
  el.classList.toggle("on", kind === "on");
}

/** 약국·화장품 검색 결과가 모두 0건이면 요청 상자를 보여 준다(그 외에는 숨긴다). */
function renderRequestBox() {
  const box = document.getElementById("request-box");
  if (!box) return;
  const d = t();
  const lang = state.lang || "en";
  const title = document.getElementById("req-title");
  const input = document.getElementById("req-text");
  const send = document.getElementById("req-send");
  if (title) title.textContent = d.reqTitle;
  if (input) input.placeholder = d.reqPh;
  if (send) send.textContent = d.reqSend;

  const query = state.query.trim();
  let pharm = 0;
  let beauty = -1;   // 화장품 데이터를 아직 못 읽었으면 -1 = 모름
  if (query) {
    pharm = filterPharmItems(orderedItems(), { cat: state.cat, q: state.query, lang }).length;
    if (WEEKLY.status === "ok" && WEEKLY.data) {
      beauty = filterBeauty(WEEKLY.data.beauty, {
        cat: state.bcat, band: state.pband, q: state.query, lang, skin: state.skin,
        priceOnly: state.priceOnly, effect: state.effect, channel: "all", sort: state.sort, age: state.age
      }).length;
    }
  }
  const show = requestBoxVisible(query, pharm, beauty)
    && state.guideTab !== "shade" && state.guideTab !== "picks";   // 셰이드·픽 화면은 검색을 쓰지 않는다
  box.classList.toggle("hidden", !show);
  if (!show) reqMsg("");
}

async function submitProductRequest(e) {
  if (e && e.preventDefault) e.preventDefault();
  const d = t();
  const input = document.getElementById("req-text");
  const send = document.getElementById("req-send");
  if (!input || !send) return;
  const chk = productRequestCheck(input.value);
  if (!chk.ok) return reqMsg(d[REQ_WHY[chk.why]] || d.reqFail, "warn");
  if (reqDayCount() >= REQ_DAY_LIMIT) return reqMsg(d.reqLimited, "warn");

  send.disabled = true;
  reqMsg("");
  try {
    const res = await fetch("/api/request-product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chk.text, lang: state.lang || "en" })
    });
    if (res.status === 429) return reqMsg(d.reqLimited, "warn");
    // 실제로 저장된 경우(201 · stored:true)만 접수로 본다. 202 stored:false(저장소 미설정)·오류는 입력을 남기고 실패 문구
    const body = res.status === 201 ? await res.json().catch(() => null) : null;
    if (!body || body.stored !== true) throw new Error(String(res.status));
    reqDayBump();
    input.value = "";
    reqMsg(d.reqThanks, "on");
  } catch (_) {
    reqMsg(d.reqFail, "warn");
  } finally {
    send.disabled = false;
  }
}

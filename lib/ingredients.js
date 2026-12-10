// 공통 성분 사전 (서버 전용). 클라이언트는 이 결과만 받아서 표시한다.
//
// 매칭 규칙: 입력 텍스트를 소문자로 바꾼 뒤 keys 중 하나라도 포함되면 매칭.
// keys에는 한글명·영문명·흔한 표기 변형을 모두 넣는다.
//
// 출처(성분 분류 기준):
//  - 식품의약품안전처 의약품안전나라(nedrug.mfds.go.kr) 의약품 허가사항의 성분 분류
//    (부신피질호르몬제/외용 항생제/레티노이드/히드로퀴논 함유 제제)
//  - 각 제품 포장의 성분표(리쥬비넥스·노스카나겔·애크논 크림·멜라토닝 크림) — 기존 MVP 데이터 이관
// 문구는 "의학적 진단"이 아니라 "성분 정보 안내"이며, 클라이언트에서 항상
// "약사에게 확인하세요" 문구가 함께 붙는다.

export const LANG_CODES = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"];

export function normLang(lang) {
  return LANG_CODES.includes(lang) ? lang : "en";
}

// 경고 카테고리 → 레벨과 언어별 안내 문구
export const WARN_CATEGORIES = {
  steroid: {
    level: "warn",
    label: {
      en: "Topical steroid", ja: "外用ステロイド", "zh-CN": "外用激素（类固醇）", "zh-TW": "外用類固醇",
      vi: "Corticoid bôi ngoài da", th: "สเตียรอยด์ชนิดทา", ko: "외용 스테로이드"
    },
    reason: {
      en: "Corticosteroid ingredient meant for short-term use. Long-term use, especially on the face, can thin the skin. It is not a daily skincare ingredient.",
      ja: "短期間の使用を前提としたステロイド成分です。顔などへの長期使用で皮膚が薄くなることがあります。毎日のスキンケア成分ではありません。",
      "zh-CN": "属于短期使用的皮质类固醇成分。长期使用（尤其是面部）可能导致皮肤变薄，不属于日常护肤成分。",
      "zh-TW": "屬於短期使用的皮質類固醇成分。長期使用（尤其是臉部）可能使皮膚變薄，不屬於日常保養成分。",
      vi: "Thành phần corticoid dành cho sử dụng ngắn ngày. Dùng lâu dài, nhất là trên mặt, có thể làm mỏng da. Đây không phải thành phần dưỡng da hằng ngày.",
      th: "เป็นสเตียรอยด์สำหรับใช้ระยะสั้น การใช้นานโดยเฉพาะบนใบหน้าอาจทำให้ผิวบางลง ไม่ใช่ส่วนผสมสำหรับบำรุงผิวทุกวัน",
      ko: "단기간 사용을 전제로 한 스테로이드 성분입니다. 얼굴 등에 오래 쓰면 피부가 얇아질 수 있어 매일 쓰는 스킨케어 성분이 아닙니다."
    }
  },
  hydroquinone: {
    level: "warn",
    label: {
      en: "Hydroquinone", ja: "ハイドロキノン", "zh-CN": "氢醌", "zh-TW": "對苯二酚",
      vi: "Hydroquinone", th: "ไฮโดรควิโนน", ko: "히드로퀴논"
    },
    reason: {
      en: "Strong pigment-lightening ingredient. It increases sun sensitivity and is generally not recommended during pregnancy.",
      ja: "作用の強い美白（色素沈着）成分です。紫外線に敏感になりやすく、妊娠中は一般的に推奨されません。",
      "zh-CN": "作用较强的淡斑美白成分，会增加对日光的敏感性，一般不建议孕期使用。",
      "zh-TW": "作用較強的淡斑美白成分，會增加對日光的敏感度，一般不建議懷孕期間使用。",
      vi: "Thành phần làm mờ sắc tố mạnh, làm da nhạy cảm hơn với ánh nắng và thường không được khuyến nghị khi mang thai.",
      th: "ส่วนผสมลดเม็ดสีที่ออกฤทธิ์แรง ทำให้ผิวไวต่อแดดมากขึ้น และโดยทั่วไปไม่แนะนำระหว่างตั้งครรภ์",
      ko: "작용이 강한 미백(색소 개선) 성분입니다. 햇빛에 예민해질 수 있고 임신 중에는 일반적으로 권장되지 않습니다."
    }
  },
  antibiotic: {
    level: "caution",
    label: {
      en: "Antibiotic ointment", ja: "抗生物質軟膏", "zh-CN": "抗生素药膏", "zh-TW": "抗生素藥膏",
      vi: "Thuốc mỡ kháng sinh", th: "ยาปฏิชีวนะชนิดทา", ko: "항생제 연고"
    },
    reason: {
      en: "Antibiotic ingredient for infected wounds. It is not meant for long-term or routine use on acne.",
      ja: "傷の感染に使う抗生物質成分です。ニキビへの長期・日常的な使用を想定したものではありません。",
      "zh-CN": "用于伤口感染的抗生素成分，不适合长期或日常用于痘痘。",
      "zh-TW": "用於傷口感染的抗生素成分，不適合長期或日常用於痘痘。",
      vi: "Thành phần kháng sinh dùng cho vết thương nhiễm trùng, không dành cho việc bôi mụn lâu dài hay hằng ngày.",
      th: "เป็นยาปฏิชีวนะสำหรับแผลติดเชื้อ ไม่ได้มีไว้ใช้กับสิวเป็นประจำหรือระยะยาว",
      ko: "상처 감염에 쓰는 항생제 성분입니다. 여드름에 오래 또는 일상적으로 쓰는 용도가 아닙니다."
    }
  },
  retinoid: {
    level: "caution",
    label: {
      en: "Retinoid (vitamin A)", ja: "レチノイド（ビタミンA）", "zh-CN": "维A类（视黄醇类）", "zh-TW": "維A類（視黃醇類）",
      vi: "Retinoid (vitamin A)", th: "เรตินอยด์ (วิตามินเอ)", ko: "레티노이드(비타민 A)"
    },
    reason: {
      en: "Vitamin A derivative that can cause dryness, irritation and sun sensitivity. Medicinal-strength retinoids are generally avoided during pregnancy.",
      ja: "乾燥・刺激・紫外線への敏感さが出ることがあるビタミンA誘導体です。医薬品レベルのレチノイドは妊娠中は一般的に避けられます。",
      "zh-CN": "维生素A衍生物，可能引起干燥、刺激和光敏感。药用浓度的维A类一般孕期避免使用。",
      "zh-TW": "維生素A衍生物，可能引起乾燥、刺激與光敏感。藥用濃度的維A類一般懷孕期間避免使用。",
      vi: "Dẫn xuất vitamin A có thể gây khô, kích ứng và nhạy cảm với ánh nắng. Retinoid dạng thuốc thường được tránh khi mang thai.",
      th: "อนุพันธ์วิตามินเอ อาจทำให้ผิวแห้ง ระคายเคือง และไวต่อแดด เรตินอยด์ระดับยามักหลีกเลี่ยงระหว่างตั้งครรภ์",
      ko: "건조함·자극·햇빛 민감을 일으킬 수 있는 비타민 A 유도체입니다. 의약품 농도의 레티노이드는 임신 중 일반적으로 피합니다."
    }
  },
  pregnancy: {
    level: "caution",
    label: {
      en: "Pregnancy / nursing caution", ja: "妊娠・授乳中は注意", "zh-CN": "孕期 / 哺乳期注意", "zh-TW": "懷孕 / 哺乳期注意",
      vi: "Thận trọng khi mang thai / cho con bú", th: "ระวังขณะตั้งครรภ์ / ให้นมบุตร", ko: "임신·수유 중 주의"
    },
    reason: {
      en: "Contains an ingredient that is usually flagged for caution during pregnancy or breastfeeding.",
      ja: "妊娠中・授乳中は注意が必要とされることが多い成分が含まれています。",
      "zh-CN": "含有通常在孕期或哺乳期需要注意的成分。",
      "zh-TW": "含有通常在懷孕或哺乳期間需要注意的成分。",
      vi: "Có thành phần thường được lưu ý thận trọng khi mang thai hoặc cho con bú.",
      th: "มีส่วนผสมที่มักต้องระวังระหว่างตั้งครรภ์หรือให้นมบุตร",
      ko: "임신·수유 중 주의가 필요하다고 안내되는 경우가 많은 성분이 들어 있습니다."
    }
  }
};

export const RISK_ENUM = Object.keys(WARN_CATEGORIES);

// kind: "warn"(경고 카테고리로만 표시) | "active"(유효 성분 안내)
export const ING_DB = [
  // --- 주의 성분: 부신피질호르몬제(스테로이드) — 식약처 허가사항 분류 ---
  { id: "hydrocortisone", kind: "warn", cats: ["steroid"], name: { en: "Hydrocortisone", ko: "히드로코르티손" },
    keys: ["히드로코르티손", "하이드로코르티손", "하이드로코티손", "hydrocortisone"] },
  { id: "betamethasone", kind: "warn", cats: ["steroid"], name: { en: "Betamethasone", ko: "베타메타손" },
    keys: ["베타메타손", "betamethasone"] },
  { id: "prednisolone", kind: "warn", cats: ["steroid"], name: { en: "Prednisolone", ko: "프레드니솔론" },
    keys: ["프레드니솔론", "prednisolone"] },
  { id: "dexamethasone", kind: "warn", cats: ["steroid"], name: { en: "Dexamethasone", ko: "덱사메타손" },
    keys: ["덱사메타손", "dexamethasone"] },
  { id: "clobetasol", kind: "warn", cats: ["steroid"], name: { en: "Clobetasol", ko: "클로베타솔" },
    keys: ["클로베타솔", "clobetasol"] },
  { id: "triamcinolone", kind: "warn", cats: ["steroid"], name: { en: "Triamcinolone", ko: "트리암시놀론" },
    keys: ["트리암시놀론", "triamcinolone"] },
  { id: "mometasone", kind: "warn", cats: ["steroid"], name: { en: "Mometasone", ko: "모메타손" },
    keys: ["모메타손", "mometasone"] },
  { id: "desonide", kind: "warn", cats: ["steroid"], name: { en: "Desonide", ko: "데소니드" },
    keys: ["데소니드", "desonide"] },
  { id: "steroid", kind: "warn", cats: ["steroid"], name: { en: "Steroid (corticosteroid)", ko: "스테로이드" },
    keys: ["스테로이드", "corticosteroid", "steroid"] },

  // --- 주의 성분: 히드로퀴논 — 식약처 허가사항(멜라토닝 크림 등) ---
  { id: "hydroquinone", kind: "warn", cats: ["hydroquinone", "pregnancy"], name: { en: "Hydroquinone", ko: "히드로퀴논" },
    keys: ["히드로퀴논", "하이드로퀴논", "hydroquinone"] },

  // --- 주의 성분: 외용 항생제 — 식약처 허가사항 분류 ---
  { id: "fusidic", kind: "warn", cats: ["antibiotic"], name: { en: "Fusidic acid", ko: "푸시드산" },
    keys: ["푸시드산", "퓨시드산", "fusidic", "fusidate"] },
  { id: "mupirocin", kind: "warn", cats: ["antibiotic"], name: { en: "Mupirocin", ko: "무피로신" },
    keys: ["무피로신", "mupirocin"] },
  { id: "neomycin", kind: "warn", cats: ["antibiotic"], name: { en: "Neomycin", ko: "네오마이신" },
    keys: ["네오마이신", "neomycin"] },
  { id: "gentamicin", kind: "warn", cats: ["antibiotic"], name: { en: "Gentamicin", ko: "겐타마이신" },
    keys: ["겐타마이신", "gentamicin"] },
  { id: "bacitracin", kind: "warn", cats: ["antibiotic"], name: { en: "Bacitracin", ko: "바시트라신" },
    keys: ["바시트라신", "bacitracin"] },

  // --- 주의 성분: 레티노이드 — 식약처 허가사항(트레티노인·아다팔렌 외용제) ---
  { id: "tretinoin", kind: "warn", cats: ["retinoid", "pregnancy"], name: { en: "Tretinoin", ko: "트레티노인" },
    keys: ["트레티노인", "tretinoin"] },
  { id: "isotretinoin", kind: "warn", cats: ["retinoid", "pregnancy"], name: { en: "Isotretinoin", ko: "이소트레티노인" },
    keys: ["이소트레티노인", "isotretinoin"] },
  { id: "adapalene", kind: "warn", cats: ["retinoid", "pregnancy"], name: { en: "Adapalene", ko: "아다팔렌" },
    keys: ["아다팔렌", "adapalene"] },
  { id: "retinol", kind: "warn", cats: ["retinoid"], name: { en: "Retinol", ko: "레티놀" },
    keys: ["레티놀", "retinol", "레티닐", "retinyl"] },

  // --- 유효 성분 안내 — 제품 성분표(기존 MVP 데이터) ---
  { id: "pdrn", kind: "active", name: { en: "PDRN (sodium DNA)", ko: "PDRN(폴리데옥시리보뉴클레오티드)" },
    keys: ["pdrn", "폴리데옥시리보뉴클레오티드", "polydeoxyribonucleotide"],
    note: {
      en: "Skin regeneration and barrier-repair ingredient. Non-steroid.",
      ja: "肌の再生・バリアケア成分。非ステロイド。",
      "zh-CN": "皮肤再生与屏障修护成分，不含激素。",
      "zh-TW": "肌膚再生與屏障修護成分，不含類固醇。",
      vi: "Thành phần tái tạo và phục hồi hàng rào da. Không corticoid.",
      th: "ส่วนผสมฟื้นฟูผิวและเสริมเกราะผิว ไม่ใช่สเตียรอยด์",
      ko: "피부 재생·장벽 회복 성분. 비스테로이드."
    } },
  { id: "panthenol", kind: "active", name: { en: "Panthenol (vitamin B5)", ko: "판테놀" },
    keys: ["판테놀", "panthenol", "덱스판테놀", "dexpanthenol"],
    note: {
      en: "Moisturizing and soothing ingredient for irritated skin.",
      ja: "荒れた肌を保湿・鎮静する成分。",
      "zh-CN": "为受刺激肌肤保湿、舒缓的成分。",
      "zh-TW": "為受刺激肌膚保濕、舒緩的成分。",
      vi: "Thành phần dưỡng ẩm, làm dịu da bị kích ứng.",
      th: "ส่วนผสมให้ความชุ่มชื้นและปลอบประโลมผิวที่ระคายเคือง",
      ko: "자극받은 피부를 보습·진정하는 성분."
    } },
  { id: "centella", kind: "active", name: { en: "Centella / Madecassoside", ko: "센텔라·마데카소사이드" },
    keys: ["마데카소사이드", "madecassoside", "센텔라", "centella", "병풀"],
    note: {
      en: "Calms redness and supports skin recovery.",
      ja: "赤みを鎮め、肌の回復をサポートする成分。",
      "zh-CN": "舒缓泛红、帮助肌肤修复。",
      "zh-TW": "舒緩泛紅、幫助肌膚修復。",
      vi: "Làm dịu mẩn đỏ và hỗ trợ da phục hồi.",
      th: "ช่วยลดรอยแดงและช่วยให้ผิวฟื้นตัว",
      ko: "붉은 기를 진정시키고 피부 회복을 돕는 성분."
    } },
  { id: "ibuprofen-piconol", kind: "active", name: { en: "Ibuprofen piconol", ko: "이부프로펜피코놀" },
    keys: ["이부프로펜피코놀", "이부프로펜 피코놀", "ibuprofen piconol"],
    note: {
      en: "Non-steroid anti-inflammatory ingredient used in acne creams.",
      ja: "ニキビ用クリームに使われる非ステロイド抗炎症成分。",
      "zh-CN": "用于祛痘膏的非激素消炎成分。",
      "zh-TW": "用於抗痘乳膏的非類固醇消炎成分。",
      vi: "Thành phần kháng viêm không corticoid dùng trong kem trị mụn.",
      th: "สารต้านการอักเสบที่ไม่ใช่สเตียรอยด์ ใช้ในครีมแต้มสิว",
      ko: "여드름 크림에 쓰이는 비스테로이드 소염 성분."
    } },
  { id: "heparin", kind: "active", name: { en: "Heparin sodium", ko: "헤파린나트륨" },
    keys: ["헤파린", "heparin"],
    note: {
      en: "Used in scar gels to help soften scars and dark marks.",
      ja: "傷跡ジェルに使われ、傷跡や色素沈着をやわらげる成分。",
      "zh-CN": "用于祛疤凝胶，帮助软化疤痕、淡化痘印。",
      "zh-TW": "用於淡疤凝膠，幫助軟化疤痕、淡化痘印。",
      vi: "Dùng trong gel trị sẹo, giúp làm mềm sẹo và mờ thâm.",
      th: "ใช้ในเจลลดรอยแผลเป็น ช่วยให้แผลเป็นนุ่มและรอยดำจางลง",
      ko: "흉터 젤에 쓰여 흉터와 색소침착 완화를 돕는 성분."
    } },
  { id: "allantoin", kind: "active", name: { en: "Allantoin", ko: "알란토인" },
    keys: ["알란토인", "allantoin"],
    note: {
      en: "Soothing ingredient that supports skin recovery.",
      ja: "肌の回復をサポートする鎮静成分。",
      "zh-CN": "帮助肌肤修复的舒缓成分。",
      "zh-TW": "幫助肌膚修復的舒緩成分。",
      vi: "Thành phần làm dịu, hỗ trợ da phục hồi.",
      th: "ส่วนผสมปลอบประโลมที่ช่วยให้ผิวฟื้นตัว",
      ko: "피부 회복을 돕는 진정 성분."
    } },
  { id: "niacinamide", kind: "active", name: { en: "Niacinamide", ko: "나이아신아마이드" },
    keys: ["나이아신아마이드", "니아신아마이드", "niacinamide"],
    note: {
      en: "Brightening and barrier-support ingredient common in cosmetics.",
      ja: "化粧品によく使われる、くすみケア・バリアサポート成分。",
      "zh-CN": "化妆品中常见的提亮与屏障支持成分。",
      "zh-TW": "化妝品中常見的提亮與屏障支持成分。",
      vi: "Thành phần làm sáng và hỗ trợ hàng rào da, phổ biến trong mỹ phẩm.",
      th: "ส่วนผสมช่วยให้ผิวกระจ่างใสและเสริมเกราะผิว พบบ่อยในเครื่องสำอาง",
      ko: "화장품에 흔한 미백·장벽 보조 성분."
    } }
];

// "비스테로이드", "non-steroid" 같은 부정 표현이 "스테로이드"로 잘못 매칭되지 않게 먼저 지운다.
const NEGATIONS = [/비\s*스테로이드(성)?/g, /무\s*스테로이드/g, /스테로이드\s*(프리|무첨가|없는|없음)/g,
  /non[\s-]?steroid(al)?/g, /steroid[\s-]?free/g, /no\s+steroids?/g];

export function normalizeText(text) {
  let s = String(text || "").toLowerCase();
  for (const re of NEGATIONS) s = s.replace(re, " ");
  return s;
}

export function matchEntries(text) {
  const s = normalizeText(text);
  if (!s.trim()) return [];
  const hits = ING_DB.filter(e => e.keys.some(k => s.includes(k)));
  // 구체적인 스테로이드 성분이 잡혔으면 일반 "스테로이드" 항목은 중복이므로 뺀다.
  const hasSpecificSteroid = hits.some(e => e.id !== "steroid" && e.cats && e.cats.includes("steroid"));
  return hasSpecificSteroid ? hits.filter(e => e.id !== "steroid") : hits;
}

export function displayName(entry, lang) {
  return lang === "ko" ? entry.name.ko : entry.name.en;
}

// "Hydrocortisone"과 "Hydrocortisone acetate"처럼 한쪽이 다른 쪽에 포함되면 긴(구체적인) 이름만 남긴다.
function dedupeNames(names) {
  const low = names.map(n => n.toLowerCase());
  return names.filter((n, i) => !low.some((m, j) => j !== i && m !== low[i] && m.includes(low[i])));
}

/**
 * 성분 이름 목록 + 카테고리 힌트로 경고/유효성분 안내를 만든다.
 * @param {{text: string, extraRisks?: Array<{name: string, risks: string[]}>, lang: string}} p
 *   text: 매칭 대상 전체 텍스트, extraRisks: 모델이 표시한 성분별 위험 카테고리(사전에 없는 성분 대비)
 */
export function buildReport({ text, extraRisks = [], lang }) {
  lang = normLang(lang);
  const entries = matchEntries(text);
  const byCat = new Map(); // cat -> Set(names)
  const add = (cat, name) => {
    if (!WARN_CATEGORIES[cat]) return;
    if (!byCat.has(cat)) byCat.set(cat, new Set());
    if (name) byCat.get(cat).add(name);
  };
  for (const e of entries) {
    if (e.kind === "warn") for (const c of e.cats) add(c, displayName(e, lang));
  }
  for (const r of extraRisks) {
    for (const c of r.risks || []) add(c, r.name);
  }
  const order = RISK_ENUM;
  const warnings = [...byCat.entries()]
    .sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .map(([cat, names]) => ({
      category: cat,
      level: WARN_CATEGORIES[cat].level,
      label: WARN_CATEGORIES[cat].label[lang],
      names: dedupeNames([...names]).slice(0, 8),
      reason: WARN_CATEGORIES[cat].reason[lang]
    }));
  const actives = entries
    .filter(e => e.kind === "active")
    .map(e => ({ name: displayName(e, lang), note: e.note[lang] }));
  return { warnings, actives };
}

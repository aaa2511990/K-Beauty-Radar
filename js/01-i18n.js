// KBeauty Radar — 언어 목록(LANGS)과 기본 UI 문구(UI) — 7개 국어
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

const LANGS = [
  { code: "en", flag: "🇺🇸", name: "English", native: "English" },
  { code: "ja", flag: "🇯🇵", name: "Japanese", native: "日本語" },
  { code: "zh-CN", flag: "🇨🇳", name: "Chinese (S)", native: "简体中文" },
  { code: "zh-TW", flag: "🇹🇼", name: "Chinese (T)", native: "繁體中文" },
  { code: "vi", flag: "🇻🇳", name: "Vietnamese", native: "Tiếng Việt" },
  { code: "th", flag: "🇹🇭", name: "Thai", native: "ภาษาไทย" },
  { code: "ko", flag: "🇰🇷", name: "Korean", native: "한국어" }
];

const UI = {
  en: {
    subtitle: "Korean Pharmacy & Skincare Guide",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "Show this screen to any Korean pharmacist",
    heroDesc: "Tap a trending K-pharmacy item or symptom to open a large Korean card.",
    searchPh: "Search acne, scar, PDRN, melasma, cold...",
    navHome: "Home", navScan: "Scan", navPrice: "Deals", navNearby: "Map", navSaved: "Saved",
    showBtn: "Show to Pharmacist",
    scanTitle: "Ingredient Translator & Safety Check",
    scanDesc: "Take a photo of a box or paste Korean ingredients to check key actives and precautions.",
    uploadHint: "📷 Tap to take a photo of the box / ingredient list",
    analyzeBtn: "Analyze Ingredients",
    savedTitle: "My Pharmacy Shopping List",
    savedDesc: "Save items you want to pick up at Korean pharmacies.",
    emptySaved: "No saved items yet. Tap ☆ on any card to save.",
    optLabel: "Add condition to Korean card:",
    cats: { all: "All", skin: "K-Beauty / Skin", acne: "Acne & Scar", care: "General Care" },
    toggles: [
      { id: "preg", label: "Pregnant / Nursing", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "Non-steroid / Mild", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "Tax-Free?", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  ja: {
    subtitle: "韓国薬局・Kビューティーガイド",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "韓国の薬剤師にこのまま見せるだけ",
    heroDesc: "人気の韓国薬局コスメや症状を選ぶと、大きな韓国語カードが開きます。",
    searchPh: "ニキビ、傷跡、PDRN、シミ、風邪を検索...",
    navHome: "ホーム", navScan: "成分", navPrice: "最安", navNearby: "地図", navSaved: "保存",
    showBtn: "薬剤師に見せる",
    scanTitle: "成分翻訳・安全チェック",
    scanDesc: "パッケージを撮影するか、韓国語成分を入力して有効成分と注意点を確認します。",
    uploadHint: "📷 成分表の写真を撮影・選択",
    analyzeBtn: "成分をチェック",
    savedTitle: "薬局お買い物リスト",
    savedDesc: "薬局で買いたいアイテムをまとめて保存できます。",
    emptySaved: "保存したアイテムはまだありません。",
    optLabel: "韓国語カードに条件を追加:",
    cats: { all: "すべて", skin: "再生・美肌", acne: "ニキビ・傷跡", care: "一般医薬品" },
    toggles: [
      { id: "preg", label: "妊娠・授乳中", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "非ステロイド", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "免税(Tax Free)", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  "zh-CN": {
    subtitle: "韩国药店 & K-Beauty 购物指南",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "直接把屏幕给韩国药师看",
    heroDesc: "点击热门韩国药店单品或症状，即可弹出大字韩语沟通卡。",
    searchPh: "搜索痘痘、疤痕、PDRN、淡斑、感冒...",
    navHome: "首页", navScan: "成分", navPrice: "低价", navNearby: "地图", navSaved: "收藏",
    showBtn: "给药师看",
    scanTitle: "成分翻译与安全检查",
    scanDesc: "拍摄药盒成分表或输入韩文成分，快速确认核心功效与注意事项。",
    uploadHint: "📷 点击拍摄或选择成分表照片",
    analyzeBtn: "分析成分",
    savedTitle: "我的药店采购清单",
    savedDesc: "保存想买的韩国药妆与药品，到店一次性展示。",
    emptySaved: "暂无保存项目，点击 ☆ 即可收藏。",
    optLabel: "在韩语卡片中添加说明:",
    cats: { all: "全部", skin: "皮肤修护", acne: "祛痘淡疤", care: "常备药品" },
    toggles: [
      { id: "preg", label: "孕期 / 哺乳期", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "不含激素", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "可退税吗", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  "zh-TW": {
    subtitle: "韓國藥局 & K-Beauty 購物指南",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "直接把畫面給韓國藥師看",
    heroDesc: "點選熱門韓國藥局單品或症狀，立即顯示大字韓語溝通卡。",
    searchPh: "搜尋痘痘、疤痕、PDRN、淡斑、感冒...",
    navHome: "首頁", navScan: "成分", navPrice: "低價", navNearby: "地圖", navSaved: "收藏",
    showBtn: "給藥師看",
    scanTitle: "成分翻譯與安全檢查",
    scanDesc: "拍攝藥盒成分表或輸入韓文成分，快速確認功效與注意事項。",
    uploadHint: "📷 點擊拍攝或選擇成分表照片",
    analyzeBtn: "分析成分",
    savedTitle: "我的藥局採購清單",
    savedDesc: "儲存想買的韓國藥妝與藥品，到店一次展示。",
    emptySaved: "尚無儲存項目，點擊 ☆ 即可收藏。",
    optLabel: "在韓語卡片中加入條件:",
    cats: { all: "全部", skin: "修護保養", acne: "抗痘淡疤", care: "常備藥品" },
    toggles: [
      { id: "preg", label: "懷孕 / 哺乳中", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "無類固醇", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "可退稅嗎", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  vi: {
    subtitle: "Hướng dẫn Nhà thuốc & Mỹ phẩm Hàn Quốc",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "Đưa màn hình này cho dược sĩ Hàn Quốc",
    heroDesc: "Chạm vào sản phẩm hot hoặc triệu chứng để mở thẻ tiếng Hàn cỡ lớn.",
    searchPh: "Tìm trị mụn, sẹo, PDRN, nám, cảm cúm...",
    navHome: "Trang chủ", navScan: "Thành phần", navPrice: "Giá rẻ", navNearby: "Bản đồ", navSaved: "Đã lưu",
    showBtn: "Đưa dược sĩ xem",
    scanTitle: "Dịch & Kiểm tra Thành phần",
    scanDesc: "Chụp ảnh nhãn thuốc hoặc dán tên thành phần tiếng Hàn để kiểm tra.",
    uploadHint: "📷 Chạm để chụp ảnh bảng thành phần",
    analyzeBtn: "Phân tích",
    savedTitle: "Danh sách mua tại Nhà thuốc",
    savedDesc: "Lưu các món bạn muốn mua ở nhà thuốc Hàn Quốc.",
    emptySaved: "Chưa có mục nào được lưu.",
    optLabel: "Thêm điều kiện vào thẻ:",
    cats: { all: "Tất cả", skin: "Phục hồi da", acne: "Mụn & Sẹo", care: "Thuốc thông dụng" },
    toggles: [
      { id: "preg", label: "Mang thai / Cho con bú", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "Không Corticoid", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "Hoàn thuế?", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  th: {
    subtitle: "คู่มือร้านขายยาและสกินแคร์เกาหลี",
    heroBadge: "K-PHARMACY MVP",
    heroTitle: "ยื่นหน้าจอนี้ให้เภสัชกรเกาหลีดูได้เลย",
    heroDesc: "แตะสินค้ายอดฮิตหรืออาการเพื่อเปิดการ์ดภาษาเกาหลีตัวใหญ่",
    searchPh: "ค้นหา สิว, รอยแผลเป็น, PDRN, ฝ้า, หวัด...",
    navHome: "หน้าแรก", navScan: "ส่วนผสม", navPrice: "ราคา", navNearby: "แผนที่", navSaved: "บันทึก",
    showBtn: "ให้เภสัชกรดู",
    scanTitle: "แปลและเช็กความปลอดภัยส่วนผสม",
    scanDesc: "ถ่ายรูปฉลากหรือวางชื่อส่วนผสมภาษาเกาหลีเพื่อตรวจสอบ",
    uploadHint: "📷 แตะเพื่อถ่ายรูปฉลากส่วนผสม",
    analyzeBtn: "วิเคราะห์ส่วนผสม",
    savedTitle: "รายการซื้อของร้านขายยา",
    savedDesc: "บันทึกสินค้าที่ต้องการซื้อจากร้านขายยาในเกาหลี",
    emptySaved: "ยังไม่มีรายการที่บันทึก",
    optLabel: "เพิ่มเงื่อนไขในการ์ด:",
    cats: { all: "ทั้งหมด", skin: "ฟื้นฟูผิว", acne: "สิวและรอยแผล", care: "ยาทั่วไป" },
    toggles: [
      { id: "preg", label: "ตั้งครรภ์ / ให้นมบุตร", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "ไม่มีสเตียรอยด์", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "Tax Free?", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  },
  ko: {
    subtitle: "약국 · 올영 · 다이소 · 백화점 최저가 & 솔직 리뷰",
    heroBadge: "K-BEAUTY RADAR",
    heroTitle: "약국·올영·다이소·백화점 인기템을 한눈에",
    heroDesc: "인기 약국·올영·다이소·백화점 제품의 가격과 성분을 한눈에 확인하세요.",
    searchPh: "여드름, 흉터, PDRN, 기미, 감기 검색...",
    navHome: "홈", navScan: "성분", navPrice: "최저가", navNearby: "지도", navSaved: "찜",
    showBtn: "약사에게 보여주기",
    scanTitle: "성분 번역 및 주의사항 체크",
    scanDesc: "제품 성분표 사진을 찍거나 성분을 입력해 효능·스테로이드 여부를 확인하세요.",
    uploadHint: "📷 성분표 사진 촬영 / 업로드",
    analyzeBtn: "성분 분석하기",
    savedTitle: "약국 쇼핑 리스트",
    savedDesc: "약국 카운터에서 한 번에 보여줄 제품을 저장해 두세요.",
    emptySaved: "아직 저장한 항목이 없어요.",
    optLabel: "소통 카드에 조건 추가:",
    cats: { all: "전체", skin: "피부·재생", acne: "여드름·흉터", care: "상비약" },
    toggles: [
      { id: "preg", label: "임신/수유 중", kr: "※ 임신 중이거나 수유 중입니다. 안전한 제품으로 주세요." },
      { id: "mild", label: "스테로이드 제외", kr: "※ 스테로이드 없는 순한 제품을 원해요." },
      { id: "tax", label: "텍스프리 문의", kr: "※ 혹시 텍스 리펀(Tax Free) 가능한가요?" }
    ]
  }
};

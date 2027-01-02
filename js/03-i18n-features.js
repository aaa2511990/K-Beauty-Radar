// KBeauty Radar — 기능별 추가 UI 문구(UI_SCAN·UI_MAP·UI_V2~V9 …) — 각 블록 끝에서 UI[lang]에 합쳐진다
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.


// 성분 스캔/분석 화면 문자열 (7개 국어). UI[lang]에 합쳐진다.
// 성분 사전(ING_DB)은 서버(lib/ingredients.js)로 옮겼고, 여기서는 결과만 표시한다.
const UI_SCAN = {
  en: {
    scanning: "Reading the label… (about 10–20 s)",
    readFail: "We couldn't read the ingredients. Please type them in the box below.",
    netFail: "Connection problem. Please check your network and try again.",
    serverFail: "Something went wrong on our side. Please try again or type the ingredients below.",
    rawLabel: "Korean text on the label", listLabel: "Ingredients", activesLabel: "Key ingredients",
    levelWarn: "Warning", levelCaution: "Caution",
    askPharm: "Please check with a pharmacist.",
    disclaimer: "For information only — always consult a pharmacist before taking or using any product.",
    noFlags: "No caution ingredients from our list were found.",
    emptyInput: "Type or paste ingredients first."
  },
  ja: {
    scanning: "成分表を読み取り中…（10〜20秒ほど）",
    readFail: "成分を読み取れませんでした。下の欄に成分を直接入力してください。",
    netFail: "接続できませんでした。通信環境を確認して、もう一度お試しください。",
    serverFail: "エラーが発生しました。もう一度試すか、下の欄に成分を入力してください。",
    rawLabel: "ラベルの韓国語原文", listLabel: "成分一覧", activesLabel: "主な成分",
    levelWarn: "警告", levelCaution: "注意",
    askPharm: "必ず薬剤師にご確認ください。",
    disclaimer: "情報提供のみを目的としています。服用・使用前に必ず薬剤師にご相談ください。",
    noFlags: "注意リストに該当する成分は見つかりませんでした。",
    emptyInput: "先に成分を入力してください。"
  },
  "zh-CN": {
    scanning: "正在识别成分表…（约10–20秒）",
    readFail: "无法识别成分，请在下方直接输入成分。",
    netFail: "网络连接失败，请检查网络后重试。",
    serverFail: "出现错误，请重试或在下方直接输入成分。",
    rawLabel: "标签上的韩文原文", listLabel: "成分列表", activesLabel: "主要成分",
    levelWarn: "警告", levelCaution: "注意",
    askPharm: "请务必向药师确认。",
    disclaimer: "仅供参考，服用或使用前请务必咨询药师。",
    noFlags: "未发现我们注意清单中的成分。",
    emptyInput: "请先输入成分。"
  },
  "zh-TW": {
    scanning: "正在辨識成分表…（約10–20秒）",
    readFail: "無法辨識成分，請在下方直接輸入成分。",
    netFail: "網路連線失敗，請檢查網路後再試一次。",
    serverFail: "發生錯誤，請再試一次或在下方直接輸入成分。",
    rawLabel: "標籤上的韓文原文", listLabel: "成分列表", activesLabel: "主要成分",
    levelWarn: "警告", levelCaution: "注意",
    askPharm: "請務必向藥師確認。",
    disclaimer: "僅供參考，服用或使用前請務必諮詢藥師。",
    noFlags: "未發現我們注意清單中的成分。",
    emptyInput: "請先輸入成分。"
  },
  vi: {
    scanning: "Đang đọc nhãn… (khoảng 10–20 giây)",
    readFail: "Không đọc được thành phần. Vui lòng nhập thành phần vào ô bên dưới.",
    netFail: "Lỗi kết nối. Vui lòng kiểm tra mạng và thử lại.",
    serverFail: "Đã xảy ra lỗi. Vui lòng thử lại hoặc nhập thành phần bên dưới.",
    rawLabel: "Văn bản tiếng Hàn trên nhãn", listLabel: "Thành phần", activesLabel: "Thành phần chính",
    levelWarn: "Cảnh báo", levelCaution: "Lưu ý",
    askPharm: "Vui lòng hỏi lại dược sĩ.",
    disclaimer: "Chỉ nhằm mục đích tham khảo — hãy hỏi dược sĩ trước khi dùng bất kỳ sản phẩm nào.",
    noFlags: "Không tìm thấy thành phần cần lưu ý trong danh sách của chúng tôi.",
    emptyInput: "Vui lòng nhập thành phần trước."
  },
  th: {
    scanning: "กำลังอ่านฉลาก… (ประมาณ 10–20 วินาที)",
    readFail: "อ่านส่วนผสมไม่ได้ กรุณาพิมพ์ส่วนผสมในช่องด้านล่าง",
    netFail: "เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
    serverFail: "เกิดข้อผิดพลาด กรุณาลองใหม่หรือพิมพ์ส่วนผสมด้านล่าง",
    rawLabel: "ข้อความภาษาเกาหลีบนฉลาก", listLabel: "ส่วนผสม", activesLabel: "ส่วนผสมหลัก",
    levelWarn: "คำเตือน", levelCaution: "ข้อควรระวัง",
    askPharm: "กรุณาสอบถามเภสัชกรอีกครั้ง",
    disclaimer: "เพื่อให้ข้อมูลเท่านั้น กรุณาปรึกษาเภสัชกรก่อนใช้หรือรับประทานทุกครั้ง",
    noFlags: "ไม่พบส่วนผสมที่ต้องระวังจากรายการของเรา",
    emptyInput: "กรุณาพิมพ์ส่วนผสมก่อน"
  },
  ko: {
    scanning: "성분표를 읽는 중… (10~20초 정도)",
    readFail: "성분을 읽지 못했습니다. 아래 칸에 성분을 직접 입력해 주세요.",
    netFail: "연결에 실패했습니다. 네트워크를 확인하고 다시 시도해 주세요.",
    serverFail: "오류가 발생했습니다. 다시 시도하거나 아래에 성분을 직접 입력해 주세요.",
    rawLabel: "라벨 한국어 원문", listLabel: "성분 목록", activesLabel: "주요 성분",
    levelWarn: "경고", levelCaution: "주의",
    askPharm: "꼭 약사에게 확인하세요.",
    disclaimer: "정보 제공 목적이며, 복용·사용 전 반드시 약사와 상담하세요.",
    noFlags: "주의 목록에 해당하는 성분이 없습니다.",
    emptyInput: "먼저 성분을 입력해 주세요."
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_SCAN[code] || UI_SCAN.en);

// 주변 약국 지도 & 재고 제보 화면 문자열 (7개 국어)
const UI_MAP = {
  en: {
    segList: "🛍️ Shopping list", segMap: "📍 Nearby pharmacies",
    mapTitle: "Pharmacies near you", mapDesc: "See nearby pharmacies and what other travelers found in stock.",
    locate: "📍 Find pharmacies near me", locating: "Finding your location…",
    locFallback: "Couldn't get your location. Showing the Myeongdong area instead.",
    soldOutOnly: "🔥 Hot items in stock", loadingPharm: "Loading pharmacies…",
    noPharm: "No pharmacies found in this range.", pharmFail: "Couldn't load pharmacies. Please try again.",
    inStock: "In stock", outStock: "Sold out", reportBtn: "Report stock", openMap: "Open in Kakao Map",
    product: "Product", pickStock: "Is it in stock?", notePh: "Note (optional, e.g. only 1 left)",
    submit: "Submit", cancel: "Cancel",
    reportOk: "Thanks! Your report was saved.", reportFail: "Couldn't save your report. Please try again.",
    flagBtn: "Wrong?", flagOk: "Thanks, we'll review it.",
    noReports: "No stock reports yet. Be the first!", reportsOff: "Stock reports are not available right now.",
    privacy: "Reports are anonymous. We don't collect personal data. Stock changes fast, so ask the pharmacist.",
    justNow: "just now", minAgo: "{n} min ago", hrAgo: "{n} h ago", dayAgo: "{n} d ago", repFmt: "{stock} · {time}",
    rateLimited: "You just reported this. Please try again in a few minutes."
  },
  ja: {
    segList: "🛍️ 買い物リスト", segMap: "📍 近くの薬局",
    mapTitle: "近くの薬局", mapDesc: "近くの薬局と、他の旅行者が見つけた在庫情報を確認できます。",
    locate: "📍 近くの薬局を探す", locating: "現在地を取得中…",
    locFallback: "現在地を取得できませんでした。明洞エリアを表示します。",
    soldOutOnly: "🔥 人気品の在庫あり", loadingPharm: "薬局を読み込み中…",
    noPharm: "この範囲に薬局が見つかりません。", pharmFail: "薬局を読み込めませんでした。もう一度お試しください。",
    inStock: "在庫あり", outStock: "品切れ", reportBtn: "在庫を報告", openMap: "カカオマップで開く",
    product: "商品", pickStock: "在庫はありましたか？", notePh: "メモ（任意、例：残り1個）",
    submit: "送信", cancel: "キャンセル",
    reportOk: "ありがとうございます！報告を保存しました。", reportFail: "報告を保存できませんでした。もう一度お試しください。",
    flagBtn: "誤り？", flagOk: "ご報告ありがとうございます。確認します。",
    noReports: "まだ在庫報告はありません。最初の報告をどうぞ！", reportsOff: "現在、在庫報告は利用できません。",
    privacy: "報告は匿名です。個人情報は収集しません。在庫は変わりやすいので薬剤師にご確認ください。",
    justNow: "たった今", minAgo: "{n}分前", hrAgo: "{n}時間前", dayAgo: "{n}日前", repFmt: "{time} {stock}",
    rateLimited: "さきほど報告済みです。数分後にもう一度お試しください。"
  },
  "zh-CN": {
    segList: "🛍️ 购物清单", segMap: "📍 附近药店",
    mapTitle: "附近的药店", mapDesc: "查看附近药店以及其他游客分享的库存信息。",
    locate: "📍 查找附近药店", locating: "正在获取位置…",
    locFallback: "无法获取您的位置，改为显示明洞一带。",
    soldOutOnly: "🔥 热门商品有货", loadingPharm: "正在加载药店…",
    noPharm: "此范围内没有找到药店。", pharmFail: "药店加载失败，请重试。",
    inStock: "有货", outStock: "缺货", reportBtn: "分享库存", openMap: "在Kakao地图中打开",
    product: "商品", pickStock: "有货吗？", notePh: "备注（选填，例如：只剩1个）",
    submit: "提交", cancel: "取消",
    reportOk: "谢谢！已保存您的分享。", reportFail: "保存失败，请重试。",
    flagBtn: "信息有误？", flagOk: "感谢反馈，我们会核实。",
    noReports: "暂无库存信息，欢迎第一个分享！", reportsOff: "库存分享功能暂不可用。",
    privacy: "分享为匿名，不收集个人信息。库存变化快，请以药师确认为准。",
    justNow: "刚刚", minAgo: "{n}分钟前", hrAgo: "{n}小时前", dayAgo: "{n}天前", repFmt: "{time} {stock}",
    rateLimited: "您刚刚已分享过，请几分钟后再试。"
  },
  "zh-TW": {
    segList: "🛍️ 購物清單", segMap: "📍 附近藥局",
    mapTitle: "附近的藥局", mapDesc: "查看附近藥局以及其他旅客分享的庫存資訊。",
    locate: "📍 尋找附近藥局", locating: "正在取得位置…",
    locFallback: "無法取得您的位置，改為顯示明洞一帶。",
    soldOutOnly: "🔥 熱門商品有貨", loadingPharm: "正在載入藥局…",
    noPharm: "此範圍內找不到藥局。", pharmFail: "藥局載入失敗，請再試一次。",
    inStock: "有貨", outStock: "缺貨", reportBtn: "回報庫存", openMap: "在Kakao地圖開啟",
    product: "商品", pickStock: "有貨嗎？", notePh: "備註（選填，例如：只剩1個）",
    submit: "送出", cancel: "取消",
    reportOk: "謝謝！已儲存您的回報。", reportFail: "儲存失敗，請再試一次。",
    flagBtn: "資訊有誤？", flagOk: "感謝回報，我們會確認。",
    noReports: "目前沒有庫存回報，歡迎第一個回報！", reportsOff: "庫存回報功能暫時無法使用。",
    privacy: "回報為匿名，不收集個人資料。庫存變化快，請以藥師確認為準。",
    justNow: "剛剛", minAgo: "{n}分鐘前", hrAgo: "{n}小時前", dayAgo: "{n}天前", repFmt: "{time} {stock}",
    rateLimited: "您剛剛已回報過，請幾分鐘後再試。"
  },
  vi: {
    segList: "🛍️ Danh sách mua", segMap: "📍 Nhà thuốc gần đây",
    mapTitle: "Nhà thuốc gần bạn", mapDesc: "Xem nhà thuốc gần đây và thông tin còn hàng do du khách khác chia sẻ.",
    locate: "📍 Tìm nhà thuốc gần tôi", locating: "Đang lấy vị trí…",
    locFallback: "Không lấy được vị trí. Đang hiển thị khu Myeongdong.",
    soldOutOnly: "🔥 Hàng hot còn hàng", loadingPharm: "Đang tải nhà thuốc…",
    noPharm: "Không tìm thấy nhà thuốc trong phạm vi này.", pharmFail: "Không tải được nhà thuốc. Vui lòng thử lại.",
    inStock: "Còn hàng", outStock: "Hết hàng", reportBtn: "Báo tình trạng hàng", openMap: "Mở trên Kakao Map",
    product: "Sản phẩm", pickStock: "Còn hàng không?", notePh: "Ghi chú (tuỳ chọn, vd: chỉ còn 1)",
    submit: "Gửi", cancel: "Huỷ",
    reportOk: "Cảm ơn! Đã lưu thông tin của bạn.", reportFail: "Không lưu được. Vui lòng thử lại.",
    flagBtn: "Sai?", flagOk: "Cảm ơn, chúng tôi sẽ kiểm tra.",
    noReports: "Chưa có thông tin hàng. Hãy là người đầu tiên!", reportsOff: "Tính năng báo hàng hiện chưa khả dụng.",
    privacy: "Thông tin được gửi ẩn danh, không thu thập dữ liệu cá nhân. Hàng thay đổi nhanh, hãy hỏi dược sĩ.",
    justNow: "vừa xong", minAgo: "{n} phút trước", hrAgo: "{n} giờ trước", dayAgo: "{n} ngày trước", repFmt: "{stock} · {time}",
    rateLimited: "Bạn vừa báo xong. Vui lòng thử lại sau vài phút."
  },
  th: {
    segList: "🛍️ รายการซื้อ", segMap: "📍 ร้านขายยาใกล้ๆ",
    mapTitle: "ร้านขายยาใกล้คุณ", mapDesc: "ดูร้านขายยาใกล้ๆ และข้อมูลสินค้าที่นักท่องเที่ยวคนอื่นแชร์ไว้",
    locate: "📍 ค้นหาร้านขายยาใกล้ฉัน", locating: "กำลังหาตำแหน่งของคุณ…",
    locFallback: "หาตำแหน่งไม่ได้ จึงแสดงย่านเมียงดงแทน",
    soldOutOnly: "🔥 สินค้าฮิตมีของ", loadingPharm: "กำลังโหลดร้านขายยา…",
    noPharm: "ไม่พบร้านขายยาในระยะนี้", pharmFail: "โหลดร้านขายยาไม่ได้ กรุณาลองอีกครั้ง",
    inStock: "มีของ", outStock: "หมด", reportBtn: "แจ้งสต็อก", openMap: "เปิดใน Kakao Map",
    product: "สินค้า", pickStock: "มีของไหม?", notePh: "หมายเหตุ (ไม่บังคับ เช่น เหลือ 1 ชิ้น)",
    submit: "ส่ง", cancel: "ยกเลิก",
    reportOk: "ขอบคุณ! บันทึกข้อมูลแล้ว", reportFail: "บันทึกไม่ได้ กรุณาลองอีกครั้ง",
    flagBtn: "ข้อมูลผิด?", flagOk: "ขอบคุณ เราจะตรวจสอบ",
    noReports: "ยังไม่มีข้อมูลสต็อก มาเป็นคนแรกกัน!", reportsOff: "ขณะนี้ยังใช้การแจ้งสต็อกไม่ได้",
    privacy: "การแจ้งเป็นแบบไม่ระบุตัวตน ไม่เก็บข้อมูลส่วนบุคคล สต็อกเปลี่ยนเร็ว กรุณาสอบถามเภสัชกร",
    justNow: "เมื่อสักครู่", minAgo: "{n} นาทีที่แล้ว", hrAgo: "{n} ชั่วโมงที่แล้ว", dayAgo: "{n} วันที่แล้ว", repFmt: "{stock} · {time}",
    rateLimited: "คุณเพิ่งแจ้งไป กรุณาลองใหม่อีกครั้งในอีกไม่กี่นาที"
  },
  ko: {
    segList: "🛍️ 쇼핑 리스트", segMap: "📍 주변 약국",
    mapTitle: "내 주변 약국", mapDesc: "주변 약국과 다른 여행자가 제보한 재고 정보를 확인하세요.",
    locate: "📍 내 주변 약국 찾기", locating: "위치를 확인하는 중…",
    locFallback: "위치를 가져오지 못해 명동 일대를 보여드려요.",
    soldOutOnly: "🔥 품절템 재고 있음", loadingPharm: "약국을 불러오는 중…",
    noPharm: "이 범위에서 약국을 찾지 못했어요.", pharmFail: "약국을 불러오지 못했어요. 다시 시도해 주세요.",
    inStock: "재고 있음", outStock: "품절", reportBtn: "재고 제보", openMap: "카카오맵에서 열기",
    product: "제품", pickStock: "재고가 있었나요?", notePh: "메모 (선택, 예: 1개 남음)",
    submit: "제보하기", cancel: "취소",
    reportOk: "감사합니다! 제보가 저장됐어요.", reportFail: "제보를 저장하지 못했어요. 다시 시도해 주세요.",
    flagBtn: "틀렸나요?", flagOk: "알려주셔서 감사합니다. 확인할게요.",
    noReports: "아직 재고 제보가 없어요. 첫 제보를 남겨 주세요!", reportsOff: "지금은 재고 제보를 사용할 수 없어요.",
    privacy: "제보는 익명이며 개인정보를 수집하지 않습니다. 재고는 금방 바뀌니 약사에게 확인하세요.",
    justNow: "방금 전", minAgo: "{n}분 전", hrAgo: "{n}시간 전", dayAgo: "{n}일 전", repFmt: "{time} {stock}",
    rateLimited: "방금 제보했어요. 잠시 후 다시 제보해 주세요."
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_MAP[code] || UI_MAP.en);

// 지도 탭 매장 종류(약국/올리브영/다이소) 라벨·제목 — 7개 국어
const UI_MAP_TYPES = {
  en: {
    types: { pharmacy: "💊 Pharmacy", oliveyoung: "🛍️ Olive Young", daiso: "🏬 Daiso", department: "✨ Department Store" },
    mapTitleFmt: "{type} near you", locateFmt: "📍 Find {type} near me",
    noPlaceFmt: "No {type} found in this range.", loadingPlace: "Loading nearby stores…",
    storeNote: "Stock reports are for pharmacies only. Tap a store to open it in Kakao Map."
  },
  ja: {
    types: { pharmacy: "💊 薬局", oliveyoung: "🛍️ オリーブヤング", daiso: "🏬 ダイソー", department: "✨ 百貨店" },
    mapTitleFmt: "近くの{type}", locateFmt: "📍 近くの{type}を探す",
    noPlaceFmt: "この範囲に{type}が見つかりません。", loadingPlace: "近くの店舗を読み込み中…",
    storeNote: "在庫報告は薬局のみです。店舗をタップするとカカオマップで開きます。"
  },
  "zh-CN": {
    types: { pharmacy: "💊 药店", oliveyoung: "🛍️ Olive Young", daiso: "🏬 大创", department: "✨ 百货商店" },
    mapTitleFmt: "附近的{type}", locateFmt: "📍 查找附近{type}",
    noPlaceFmt: "此范围内没有找到{type}。", loadingPlace: "正在加载附近门店…",
    storeNote: "库存分享仅限药店。点击门店可在Kakao地图中打开。"
  },
  "zh-TW": {
    types: { pharmacy: "💊 藥局", oliveyoung: "🛍️ Olive Young", daiso: "🏬 大創", department: "✨ 百貨公司" },
    mapTitleFmt: "附近的{type}", locateFmt: "📍 尋找附近{type}",
    noPlaceFmt: "此範圍內沒有找到{type}。", loadingPlace: "正在載入附近門市…",
    storeNote: "庫存回報僅限藥局。點擊門市可在Kakao地圖中開啟。"
  },
  vi: {
    types: { pharmacy: "💊 Nhà thuốc", oliveyoung: "🛍️ Olive Young", daiso: "🏬 Daiso", department: "✨ Trung tâm thương mại" },
    mapTitleFmt: "{type} gần bạn", locateFmt: "📍 Tìm {type} gần tôi",
    noPlaceFmt: "Không tìm thấy {type} trong phạm vi này.", loadingPlace: "Đang tải cửa hàng gần đây…",
    storeNote: "Báo tình trạng hàng chỉ dành cho nhà thuốc. Chạm vào cửa hàng để mở trên Kakao Map."
  },
  th: {
    types: { pharmacy: "💊 ร้านขายยา", oliveyoung: "🛍️ Olive Young", daiso: "🏬 Daiso", department: "✨ ห้างสรรพสินค้า" },
    mapTitleFmt: "{type} ใกล้คุณ", locateFmt: "📍 ค้นหา{type}ใกล้ฉัน",
    noPlaceFmt: "ไม่พบ{type}ในรัศมีนี้", loadingPlace: "กำลังโหลดร้านใกล้เคียง…",
    storeNote: "การแจ้งสต็อกใช้ได้กับร้านขายยาเท่านั้น แตะที่ร้านเพื่อเปิดใน Kakao Map"
  },
  ko: {
    types: { pharmacy: "💊 약국", oliveyoung: "🛍️ 올리브영", daiso: "🏬 다이소", department: "✨ 백화점" },
    mapTitleFmt: "내 주변 {type}", locateFmt: "📍 내 주변 {type} 찾기",
    noPlaceFmt: "{type} — 이 범위에서 찾지 못했어요.", loadingPlace: "주변 매장을 불러오는 중…",
    storeNote: "재고 제보는 약국에서만 됩니다. 매장을 누르면 카카오맵으로 열려요."
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_MAP_TYPES[code] || UI_MAP_TYPES.en);
const MAP_SEG = { en: "📍 Nearby stores", ja: "📍 近くの店舗", "zh-CN": "📍 附近门店", "zh-TW": "📍 附近門市", vi: "📍 Cửa hàng gần bạn", th: "📍 ร้านใกล้คุณ", ko: "📍 주변 매장" };
for (const code of Object.keys(UI)) UI[code].segMap = MAP_SEG[code] || MAP_SEG.en;

// 전국 검색(지역·역·주소) · 빠른 이동 칩 · 현재 지역 표시 — 7개 국어
const UI_MAP_NATIONAL = {
  en: {
    searchAreaPh: "Area, station or address (e.g. Busan Seomyeon)", searchBtn: "Search",
    searching: "Finding this area…", searchNotFound: "Couldn't find that place. Try a station or district name.",
    searchFail: "Couldn't search this area. Please try again.",
    searchHint: "Search an area or tap a quick chip to see pharmacies, Olive Young and Daiso around it.",
    myLocation: "My location",
    centerFmt: "Viewing {place} · within {radius} · {type} {n}",
    directions: "Directions",
    hotPlaces: ["Myeongdong", "Hongdae", "Seongsu", "Gangnam", "Busan Seomyeon", "Jeju"]
  },
  ja: {
    searchAreaPh: "エリア・駅・住所（例：釜山 西面）", searchBtn: "検索",
    searching: "このエリアを探しています…", searchNotFound: "場所が見つかりませんでした。駅名や地名で試してください。",
    searchFail: "このエリアを検索できませんでした。もう一度お試しください。",
    searchHint: "エリアを検索するか、クイックチップを押すと、周辺の薬局・オリーブヤング・ダイソーが表示されます。",
    myLocation: "現在地",
    centerFmt: "表示中: {place} · {radius}以内 · {type} {n}",
    directions: "経路",
    hotPlaces: ["明洞", "弘大", "聖水", "江南", "釜山 西面", "済州"]
  },
  "zh-CN": {
    searchAreaPh: "输入地区、车站或地址（例：釜山西面）", searchBtn: "搜索",
    searching: "正在查找这个地区…", searchNotFound: "没找到这个地方。请试试车站或地区名称。",
    searchFail: "无法搜索这个地区，请重试。",
    searchHint: "搜索地区或点选快捷标签，即可看到周边的药店、Olive Young和大创。",
    myLocation: "我的位置",
    centerFmt: "当前：{place} · {radius}以内 · {type} {n}处",
    directions: "路线",
    hotPlaces: ["明洞", "弘大", "圣水", "江南", "釜山西面", "济州"]
  },
  "zh-TW": {
    searchAreaPh: "輸入地區、車站或地址（例：釜山西面）", searchBtn: "搜尋",
    searching: "正在尋找這個地區…", searchNotFound: "找不到這個地方。請試試車站或地區名稱。",
    searchFail: "無法搜尋這個地區，請再試一次。",
    searchHint: "搜尋地區或點選快捷標籤，即可看到附近的藥局、Olive Young和大創。",
    myLocation: "我的位置",
    centerFmt: "目前：{place} · {radius}以內 · {type} {n}處",
    directions: "路線",
    hotPlaces: ["明洞", "弘大", "聖水", "江南", "釜山西面", "濟州"]
  },
  vi: {
    searchAreaPh: "Khu vực, ga hoặc địa chỉ (vd: Busan Seomyeon)", searchBtn: "Tìm",
    searching: "Đang tìm khu vực này…", searchNotFound: "Không tìm thấy địa điểm này. Hãy thử tên ga hoặc tên quận.",
    searchFail: "Không tìm kiếm được khu vực này. Vui lòng thử lại.",
    searchHint: "Hãy tìm một khu vực hoặc chạm vào gợi ý để xem nhà thuốc, Olive Young và Daiso xung quanh.",
    myLocation: "Vị trí của tôi",
    centerFmt: "Đang xem: {place} · trong {radius} · {type} {n}",
    directions: "Chỉ đường",
    hotPlaces: ["Myeongdong", "Hongdae", "Seongsu", "Gangnam", "Busan Seomyeon", "Jeju"]
  },
  th: {
    searchAreaPh: "พื้นที่ สถานี หรือที่อยู่ (เช่น ปูซาน ซอมยอน)", searchBtn: "ค้นหา",
    searching: "กำลังค้นหาพื้นที่นี้…", searchNotFound: "ไม่พบสถานที่นี้ ลองใช้ชื่อสถานีหรือชื่อเขต",
    searchFail: "ค้นหาพื้นที่นี้ไม่ได้ กรุณาลองใหม่",
    searchHint: "ค้นหาพื้นที่หรือแตะปุ่มลัด เพื่อดูร้านขายยา Olive Young และ Daiso รอบๆ",
    myLocation: "ตำแหน่งของฉัน",
    centerFmt: "กำลังดู: {place} · ภายใน {radius} · {type} {n} แห่ง",
    directions: "เส้นทาง",
    hotPlaces: ["มยองดง", "ฮงแด", "ซองซู", "คังนัม", "ปูซาน ซอมยอน", "เชจู"]
  },
  ko: {
    searchAreaPh: "지역·역·주소 (예: 부산 서면)", searchBtn: "검색",
    searching: "이 지역을 찾는 중…", searchNotFound: "그 장소를 찾지 못했어요. 역 이름이나 동네 이름으로 검색해 보세요.",
    searchFail: "이 지역을 검색하지 못했어요. 다시 시도해 주세요.",
    searchHint: "지역을 검색하거나 빠른 이동 칩을 누르면 주변 약국·올리브영·다이소가 나와요.",
    myLocation: "내 위치",
    centerFmt: "현재 지도: {place} · 반경 {radius} · {type} {n}곳",
    directions: "길찾기",
    hotPlaces: ["명동", "홍대", "성수", "강남", "부산 서면", "제주"]
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_MAP_NATIONAL[code] || UI_MAP_NATIONAL.en);

// 2차 마무리(이슈 #1) 문자열: TOP 10 · 상시 면책 · 제휴 표기 · OCR 무료 3회/일 (7개 국어)
const UI_V2 = {
  en: {
    top10Title: "K-Pharmacy Top 10", top10Sub: "Most-requested at Korean pharmacies — not a live sales ranking.",
    disclaimerFixed: "For information only — always consult a pharmacist before taking or using any product.",
    affLabel: "Affiliate link — we may earn a commission.", affBtn: "🛒 Re-buy online after your trip",
    coupangBtn: "🛒 View on Coupang · Check price ↗",
    coupangDisc: "This page is part of Coupang Partners activity, and we may receive a small commission from purchases made through these links.",
    yesstyleBtn: "🛒 Buy on YesStyle · Check shipping to your country ↗",
    yesstyleDisc: "This page contains YesStyle affiliate links — we may earn a small commission from purchases made through these links.",
    drugOnly: "This is a medicine in Korea, so it's sold only in person at pharmacies (no online purchase links).",
    drugOnlyMixed: "Medicine items are sold only in person at pharmacies. Ask the pharmacist to distinguish them from general skincare such as ceramide cream (cosmetic).",
    quotaLeft: "Free scans left today: {n}/3",
    quotaOut: "You've used today's 3 free scans. You can scan again tomorrow, or type the ingredients now.",
    typeBtn: "✍️ Type ingredients instead",
    tooMany: "Too many scans in a row. Please wait a minute and try again."
  },
  ja: {
    top10Title: "韓国薬局 人気TOP10", top10Sub: "韓国の薬局でよく求められる順（リアルタイムの販売ランキングではありません）",
    disclaimerFixed: "情報提供のみを目的としています。服用・使用前に必ず薬剤師にご相談ください。",
    affLabel: "アフィリエイトリンク（広告）— 購入時に手数料が発生する場合があります。", affBtn: "🛒 帰国後にオンラインで再購入",
    coupangBtn: "🛒 Coupangで見る・価格を確認 ↗",
    coupangDisc: "このページはCoupangパートナーズ活動の一環であり、リンク経由の購入により一定額の手数料を受け取ります。",
    yesstyleBtn: "🛒 YesStyleで購入・配送可能地域を確認 ↗",
    yesstyleDisc: "このページにはYesStyleのアフィリエイトリンクが含まれており、リンク経由の購入により少額の手数料を受け取る場合があります。",
    drugOnly: "韓国では医薬品のため、薬局の店頭でのみ販売されています（オンライン購入リンクはありません）。",
    drugOnlyMixed: "医薬品の項目は薬局の店頭でのみ購入できます。セラミドクリーム（化粧品）などの一般スキンケアと区別して薬剤師に確認してください。",
    quotaLeft: "本日の無料スキャン残り：{n}/3",
    quotaOut: "本日の無料成分スキャン3回をすべて使いました。明日またスキャンでき、今は成分を直接入力して確認できます。",
    typeBtn: "✍️ 成分を直接入力",
    tooMany: "短時間にスキャンが集中しています。1分ほど待ってからもう一度お試しください。"
  },
  "zh-CN": {
    top10Title: "韩国药店 热门 TOP 10", top10Sub: "按在韩国药店被询问的频率排列（非实时销量排名）",
    disclaimerFixed: "仅供参考，服用或使用前请务必咨询药师。",
    affLabel: "联盟（广告）链接，购买后我们可能获得佣金。", affBtn: "🛒 回国后网上回购",
    coupangBtn: "🛒 在Coupang查看·确认价格 ↗",
    coupangDisc: "本页面属于Coupang Partners推广活动的一部分，通过链接购买时我们可能获得一定比例的佣金。",
    yesstyleBtn: "🛒 在YesStyle购买 · 查看可配送地区 ↗",
    yesstyleDisc: "本页面包含 YesStyle 联盟推广链接，通过此链接购买时我们可能获得少量佣金。",
    drugOnly: "在韩国属于药品，只能在药店现场购买（不提供网购链接）。",
    drugOnlyMixed: "药品类项目只能在药店现场购买。请向药师确认，注意与神经酰胺霜（化妆品）等一般护肤品区分。",
    quotaLeft: "今日剩余免费扫描：{n}/3",
    quotaOut: "今天的3次免费成分扫描已用完。明天可以再次扫描，现在也可以直接输入成分查看。",
    typeBtn: "✍️ 直接输入成分",
    tooMany: "扫描过于频繁，请稍等一分钟后再试。"
  },
  "zh-TW": {
    top10Title: "韓國藥局 熱門 TOP 10", top10Sub: "依在韓國藥局被詢問的頻率排列（非即時銷售排名）",
    disclaimerFixed: "僅供參考，服用或使用前請務必諮詢藥師。",
    affLabel: "聯盟（廣告）連結，購買後我們可能獲得佣金。", affBtn: "🛒 回國後線上回購",
    coupangBtn: "🛒 在Coupang查看·確認價格 ↗",
    coupangDisc: "本頁面屬於Coupang Partners推廣活動的一部分，透過連結購買時我們可能獲得一定比例的佣金。",
    yesstyleBtn: "🛒 在YesStyle購買 · 查看可配送地區 ↗",
    yesstyleDisc: "本頁面包含 YesStyle 聯盟推廣連結，透過此連結購買時我們可能獲得少量佣金。",
    drugOnly: "在韓國屬於藥品，只能在藥局現場購買（不提供網購連結）。",
    drugOnlyMixed: "藥品類項目只能在藥局現場購買。請向藥師確認，注意與神經醯胺霜（化妝品）等一般保養品區分。",
    quotaLeft: "今日剩餘免費掃描：{n}/3",
    quotaOut: "今天的3次免費成分掃描已用完。明天可以再次掃描，現在也可以直接輸入成分查看。",
    typeBtn: "✍️ 直接輸入成分",
    tooMany: "掃描過於頻繁，請稍等一分鐘後再試。"
  },
  vi: {
    top10Title: "Top 10 hàng hot ở nhà thuốc Hàn Quốc", top10Sub: "Xếp theo mức độ được hỏi mua nhiều ở nhà thuốc Hàn — không phải bảng xếp hạng doanh số.",
    disclaimerFixed: "Chỉ nhằm mục đích tham khảo — hãy hỏi dược sĩ trước khi dùng bất kỳ sản phẩm nào.",
    affLabel: "Liên kết tiếp thị (quảng cáo) — chúng tôi có thể nhận hoa hồng.", affBtn: "🛒 Mua lại online sau chuyến đi",
    coupangBtn: "🛒 Xem trên Coupang · Kiểm tra giá ↗",
    coupangDisc: "Trang này là một phần của hoạt động Coupang Partners, và chúng tôi có thể nhận được một khoản hoa hồng từ các giao dịch mua qua liên kết.",
    yesstyleBtn: "🛒 Mua trên YesStyle · Kiểm tra quốc gia được giao hàng ↗",
    yesstyleDisc: "Trang này có chứa liên kết tiếp thị của YesStyle — chúng tôi có thể nhận được một khoản hoa hồng nhỏ từ các giao dịch mua qua liên kết.",
    drugOnly: "Ở Hàn Quốc đây là thuốc nên chỉ bán trực tiếp tại nhà thuốc (không có liên kết mua online).",
    drugOnlyMixed: "Các mặt hàng là thuốc chỉ được bán trực tiếp tại nhà thuốc. Hãy hỏi dược sĩ để phân biệt với sản phẩm chăm sóc da thông thường như kem ceramide (mỹ phẩm).",
    quotaLeft: "Lượt quét miễn phí còn lại hôm nay: {n}/3",
    quotaOut: "Bạn đã dùng hết 3 lượt quét miễn phí hôm nay. Bạn có thể quét lại vào ngày mai, hoặc nhập thành phần ngay bây giờ.",
    typeBtn: "✍️ Nhập thành phần",
    tooMany: "Bạn quét quá nhiều lần liên tiếp. Vui lòng chờ một phút rồi thử lại."
  },
  th: {
    top10Title: "TOP 10 สินค้าฮิตร้านขายยาเกาหลี", top10Sub: "เรียงตามที่มีคนถามหาบ่อยในร้านขายยาเกาหลี ไม่ใช่อันดับยอดขายจริง",
    disclaimerFixed: "เพื่อให้ข้อมูลเท่านั้น กรุณาปรึกษาเภสัชกรก่อนใช้หรือรับประทานทุกครั้ง",
    affLabel: "ลิงก์พันธมิตร (โฆษณา) — เราอาจได้รับค่าคอมมิชชัน", affBtn: "🛒 ซื้อซ้ำออนไลน์หลังกลับบ้าน",
    coupangBtn: "🛒 ดูบน Coupang · เช็กราคา ↗",
    coupangDisc: "หน้านี้เป็นส่วนหนึ่งของกิจกรรม Coupang Partners และเราอาจได้รับค่าคอมมิชชันจากการซื้อผ่านลิงก์",
    yesstyleBtn: "🛒 ซื้อบน YesStyle · ตรวจสอบประเทศที่จัดส่งได้ ↗",
    yesstyleDisc: "หน้านี้มีลิงก์พันธมิตรของ YesStyle — เราอาจได้รับค่าคอมมิชชันเล็กน้อยจากการซื้อผ่านลิงก์นี้",
    drugOnly: "ในเกาหลีสินค้านี้เป็นยา จึงขายเฉพาะที่ร้านขายยาเท่านั้น (ไม่มีลิงก์ซื้อออนไลน์)",
    drugOnlyMixed: "รายการที่เป็นยาขายเฉพาะหน้าร้านขายยาเท่านั้น โปรดถามเภสัชกรเพื่อแยกจากผลิตภัณฑ์ดูแลผิวทั่วไป เช่น ครีมเซราไมด์ (เครื่องสำอาง)",
    quotaLeft: "สแกนฟรีวันนี้เหลือ: {n}/3",
    quotaOut: "คุณใช้สแกนส่วนผสมฟรี 3 ครั้งของวันนี้ครบแล้ว สแกนได้อีกครั้งพรุ่งนี้ หรือพิมพ์ส่วนผสมเพื่อตรวจสอบตอนนี้ได้เลย",
    typeBtn: "✍️ พิมพ์ส่วนผสมเอง",
    tooMany: "สแกนถี่เกินไป กรุณารอสักครู่แล้วลองใหม่"
  },
  ko: {
    top10Title: "한국 약국 핫템 TOP 10", top10Sub: "한국 약국에서 많이 찾는 순서예요 (실시간 판매 순위 아님)",
    disclaimerFixed: "정보 제공 목적이며, 복용·사용 전 반드시 약사와 상담하세요.",
    affLabel: "제휴(광고) 링크 — 구매 시 수수료를 받을 수 있습니다.", affBtn: "🛒 귀국 후 온라인 재구매",
    coupangBtn: "🛒 쿠팡에서 보기 · 가격 확인 ↗",
    coupangDisc: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
    yesstyleBtn: "🛒 YesStyle에서 구매 · 배송 가능 지역 확인 ↗",
    yesstyleDisc: "이 페이지에는 YesStyle 제휴 링크가 포함되어 있으며, 이 링크를 통해 구매하시면 저희가 소정의 수수료를 받을 수 있습니다.",
    drugOnly: "의약품이라 약국 현장에서만 구매할 수 있어요 (온라인 구매 링크 없음).",
    drugOnlyMixed: "의약품 항목은 약국 현장에서만 구매할 수 있어요. 세라마이드 크림(화장품) 등 일반 스킨케어와 구분해 약사에게 확인하세요.",
    quotaLeft: "오늘 남은 무료 스캔: {n}/3",
    quotaOut: "오늘 무료 성분 스캔 3회를 모두 사용했어요. 내일 다시 스캔할 수 있고, 지금은 성분을 직접 입력해 확인할 수 있어요.",
    typeBtn: "✍️ 성분 직접 입력",
    tooMany: "짧은 시간에 스캔이 너무 많았어요. 1분 정도 뒤에 다시 시도해 주세요."
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V2[code] || UI_V2.en);

// 3차(이슈 #2) 문자열: 주간 핫템 · 화장품 탭 · 가격 비교 · 가격 제보 · 공유 (7개 국어)
const UI_BEAUTY = {
  "en": {"tabPharm": "💊 Pharmacy picks", "tabBeauty": "💄 Beauty · Olive Young", "updatedOn": "Updated {date}", "top10Week": "This week's Top 10", "rankTitle": "{cat} ranking", "moreBtn": "See more picks (+{n})", "showLess": "Show less", "bestTotal": "Total", "bestHint": "Checked stores only.", "sameTotal": "Same total", "totalFmt": "Item {p} + shipping {s} = {t}", "itemOnly": "Item {p}", "shipFree": "Free shipping", "shipFee": "Shipping {won}", "freeOverTxt": "Free over {won}", "shipUnknown": "Shipping fee being checked", "offerChecking": "Price being checked", "offerNone": "Price info coming soon", "compareOpen": "View price and shipping costs", "compareClose": "Hide", "priceNote": "Prices as checked on {date}; the amount at checkout may differ.", "checkedOn": "Checked {date}", "fixedPrice": "Fixed price {won} (same at every store)", "offlineRef": "In-store reference price", "tipLabel": "Store tip", "sourceLink": "Page where the price was checked", "weeklyFail": "Couldn't load this week's list.", "weeklyLoading": "Loading this week's list…", "retry": "Try again", "noMatch": "No items match your search.", "priceNoMatch": "No items with a confirmed price in this range yet.", "share": "Share", "shareFmt": "{name} — total incl. shipping {won}", "shareFixed": "{name} — fixed price {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "Link copied.", "copyFail": "Couldn't copy the link.", "pricePh": "Price paid (optional, e.g. 25000)", "priceLabel": "Price you paid at the pharmacy (₩)", "priceInvalid": "Enter an amount above ₩0 and up to ₩1,000,000.", "priceTipKo": "Sharing the price you actually paid helps other travelers.", "store": {"oliveyoung": "Olive Young", "coupang": "Coupang", "naver": "Naver Shopping"}, "channel": {"pharmacy": "Pharmacy", "oliveyoung": "Olive Young", "daiso": "Daiso", "department": "Department Store"}, "bcats": {"all": "All", "skincare": "Skincare", "suncare": "Sun care", "cushion": "Cushion & compact", "powder": "Powder", "lip": "Lip & tint", "cleansing": "Cleansing", "mask": "Masks & patches", "daiso": "Daiso", "eye": "Eye makeup", "haircare": "Hair care"}, "pbands": {"all": "Any price", "b5k": "Up to ₩5,000", "b10k": "₩5,000–9,999", "b10s": "₩10,000–19,999", "b20s": "₩20,000–29,999", "b30": "₩30,000+"}},
  "ja": {"tabPharm": "💊 薬局の人気アイテム", "tabBeauty": "💄 コスメ・オリヤン", "updatedOn": "{date} 更新", "top10Week": "今週のTOP10", "rankTitle": "{cat} 人気ランキング", "moreBtn": "代表アイテムをもっと見る（+{n}）", "showLess": "閉じる", "bestTotal": "合計", "bestHint": "確認済みの店舗のみです。", "sameTotal": "同額", "totalFmt": "商品 {p} + 送料 {s} = {t}", "itemOnly": "商品 {p}", "shipFree": "送料無料", "shipFee": "送料 {won}", "freeOverTxt": "{won}以上で送料無料", "shipUnknown": "送料確認中", "offerChecking": "価格確認中", "offerNone": "価格情報準備中", "compareOpen": "販売価格・送料を見る", "compareClose": "閉じる", "priceNote": "価格は{date}時点の確認値で、決済画面の金額と異なる場合があります。", "checkedOn": "{date} 確認", "fixedPrice": "定価 {won}（全国同一価格）", "offlineRef": "店頭参考価格", "tipLabel": "店舗のヒント", "sourceLink": "価格を確認したページ", "weeklyFail": "今週のリストを読み込めませんでした。", "weeklyLoading": "今週のリストを読み込み中…", "retry": "再試行", "noMatch": "該当するアイテムがありません。", "priceNoMatch": "この価格帯で価格が確認できたアイテムはまだありません。", "share": "共有", "shareFmt": "{name} 送料込み合計 {won}", "shareFixed": "{name} 定価 {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "リンクをコピーしました。", "copyFail": "リンクをコピーできませんでした。", "pricePh": "購入価格（任意、例：25000）", "priceLabel": "薬局で買った価格（ウォン）", "priceInvalid": "0ウォンより大きく100万ウォン以下で入力してください。", "priceTipKo": "実際に買った価格を報告すると、他の旅行者の役に立ちます。", "store": {"oliveyoung": "オリーブヤング", "coupang": "クーパン", "naver": "NAVERショッピング"}, "channel": {"pharmacy": "薬局", "oliveyoung": "オリーブヤング", "daiso": "ダイソー", "department": "百貨店"}, "bcats": {"all": "すべて", "skincare": "スキンケア", "suncare": "日焼け止め", "cushion": "クッション・パクト", "powder": "パウダー", "lip": "リップ・ティント", "cleansing": "クレンジング", "mask": "マスク・パッチ", "daiso": "ダイソー", "eye": "アイメイク", "haircare": "ヘアケア"}, "pbands": {"all": "すべての価格", "b5k": "₩5,000以下", "b10k": "₩5,000〜9,999", "b10s": "₩1万台", "b20s": "₩2万台", "b30": "₩3万以上"}},
  "zh-CN": {"tabPharm": "💊 药店热门", "tabBeauty": "💄 美妆·Olive Young", "updatedOn": "{date} 更新", "top10Week": "本周 TOP 10", "rankTitle": "{cat} 人气排行", "moreBtn": "查看更多代表单品（+{n}）", "showLess": "收起", "bestTotal": "总价", "bestHint": "仅限已核实的商家。", "sameTotal": "总价相同", "totalFmt": "商品 {p} + 运费 {s} = {t}", "itemOnly": "商品 {p}", "shipFree": "包邮", "shipFee": "运费 {won}", "freeOverTxt": "满{won}包邮", "shipUnknown": "运费确认中", "offerChecking": "价格确认中", "offerNone": "价格信息准备中", "compareOpen": "查看售价和运费", "compareClose": "收起", "priceNote": "价格为{date}核实时的金额，可能与结算页面不同。", "checkedOn": "{date} 核实", "fixedPrice": "定价 {won}（全国统一价）", "offlineRef": "门店参考价", "tipLabel": "购买小贴士", "sourceLink": "核实价格的页面", "weeklyFail": "无法加载本周榜单。", "weeklyLoading": "正在加载本周榜单…", "retry": "重试", "noMatch": "没有符合条件的商品。", "priceNoMatch": "此价格区间暂无已核实价格的商品。", "share": "分享", "shareFmt": "{name} 含运费总价 {won}", "shareFixed": "{name} 定价 {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "链接已复制。", "copyFail": "无法复制链接。", "pricePh": "购买价格（选填，例如：25000）", "priceLabel": "在药店购买的价格（韩元）", "priceInvalid": "请输入大于0且不超过100万韩元的金额。", "priceTipKo": "分享实际购买价格，可以帮助其他游客。", "store": {"oliveyoung": "Olive Young", "coupang": "Coupang", "naver": "Naver购物"}, "channel": {"pharmacy": "药店", "oliveyoung": "Olive Young", "daiso": "大创", "department": "百货商店"}, "bcats": {"all": "全部", "skincare": "护肤", "suncare": "防晒", "cushion": "气垫·粉饼", "powder": "散粉", "lip": "唇釉·唇彩", "cleansing": "洁面·卸妆", "mask": "面膜·贴片", "daiso": "大创", "eye": "眼妆", "haircare": "头发护理"}, "pbands": {"all": "全部价格", "b5k": "₩5,000以下", "b10k": "₩5,000–9,999", "b10s": "₩1万多", "b20s": "₩2万多", "b30": "₩3万以上"}},
  "zh-TW": {"tabPharm": "💊 藥局熱門", "tabBeauty": "💄 美妝·Olive Young", "updatedOn": "{date} 更新", "top10Week": "本週 TOP 10", "rankTitle": "{cat} 人氣排行", "moreBtn": "查看更多代表單品（+{n}）", "showLess": "收合", "bestTotal": "總價", "bestHint": "僅限已確認的商家。", "sameTotal": "總價相同", "totalFmt": "商品 {p} + 運費 {s} = {t}", "itemOnly": "商品 {p}", "shipFree": "免運", "shipFee": "運費 {won}", "freeOverTxt": "滿{won}免運", "shipUnknown": "運費確認中", "offerChecking": "價格確認中", "offerNone": "價格資訊準備中", "compareOpen": "查看售價與運費", "compareClose": "收合", "priceNote": "價格為{date}確認時的金額，可能與結帳頁面不同。", "checkedOn": "{date} 確認", "fixedPrice": "定價 {won}（全國統一價）", "offlineRef": "門市參考價", "tipLabel": "購買小提醒", "sourceLink": "確認價格的頁面", "weeklyFail": "無法載入本週清單。", "weeklyLoading": "正在載入本週清單…", "retry": "重試", "noMatch": "沒有符合條件的商品。", "priceNoMatch": "此價格區間尚無已確認價格的商品。", "share": "分享", "shareFmt": "{name} 含運總價 {won}", "shareFixed": "{name} 定價 {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "連結已複製。", "copyFail": "無法複製連結。", "pricePh": "購買價格（選填，例如：25000）", "priceLabel": "在藥局購買的價格（韓元）", "priceInvalid": "請輸入大於0且不超過100萬韓元的金額。", "priceTipKo": "分享實際購買價格，可以幫助其他旅客。", "store": {"oliveyoung": "Olive Young", "coupang": "Coupang", "naver": "Naver購物"}, "channel": {"pharmacy": "藥局", "oliveyoung": "Olive Young", "daiso": "大創", "department": "百貨公司"}, "bcats": {"all": "全部", "skincare": "保養", "suncare": "防曬", "cushion": "氣墊·粉餅", "powder": "蜜粉", "lip": "唇釉·唇彩", "cleansing": "洗臉·卸妝", "mask": "面膜·貼片", "daiso": "大創", "eye": "眼妝", "haircare": "頭髮護理"}, "pbands": {"all": "全部價格", "b5k": "₩5,000以下", "b10k": "₩5,000–9,999", "b10s": "₩1萬多", "b20s": "₩2萬多", "b30": "₩3萬以上"}},
  "vi": {"tabPharm": "💊 Hàng hot nhà thuốc", "tabBeauty": "💄 Mỹ phẩm · Olive Young", "updatedOn": "Cập nhật {date}", "top10Week": "Top 10 tuần này", "rankTitle": "Xếp hạng {cat}", "moreBtn": "Xem thêm sản phẩm tiêu biểu (+{n})", "showLess": "Thu gọn", "bestTotal": "Tổng", "bestHint": "Chỉ gồm cửa hàng đã kiểm tra.", "sameTotal": "Cùng tổng", "totalFmt": "Sản phẩm {p} + phí ship {s} = {t}", "itemOnly": "Sản phẩm {p}", "shipFree": "Miễn phí ship", "shipFee": "Phí ship {won}", "freeOverTxt": "Miễn phí ship từ {won}", "shipUnknown": "Đang kiểm tra phí ship", "offerChecking": "Đang kiểm tra giá", "offerNone": "Thông tin giá đang được chuẩn bị", "compareOpen": "Xem giá bán và phí vận chuyển", "compareClose": "Thu gọn", "priceNote": "Giá được kiểm tra ngày {date}; số tiền khi thanh toán có thể khác.", "checkedOn": "Kiểm tra {date}", "fixedPrice": "Giá cố định {won} (như nhau ở mọi cửa hàng)", "offlineRef": "Giá tham khảo tại cửa hàng", "tipLabel": "Mẹo mua hàng", "sourceLink": "Trang đã kiểm tra giá", "weeklyFail": "Không tải được danh sách tuần này.", "weeklyLoading": "Đang tải danh sách tuần này…", "retry": "Thử lại", "noMatch": "Không có sản phẩm phù hợp.", "priceNoMatch": "Chưa có sản phẩm nào đã xác nhận giá trong khoảng này.", "share": "Chia sẻ", "shareFmt": "{name} — tổng gồm phí ship {won}", "shareFixed": "{name} — giá cố định {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "Đã sao chép liên kết.", "copyFail": "Không sao chép được liên kết.", "pricePh": "Giá đã mua (tuỳ chọn, vd: 25000)", "priceLabel": "Giá bạn đã mua ở nhà thuốc (₩)", "priceInvalid": "Hãy nhập số tiền lớn hơn ₩0 và tối đa ₩1.000.000.", "priceTipKo": "Chia sẻ giá bạn thực sự đã trả sẽ giúp ích cho du khách khác.", "store": {"oliveyoung": "Olive Young", "coupang": "Coupang", "naver": "Naver Shopping"}, "channel": {"pharmacy": "Nhà thuốc", "oliveyoung": "Olive Young", "daiso": "Daiso", "department": "TTTM"}, "bcats": {"all": "Tất cả", "skincare": "Dưỡng da", "suncare": "Chống nắng", "cushion": "Cushion & phấn nén", "powder": "Phấn phủ", "lip": "Son & tint", "cleansing": "Làm sạch", "mask": "Mặt nạ & miếng dán", "daiso": "Daiso", "eye": "Trang điểm mắt", "haircare": "Chăm sóc tóc"}, "pbands": {"all": "Mọi mức giá", "b5k": "Đến ₩5.000", "b10k": "₩5.000–9.999", "b10s": "₩10.000–19.999", "b20s": "₩20.000–29.999", "b30": "Từ ₩30.000"}},
  "th": {"tabPharm": "💊 ของฮิตร้านขายยา", "tabBeauty": "💄 บิวตี้ · Olive Young", "updatedOn": "อัปเดต {date}", "top10Week": "TOP 10 ประจำสัปดาห์", "rankTitle": "อันดับ {cat}", "moreBtn": "ดูไอเทมเด่นเพิ่มเติม (+{n})", "showLess": "แสดงน้อยลง", "bestTotal": "ยอดรวม", "bestHint": "เฉพาะร้านที่ตรวจสอบแล้ว", "sameTotal": "ยอดรวมเท่ากัน", "totalFmt": "สินค้า {p} + ค่าส่ง {s} = {t}", "itemOnly": "สินค้า {p}", "shipFree": "ส่งฟรี", "shipFee": "ค่าส่ง {won}", "freeOverTxt": "ส่งฟรีเมื่อซื้อครบ {won}", "shipUnknown": "กำลังตรวจสอบค่าส่ง", "offerChecking": "กำลังตรวจสอบราคา", "offerNone": "กำลังเตรียมข้อมูลราคา", "compareOpen": "ดูราคาขายและค่าจัดส่ง", "compareClose": "ซ่อน", "priceNote": "ราคาตรวจสอบ ณ วันที่ {date} ยอดเงินตอนชำระอาจแตกต่าง", "checkedOn": "ตรวจสอบ {date}", "fixedPrice": "ราคาตายตัว {won} (เท่ากันทุกสาขา)", "offlineRef": "ราคาอ้างอิงหน้าร้าน", "tipLabel": "เคล็ดลับซื้อของ", "sourceLink": "หน้าที่ใช้ตรวจสอบราคา", "weeklyFail": "โหลดรายการประจำสัปดาห์ไม่ได้", "weeklyLoading": "กำลังโหลดรายการประจำสัปดาห์…", "retry": "ลองอีกครั้ง", "noMatch": "ไม่พบสินค้าที่ตรงกัน", "priceNoMatch": "ยังไม่มีสินค้าที่ยืนยันราคาในช่วงนี้", "share": "แชร์", "shareFmt": "{name} ยอดรวมรวมค่าส่ง {won}", "shareFixed": "{name} ราคาตายตัว {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "คัดลอกลิงก์แล้ว", "copyFail": "คัดลอกลิงก์ไม่ได้", "pricePh": "ราคาที่ซื้อ (ไม่บังคับ เช่น 25000)", "priceLabel": "ราคาที่ซื้อจากร้านขายยา (วอน)", "priceInvalid": "กรุณาใส่จำนวนมากกว่า ₩0 และไม่เกิน ₩1,000,000", "priceTipKo": "การแชร์ราคาที่จ่ายจริงจะช่วยนักท่องเที่ยวคนอื่น", "store": {"oliveyoung": "Olive Young", "coupang": "Coupang", "naver": "Naver Shopping"}, "channel": {"pharmacy": "ร้านขายยา", "oliveyoung": "Olive Young", "daiso": "Daiso", "department": "ห้างสรรพสินค้า"}, "bcats": {"all": "ทั้งหมด", "skincare": "สกินแคร์", "suncare": "กันแดด", "cushion": "คุชชั่น·แป้งพัฟ", "powder": "แป้งฝุ่น", "lip": "ลิป·ทินท์", "cleansing": "คลีนซิ่ง", "mask": "มาสก์·แผ่นแปะ", "daiso": "Daiso", "eye": "เมคอัพตา", "haircare": "ดูแลผม"}, "pbands": {"all": "ทุกราคา", "b5k": "ไม่เกิน ₩5,000", "b10k": "₩5,000–9,999", "b10s": "₩10,000–19,999", "b20s": "₩20,000–29,999", "b30": "₩30,000 ขึ้นไป"}},
  "ko": {"tabPharm": "💊 약국 핫템", "tabBeauty": "💄 화장품·올영 핫템", "updatedOn": "{date} 기준 업데이트", "top10Week": "이번 주 TOP 10", "rankTitle": "{cat} 인기순위", "moreBtn": "대표템 더보기 (+{n})", "showLess": "접기", "bestTotal": "총액", "bestHint": "확인된 판매처 기준입니다.", "sameTotal": "동일 총액", "totalFmt": "상품 {p} + 배송 {s} = {t}", "itemOnly": "상품 {p}", "shipFree": "무료배송", "shipFee": "배송비 {won}", "freeOverTxt": "{won} 이상 무료", "shipUnknown": "배송비 확인 중", "offerChecking": "가격 확인 중", "offerNone": "가격 정보 준비 중", "compareOpen": "판매가·배송비 보기", "compareClose": "접기", "priceNote": "가격은 {date} 확인 기준이며 결제 화면과 다를 수 있습니다.", "checkedOn": "{date} 확인", "fixedPrice": "정가 {won} (전국 동일)", "offlineRef": "오프라인 참고가", "tipLabel": "매장 팁", "sourceLink": "가격 확인 페이지", "weeklyFail": "주간 데이터를 불러오지 못했어요", "weeklyLoading": "이번 주 목록을 불러오는 중…", "retry": "다시 시도", "noMatch": "조건에 맞는 제품이 없어요.", "priceNoMatch": "이 가격대에서 가격이 확인된 제품이 아직 없어요.", "share": "공유", "shareFmt": "{name} 배송비 포함 {won}", "shareFixed": "{name} 정가 {won}", "shareNoPrice": "{name} — KBeauty Radar", "copied": "링크를 복사했어요.", "copyFail": "링크를 복사하지 못했어요.", "pricePh": "구매 가격 (선택, 예: 25,000원)", "priceLabel": "약국에서 산 가격", "priceInvalid": "0원보다 크고 100만 원 이하로 입력해 주세요.", "priceTipKo": "약국에서 실제로 산 가격을 제보하면 다른 사람에게 도움이 됩니다.", "store": {"oliveyoung": "올리브영", "coupang": "쿠팡", "naver": "네이버"}, "channel": {"pharmacy": "약국", "oliveyoung": "올리브영", "daiso": "다이소", "department": "백화점"}, "bcats": {"all": "전체", "skincare": "스킨케어", "suncare": "선케어", "cushion": "쿠션·팩트", "powder": "파우더", "lip": "립·틴트", "cleansing": "클렌징", "mask": "마스크·패치", "daiso": "다이소", "eye": "아이 메이크업", "haircare": "헤어케어"}, "pbands": {"all": "전체 가격", "b5k": "5천원 이하", "b10k": "5천~1만원", "b10s": "1만원대", "b20s": "2만원대", "b30": "3만원 이상"}}
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_BEAUTY[code] || UI_BEAUTY.en);

// 4차(2026-12-12 UI 개편) 문자열: 배송비 포함 총액 표기 · 가격 비교 입구 (7개 국어)
const UI_PRICE = {
  en: { inclShip: "incl. shipping", lowestInc: "Incl. shipping", cmpChip: "{s} +{n} stores ›", cmpFilter: "💰 Price comparison", cmpOnlyHead: "Price comparison", piTitle: "Price guide", priceTabDesc: "Cross-store comparisons are paused.", piSub: "Cross-store comparisons are paused.", piGo: "Open ›", fixedLabel: "Fixed price", priceTabTitle: "Price guide" },
  ja: { inclShip: "送料込み", lowestInc: "送料込み", cmpChip: "{s} 他{n}店 ›", cmpFilter: "💰 価格比較", cmpOnlyHead: "価格比較", piTitle: "価格情報", priceTabDesc: "店舗間の価格比較は休止中です。", piSub: "店舗間の価格比較は休止中です。", piGo: "開く ›", fixedLabel: "定価", priceTabTitle: "価格情報" },
  "zh-CN": { inclShip: "含运费", lowestInc: "含运费价", cmpChip: "{s} 等{n}家 ›", cmpFilter: "💰 价格比较", cmpOnlyHead: "价格比较", piTitle: "价格信息", priceTabDesc: "暂停跨店比价。", piSub: "暂停跨店比价。", piGo: "查看 ›", fixedLabel: "定价", priceTabTitle: "价格信息" },
  "zh-TW": { inclShip: "含運費", lowestInc: "含運費價", cmpChip: "{s} 等{n}家 ›", cmpFilter: "💰 價格比較", cmpOnlyHead: "價格比較", piTitle: "價格資訊", priceTabDesc: "暫停跨店比價。", piSub: "暫停跨店比價。", piGo: "查看 ›", fixedLabel: "定價", priceTabTitle: "價格資訊" },
  vi: { inclShip: "đã gồm phí ship", lowestInc: "Gồm phí ship", cmpChip: "{s} +{n} cửa hàng ›", cmpFilter: "💰 So sánh giá", cmpOnlyHead: "So sánh giá", piTitle: "Thông tin giá", priceTabDesc: "Tạm dừng so sánh giá giữa các cửa hàng.", piSub: "Tạm dừng so sánh giá giữa các cửa hàng.", piGo: "Mở ›", fixedLabel: "Giá cố định", priceTabTitle: "Thông tin giá" },
  th: { inclShip: "รวมค่าส่ง", lowestInc: "รวมค่าส่ง", cmpChip: "{s} +{n} ร้าน ›", cmpFilter: "💰 เทียบราคา", cmpOnlyHead: "เทียบราคา", piTitle: "ข้อมูลราคา", priceTabDesc: "หยุดเปรียบเทียบราคาระหว่างร้านชั่วคราว", piSub: "หยุดเปรียบเทียบราคาระหว่างร้านชั่วคราว", piGo: "เปิด ›", fixedLabel: "ราคาตายตัว", priceTabTitle: "ข้อมูลราคา" },
  ko: { inclShip: "배송비 포함", lowestInc: "배송비 포함", cmpChip: "{s} 외 {n}곳 ›", cmpFilter: "💰 가격 비교", cmpOnlyHead: "가격 비교", piTitle: "가격 안내", priceTabDesc: "판매처 간 가격 비교는 잠시 중단했습니다.", piSub: "판매처 간 가격 비교는 잠시 중단했습니다.", piGo: "열기 ›", fixedLabel: "정가", priceTabTitle: "가격 안내" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_PRICE[code] || UI_PRICE.en);

// v6(화해 벤치마킹) 문자열: 할인행사 바·모달, 피부타입 칩, 좋은 점/주의할 점, 비교함 (7개 국어)
const UI_V6 = {
  "en": {"saleFlag": "SALE", "saleTitle": "December 2026 sale notices", "saleSub": "Only events we checked on official pages; finished ones drop off automatically.", "saleActive": "Happening now", "saleUpcoming": "Starting soon", "saleAlways": "Ongoing", "saleEndsToday": "Ends today", "saleEndsTomorrow": "Ends tomorrow!", "saleDaysLeft": "{n} days left", "saleLink": "Official page", "saleNote": "Dates and conditions follow the official pages — check the store page again before you visit.", "saleNone": "No events running right now.", "saleMoreFmt": "+{n}", "skinAll": "All skin", "skin": {"dry": "Dry", "oily": "Oily", "sensitive": "Sensitive", "trouble": "Acne-prone"}, "prosLabel": "Good points", "consLabel": "Watch out", "keyIngLabel": "Key ingredients", "ingDetail": "See ingredient details", "cmpBtn": "Compare", "cmpAdded": "Added to the compare box.", "cmpRemoved": "Removed from the compare box.", "cmpFull": "You can compare up to 3 items.", "cmpBarFmt": "Compare box {n}/3", "cmpOpen": "Compare", "cmpTitle": "Compare at a glance", "cmpChannel": "Channel", "cmpTotal": "Total incl. shipping", "cmpSkin": "Best for", "cmpIng": "Key ingredients", "cmpPros": "Good points", "cmpCons": "Watch out", "cmpEmpty": "Nothing in the compare box yet.", "cmpHint": "Tap the scale on up to 3 items, then compare them here.", "cmpRemove": "Remove", "cmpClear": "Clear all"},
  "ja": {"saleFlag": "SALE", "saleTitle": "2026年12月のセール情報", "saleSub": "公式ページで確認したイベントのみ。終了したものは自動で消えます。", "saleActive": "開催中", "saleUpcoming": "まもなく開始", "saleAlways": "常時", "saleEndsToday": "本日終了", "saleEndsTomorrow": "明日終了！", "saleDaysLeft": "残り{n}日", "saleLink": "公式ページ", "saleNote": "日程・条件は公式ページの情報です。来店前に店舗ページをもう一度確認してください。", "saleNone": "現在開催中のお知らせはありません。", "saleMoreFmt": "+{n}", "skinAll": "すべての肌", "skin": {"dry": "乾燥肌", "oily": "脂性肌", "sensitive": "敏感肌", "trouble": "ニキビ肌"}, "prosLabel": "良いところ", "consLabel": "注意点", "keyIngLabel": "主な成分", "ingDetail": "成分の詳細を見る", "cmpBtn": "比較", "cmpAdded": "比較ボックスに追加しました。", "cmpRemoved": "比較ボックスから外しました。", "cmpFull": "比較は最大3つまでです。", "cmpBarFmt": "比較 {n}/3", "cmpOpen": "比較する", "cmpTitle": "まとめて比較", "cmpChannel": "チャネル", "cmpTotal": "送料込み合計", "cmpSkin": "おすすめ肌タイプ", "cmpIng": "主な成分", "cmpPros": "良いところ", "cmpCons": "注意点", "cmpEmpty": "比較ボックスはまだ空です。", "cmpHint": "最大3つの商品で⚖️を押すと、ここで比較できます。", "cmpRemove": "外す", "cmpClear": "すべて外す"},
  "zh-CN": {"saleFlag": "SALE", "saleTitle": "2026年12月优惠活动", "saleSub": "仅列出已在官网确认的活动，结束的活动会自动消失。", "saleActive": "进行中", "saleUpcoming": "即将开始", "saleAlways": "长期", "saleEndsToday": "今日结束", "saleEndsTomorrow": "明天结束！", "saleDaysLeft": "剩 {n} 天", "saleLink": "官方页面", "saleNote": "日期与条件以官方页面为准，前往门店前请再看一次活动页。", "saleNone": "目前没有进行中的活动。", "saleMoreFmt": "+{n}", "skinAll": "全部肤质", "skin": {"dry": "干性", "oily": "油性", "sensitive": "敏感", "trouble": "痘痘肌"}, "prosLabel": "优点", "consLabel": "注意", "keyIngLabel": "核心成分", "ingDetail": "查看成分详情", "cmpBtn": "比较", "cmpAdded": "已加入比较清单。", "cmpRemoved": "已从比较清单移除。", "cmpFull": "最多只能比较3个商品。", "cmpBarFmt": "比较 {n}/3", "cmpOpen": "开始比较", "cmpTitle": "并排比较", "cmpChannel": "渠道", "cmpTotal": "含运费总价", "cmpSkin": "推荐肤质", "cmpIng": "核心成分", "cmpPros": "优点", "cmpCons": "注意", "cmpEmpty": "比较清单还是空的。", "cmpHint": "在最多3个商品上点⚖️，就能在这里比较。", "cmpRemove": "移除", "cmpClear": "全部清除"},
  "zh-TW": {"saleFlag": "SALE", "saleTitle": "2026年12月優惠活動", "saleSub": "僅列出已在官網確認的活動，結束的活動會自動消失。", "saleActive": "進行中", "saleUpcoming": "即將開始", "saleAlways": "長期", "saleEndsToday": "今日結束", "saleEndsTomorrow": "明天結束！", "saleDaysLeft": "剩 {n} 天", "saleLink": "官方頁面", "saleNote": "日期與條件以官方頁面為準，前往門市前請再看一次活動頁。", "saleNone": "目前沒有進行中的活動。", "saleMoreFmt": "+{n}", "skinAll": "全部膚質", "skin": {"dry": "乾性", "oily": "油性", "sensitive": "敏感", "trouble": "痘痘肌"}, "prosLabel": "優點", "consLabel": "注意", "keyIngLabel": "核心成分", "ingDetail": "查看成分詳情", "cmpBtn": "比較", "cmpAdded": "已加入比較清單。", "cmpRemoved": "已從比較清單移除。", "cmpFull": "最多只能比較3個商品。", "cmpBarFmt": "比較 {n}/3", "cmpOpen": "開始比較", "cmpTitle": "並排比較", "cmpChannel": "渠道", "cmpTotal": "含運費總價", "cmpSkin": "推薦膚質", "cmpIng": "核心成分", "cmpPros": "優點", "cmpCons": "注意", "cmpEmpty": "比較清單還是空的。", "cmpHint": "在最多3個商品上點⚖️，就能在這裡比較。", "cmpRemove": "移除", "cmpClear": "全部清除"},
  "vi": {"saleFlag": "SALE", "saleTitle": "Khuyến mãi tháng 12/2026", "saleSub": "Chỉ các chương trình đã kiểm tra trên trang chính thức; chương trình đã kết thúc sẽ tự ẩn.", "saleActive": "Đang diễn ra", "saleUpcoming": "Sắp bắt đầu", "saleAlways": "Thường xuyên", "saleEndsToday": "Kết thúc hôm nay", "saleEndsTomorrow": "Mai là hết!", "saleDaysLeft": "Còn {n} ngày", "saleLink": "Trang chính thức", "saleNote": "Ngày và điều kiện theo trang chính thức — hãy xem lại trang cửa hàng trước khi đến.", "saleNone": "Hiện không có chương trình nào.", "saleMoreFmt": "+{n}", "skinAll": "Mọi loại da", "skin": {"dry": "Da khô", "oily": "Da dầu", "sensitive": "Da nhạy cảm", "trouble": "Da mụn"}, "prosLabel": "Điểm hay", "consLabel": "Lưu ý", "keyIngLabel": "Thành phần chính", "ingDetail": "Xem chi tiết thành phần", "cmpBtn": "So sánh", "cmpAdded": "Đã thêm vào giỏ so sánh.", "cmpRemoved": "Đã bỏ khỏi giỏ so sánh.", "cmpFull": "Chỉ so sánh được tối đa 3 sản phẩm.", "cmpBarFmt": "So sánh {n}/3", "cmpOpen": "So sánh", "cmpTitle": "So sánh nhanh", "cmpChannel": "Kênh", "cmpTotal": "Tổng gồm phí ship", "cmpSkin": "Phù hợp với", "cmpIng": "Thành phần chính", "cmpPros": "Điểm hay", "cmpCons": "Lưu ý", "cmpEmpty": "Giỏ so sánh đang trống.", "cmpHint": "Chạm ⚖️ ở tối đa 3 sản phẩm để so sánh tại đây.", "cmpRemove": "Bỏ", "cmpClear": "Xóa tất cả"},
  "th": {"saleFlag": "SALE", "saleTitle": "โปรโมชันธันวาคม 2026", "saleSub": "เฉพาะกิจกรรมที่ตรวจสอบจากหน้าทางการแล้ว กิจกรรมที่จบแล้วจะหายไปเอง", "saleActive": "กำลังจัดอยู่", "saleUpcoming": "กำลังจะเริ่ม", "saleAlways": "ตลอดทั้งปี", "saleEndsToday": "สิ้นสุดวันนี้", "saleEndsTomorrow": "พรุ่งนี้หมดเขต!", "saleDaysLeft": "เหลือ {n} วัน", "saleLink": "หน้าทางการ", "saleNote": "วันและเงื่อนไขมาจากหน้าทางการ ตรวจสอบหน้าของร้านอีกครั้งก่อนไป", "saleNone": "ตอนนี้ไม่มีกิจกรรมที่จัดอยู่", "saleMoreFmt": "+{n}", "skinAll": "ทุกสภาพผิว", "skin": {"dry": "ผิวแห้ง", "oily": "ผิวมัน", "sensitive": "ผิวแพ้ง่าย", "trouble": "ผิวเป็นสิว"}, "prosLabel": "ข้อดี", "consLabel": "ข้อควรระวัง", "keyIngLabel": "ส่วนผสมหลัก", "ingDetail": "ดูรายละเอียดส่วนผสม", "cmpBtn": "เปรียบเทียบ", "cmpAdded": "เพิ่มในรายการเปรียบเทียบแล้ว", "cmpRemoved": "นำออกจากรายการแล้ว", "cmpFull": "เปรียบเทียบได้สูงสุด 3 รายการ", "cmpBarFmt": "เปรียบเทียบ {n}/3", "cmpOpen": "เปรียบเทียบ", "cmpTitle": "เทียบให้เห็นชัด ๆ", "cmpChannel": "ช่องทาง", "cmpTotal": "รวมค่าส่ง", "cmpSkin": "เหมาะกับ", "cmpIng": "ส่วนผสมหลัก", "cmpPros": "ข้อดี", "cmpCons": "ข้อควรระวัง", "cmpEmpty": "รายการเปรียบเทียบยังว่างอยู่", "cmpHint": "แตะ ⚖️ ที่สินค้าสูงสุด 3 ชิ้น แล้วมาเทียบกันที่นี่", "cmpRemove": "นำออก", "cmpClear": "ล้างทั้งหมด"},
  "ko": {"saleFlag": "SALE", "saleTitle": "2026년 12월 할인행사", "saleSub": "공식 페이지에서 확인한 행사만 보여드려요. 끝난 행사는 자동으로 사라집니다.", "saleActive": "진행 중", "saleUpcoming": "곧 시작", "saleAlways": "상시", "saleEndsToday": "오늘 마감", "saleEndsTomorrow": "내일 마감!", "saleDaysLeft": "{n}일 남음", "saleLink": "공식 페이지", "saleNote": "일정·조건은 공식 페이지 기준이며, 방문 전 매장 페이지에서 한 번 더 확인하세요.", "saleNone": "지금 진행 중인 행사가 없어요.", "saleMoreFmt": "+{n}", "skinAll": "전체 피부", "skin": {"dry": "건성", "oily": "지성", "sensitive": "민감성", "trouble": "트러블"}, "prosLabel": "좋은 점", "consLabel": "주의할 점", "keyIngLabel": "핵심 성분", "ingDetail": "성분 상세 보기", "cmpBtn": "비교", "cmpAdded": "비교함에 담았어요.", "cmpRemoved": "비교함에서 뺐어요.", "cmpFull": "비교는 최대 3개까지 할 수 있어요.", "cmpBarFmt": "비교함 {n}/3", "cmpOpen": "비교하기", "cmpTitle": "나란히 비교", "cmpChannel": "채널", "cmpTotal": "배송비 포함 총액", "cmpSkin": "추천 피부", "cmpIng": "핵심 성분", "cmpPros": "좋은 점", "cmpCons": "주의할 점", "cmpEmpty": "비교함이 비어 있어요.", "cmpHint": "상품에서 ⚖️를 눌러 최대 3개까지 담으면 여기서 비교할 수 있어요.", "cmpRemove": "빼기", "cmpClear": "비교함 비우기"}
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V6[code] || UI_V6.en);

// v7 문자열: 셰이드·퍼스널컬러 파인더, 택스프리 안내, 남자/선물 픽, 대체템 (7개 국어)
const UI_V7 = {
  "en": {"storeBrand": "Official brand store", "tabShade": "🎨 Shade", "shadeTitle": "Find your Korean cushion shade", "shadeSub": "Start from your skin depth and undertone, or jump from a MAC / Fenty shade you already wear.", "shadeDepth": "1 · Skin depth", "shadeUnder": "2 · Undertone", "shadeKnown": "Know your MAC or Fenty shade?", "shadeAny": "Choose a shade", "shadeResult": "Your match", "shadeSeason": "Personal color", "shadeLines": "Korean cushions to try", "shadeApprox": "Approximate match — swatch on your jawline in the store.", "shadeTips": "Before you buy", "shadeStores": "Where to test 25+ shades", "shadeStoresSub": "Small Olive Young branches often stock only 21–23. These flagship and town stores carry the widest tester ranges — check before you go.", "shadeMap": "Open in map", "shadeHours": "Hours", "shadeReset": "Reset", "shadePrice": "{won} · checked {date}", "shadeListPrice": "list {won}", "shadeLoading": "Loading the shade chart…", "shadeFail": "Couldn't load the shade chart.", "shadeDeepTag": "Deep 30+", "taxBadge": "TAX FREE", "taxNote": "Foreign visitors: spend ₩15,000 or more in one purchase at a tax-refund store (most big Olive Young stores), show your physical passport, and the VAT comes off at the counter — about 5–8%. Some items and branches are excluded; in pharmacies ask first.", "taxModal": "₩15,000+ in one purchase + your physical passport = instant tax refund at tax-refund stores (about 5–8%).", "dupeLabel": "Sold out? Try this instead", "dupeBtn": "See alternative", "pickAll": "All", "pickMen": "👨 Men's daily", "pickGift20": "🎁 Gifts under ₩30k", "pickGift30": "🎁 Gifts ₩30k+", "pickMenTitle": "Men's daily picks", "pickMenSub": "Non-sticky sun care, soothing basics and a simple cleanser — no makeup look needed.", "pickGiftTitle": "Winter gift picks", "pickGiftSub": "Hand cream, lip mask and best-sellers by budget, each with one reason to give it.", "pickWhy": "Why this pick", "pickBuy": "Open store page", "pickEmpty": "No picks here yet."},
  "ja": {"storeBrand": "ブランド公式ストア", "tabShade": "🎨 色番", "shadeTitle": "韓国クッションの色番を探す", "shadeSub": "肌の明るさとアンダートーンから選ぶか、普段使っているMAC／Fentyの色番から始めましょう。", "shadeDepth": "1・肌の明るさ", "shadeUnder": "2・アンダートーン", "shadeKnown": "MAC・Fentyの色番が分かりますか？", "shadeAny": "色番を選ぶ", "shadeResult": "マッチ結果", "shadeSeason": "パーソナルカラー", "shadeLines": "試すべき韓国クッション", "shadeApprox": "近似マッチです。店頭であごのラインで必ずテスターを確認してください。", "shadeTips": "買う前に", "shadeStores": "25号以上を試せる店舗", "shadeStoresSub": "小さなオリーブヤングは21〜23号しか置かないことが多いです。旗艦店・タウン店はテスターの幅が最も広いので、行く前に確認を。", "shadeMap": "地図で開く", "shadeHours": "営業時間", "shadeReset": "リセット", "shadePrice": "{won}・{date}確認", "shadeListPrice": "定価 {won}", "shadeLoading": "色番表を読み込み中…", "shadeFail": "色番表を読み込めませんでした。", "shadeDeepTag": "ディープ30号+", "taxBadge": "免税", "taxNote": "外国人旅行者の方へ：免税対象店舗（大きなオリーブヤングなど）で1回15,000ウォン以上購入し、実物のパスポートを提示すると、レジでVATが差し引かれます（約5〜8%）。対象外の商品・店舗があります。薬局では先に確認を。", "taxModal": "1回15,000ウォン以上＋実物パスポートで、免税店舗ならレジで即時免税（約5〜8%）。", "dupeLabel": "品切れならこちら", "dupeBtn": "代替を見る", "pickAll": "すべて", "pickMen": "👨 メンズ定番", "pickGift20": "🎁 ギフト3万ウォン未満", "pickGift30": "🎁 ギフト3万ウォン以上", "pickMenTitle": "メンズの定番", "pickMenSub": "べたつかない日焼け止め、鎮静の基本、シンプルな洗顔。メイク感なしでOK。", "pickGiftTitle": "冬のギフトピック", "pickGiftSub": "ハンドクリーム、リップマスク、人気品を予算別に。贈る理由もひとこと。", "pickWhy": "おすすめの理由", "pickBuy": "販売ページを開く", "pickEmpty": "まだピックがありません。"},
  "zh-CN": {"storeBrand": "品牌官方店", "tabShade": "🎨 色号", "shadeTitle": "找到你的韩系气垫色号", "shadeSub": "从肤色深浅和冷暖调开始，或直接用你已有的 MAC／Fenty 色号跳转。", "shadeDepth": "1 · 肤色深浅", "shadeUnder": "2 · 冷暖调", "shadeKnown": "知道自己 MAC 或 Fenty 的色号？", "shadeAny": "选择色号", "shadeResult": "匹配结果", "shadeSeason": "个人色彩", "shadeLines": "值得试的韩系气垫", "shadeApprox": "近似匹配，购买前请在下颌线试色。", "shadeTips": "买之前", "shadeStores": "能试 25 号以上的门店", "shadeStoresSub": "小店通常只有 21–23 号。旗舰店和商圈大店试色最全，去之前先确认。", "shadeMap": "在地图打开", "shadeHours": "营业时间", "shadeReset": "重置", "shadePrice": "{won} · {date} 确认", "shadeListPrice": "原价 {won}", "shadeLoading": "正在加载色号表…", "shadeFail": "色号表加载失败。", "shadeDeepTag": "深色 30 号+", "taxBadge": "退税", "taxNote": "外国游客：在退税门店（多数大型 Olive Young）单笔满 15,000 韩元，出示实体护照，可在收银台直接扣除增值税（约 5–8%）。部分商品和门店不适用；药店请先询问。", "taxModal": "单笔满 15,000 韩元＋实体护照，在退税门店可直接免税（约 5–8%）。", "dupeLabel": "断货就试这个", "dupeBtn": "查看替代", "pickAll": "全部", "pickMen": "👨 男士日常", "pickGift20": "🎁 3万韩元以下礼物", "pickGift30": "🎁 3万韩元以上礼物", "pickMenTitle": "男士日常推荐", "pickMenSub": "不黏腻的防晒、舒缓基础款和简单洁面，不需要化妆感。", "pickGiftTitle": "冬季礼物推荐", "pickGiftSub": "护手霜、唇膜和热销品，按预算分组，每个都附一句推荐理由。", "pickWhy": "推荐理由", "pickBuy": "打开销售页面", "pickEmpty": "暂无推荐。"},
  "zh-TW": {"storeBrand": "品牌官方店", "tabShade": "🎨 色號", "shadeTitle": "找到你的韓系氣墊色號", "shadeSub": "從膚色深淺和冷暖調開始，或直接用你已有的 MAC／Fenty 色號跳轉。", "shadeDepth": "1 · 膚色深淺", "shadeUnder": "2 · 冷暖調", "shadeKnown": "知道自己 MAC 或 Fenty 的色號？", "shadeAny": "選擇色號", "shadeResult": "匹配結果", "shadeSeason": "個人色彩", "shadeLines": "值得試的韓系氣墊", "shadeApprox": "近似匹配，購買前請在下頜線試色。", "shadeTips": "買之前", "shadeStores": "能試 25 號以上的門市", "shadeStoresSub": "小店通常只有 21–23 號。旗艦店和商圈大店試色最全，去之前先確認。", "shadeMap": "在地圖開啟", "shadeHours": "營業時間", "shadeReset": "重置", "shadePrice": "{won} · {date} 確認", "shadeListPrice": "原價 {won}", "shadeLoading": "正在載入色號表…", "shadeFail": "色號表載入失敗。", "shadeDeepTag": "深色 30 號+", "taxBadge": "退稅", "taxNote": "外國旅客：在退稅門市（多數大型 Olive Young）單筆滿 15,000 韓元，出示實體護照，可在收銀台直接扣除營業稅（約 5–8%）。部分商品與門市不適用；藥局請先詢問。", "taxModal": "單筆滿 15,000 韓元＋實體護照，在退稅門市可直接免稅（約 5–8%）。", "dupeLabel": "缺貨就試這個", "dupeBtn": "查看替代", "pickAll": "全部", "pickMen": "👨 男士日常", "pickGift20": "🎁 3萬韓元以下禮物", "pickGift30": "🎁 3萬韓元以上禮物", "pickMenTitle": "男士日常推薦", "pickMenSub": "不黏膩的防曬、舒緩基礎款和簡單潔面，不需要化妝感。", "pickGiftTitle": "冬季禮物推薦", "pickGiftSub": "護手霜、唇膜和熱銷品，依預算分組，每個都附一句推薦理由。", "pickWhy": "推薦理由", "pickBuy": "開啟銷售頁面", "pickEmpty": "暫無推薦。"},
  "vi": {"storeBrand": "Cửa hàng chính hãng", "tabShade": "🎨 Màu cushion", "shadeTitle": "Tìm màu cushion Hàn Quốc của bạn", "shadeSub": "Bắt đầu từ độ sáng và tông da, hoặc từ mã MAC / Fenty bạn đang dùng.", "shadeDepth": "1 · Độ sáng da", "shadeUnder": "2 · Tông da", "shadeKnown": "Biết mã MAC hoặc Fenty của bạn?", "shadeAny": "Chọn mã", "shadeResult": "Kết quả", "shadeSeason": "Màu cá nhân", "shadeLines": "Cushion Hàn nên thử", "shadeApprox": "Khớp tương đối — hãy thử ở viền hàm tại cửa hàng.", "shadeTips": "Trước khi mua", "shadeStores": "Nơi thử được 25+", "shadeStoresSub": "Chi nhánh nhỏ thường chỉ có 21–23. Các cửa hàng flagship/town có dải tester rộng nhất — kiểm tra trước khi đến.", "shadeMap": "Mở bản đồ", "shadeHours": "Giờ mở cửa", "shadeReset": "Đặt lại", "shadePrice": "{won} · kiểm tra {date}", "shadeListPrice": "giá gốc {won}", "shadeLoading": "Đang tải bảng màu…", "shadeFail": "Không tải được bảng màu.", "shadeDeepTag": "Sẫm 30+", "taxBadge": "HOÀN THUẾ", "taxNote": "Du khách nước ngoài: mua từ 15.000₩ trở lên trong một lần tại cửa hàng hoàn thuế (phần lớn Olive Young lớn), xuất trình hộ chiếu bản gốc để được trừ VAT tại quầy — khoảng 5–8%. Một số mặt hàng và chi nhánh không áp dụng; ở nhà thuốc hãy hỏi trước.", "taxModal": "Một lần từ 15.000₩ + hộ chiếu bản gốc = hoàn thuế ngay tại cửa hàng hoàn thuế (khoảng 5–8%).", "dupeLabel": "Hết hàng? Thử món này", "dupeBtn": "Xem lựa chọn khác", "pickAll": "Tất cả", "pickMen": "👨 Nam dùng hằng ngày", "pickGift20": "🎁 Quà dưới 30.000₩", "pickGift30": "🎁 Quà từ 30.000₩", "pickMenTitle": "Gợi ý cho nam", "pickMenSub": "Chống nắng không dính, dưỡng dịu cơ bản và sữa rửa mặt đơn giản — không cần makeup.", "pickGiftTitle": "Quà tặng mùa đông", "pickGiftSub": "Kem tay, mặt nạ môi và món bán chạy theo ngân sách, kèm lý do nên tặng.", "pickWhy": "Vì sao nên chọn", "pickBuy": "Mở trang bán", "pickEmpty": "Chưa có gợi ý."},
  "th": {"storeBrand": "ร้านทางการของแบรนด์", "tabShade": "🎨 เบอร์สี", "shadeTitle": "หาเบอร์คุชชั่นเกาหลีที่ใช่", "shadeSub": "เริ่มจากระดับความสว่างและอันเดอร์โทน หรือใช้เบอร์ MAC / Fenty ที่ใช้อยู่ก็ได้", "shadeDepth": "1 · ความสว่างผิว", "shadeUnder": "2 · อันเดอร์โทน", "shadeKnown": "รู้เบอร์ MAC หรือ Fenty ของคุณไหม?", "shadeAny": "เลือกเบอร์", "shadeResult": "ผลลัพธ์", "shadeSeason": "โทนสีส่วนตัว", "shadeLines": "คุชชั่นเกาหลีที่ควรลอง", "shadeApprox": "เป็นการจับคู่โดยประมาณ ควรลองที่แนวกรามในร้านก่อนซื้อ", "shadeTips": "ก่อนซื้อ", "shadeStores": "ร้านที่ลองเบอร์ 25+ ได้", "shadeStoresSub": "สาขาเล็กมักมีแค่ 21–23 สาขาแฟล็กชิปและทาวน์มีเทสเตอร์ให้ลองกว้างที่สุด ตรวจสอบก่อนไป", "shadeMap": "เปิดในแผนที่", "shadeHours": "เวลาเปิด", "shadeReset": "เริ่มใหม่", "shadePrice": "{won} · ตรวจสอบ {date}", "shadeListPrice": "ราคาปกติ {won}", "shadeLoading": "กำลังโหลดตารางเบอร์สี…", "shadeFail": "โหลดตารางเบอร์สีไม่ได้", "shadeDeepTag": "ผิวเข้ม 30+", "taxBadge": "ยกเว้นภาษี", "taxNote": "นักท่องเที่ยวต่างชาติ: ซื้อครบ 15,000 วอนขึ้นไปต่อครั้งที่ร้านที่ร่วมคืนภาษี (Olive Young สาขาใหญ่ส่วนมาก) แสดงพาสปอร์ตตัวจริง จะหัก VAT ที่เคาน์เตอร์ ประมาณ 5–8% บางสินค้าและบางสาขาไม่ร่วม ร้านขายยาควรถามก่อน", "taxModal": "ซื้อครบ 15,000 วอนต่อครั้ง + พาสปอร์ตตัวจริง = คืนภาษีทันทีที่ร้านที่ร่วมรายการ (ประมาณ 5–8%)", "dupeLabel": "ของหมด? ลองสิ่งนี้", "dupeBtn": "ดูตัวเลือกอื่น", "pickAll": "ทั้งหมด", "pickMen": "👨 ผู้ชายใช้ทุกวัน", "pickGift20": "🎁 ของขวัญต่ำกว่า 30,000 วอน", "pickGift30": "🎁 ของขวัญ 30,000 วอนขึ้นไป", "pickMenTitle": "ของใช้ผู้ชายประจำวัน", "pickMenSub": "กันแดดไม่เหนอะ ตัวปลอบประโลมพื้นฐาน และโฟมล้างหน้าธรรมดา ไม่ต้องแต่งหน้า", "pickGiftTitle": "ของขวัญหน้าหนาว", "pickGiftSub": "ครีมทามือ มาสก์ริมฝีปาก และของขายดี แบ่งตามงบ พร้อมเหตุผลสั้น ๆ", "pickWhy": "เหตุผลที่แนะนำ", "pickBuy": "เปิดหน้าร้าน", "pickEmpty": "ยังไม่มีคำแนะนำ"},
  "ko": {"storeBrand": "브랜드 공식몰", "tabShade": "🎨 셰이드", "shadeTitle": "내 K-쿠션 호수 찾기", "shadeSub": "피부 밝기와 언더톤으로 고르거나, 쓰던 MAC·Fenty 호수에서 바로 시작하세요.", "shadeDepth": "1 · 피부 밝기", "shadeUnder": "2 · 언더톤", "shadeKnown": "MAC·Fenty 호수를 아시나요?", "shadeAny": "호수 선택", "shadeResult": "매칭 결과", "shadeSeason": "퍼스널컬러", "shadeLines": "테스트해 볼 K-쿠션", "shadeApprox": "근사 매칭이에요. 매장에서 턱선에 꼭 테스트해 보세요.", "shadeTips": "사기 전에", "shadeStores": "25호 이상 테스트 가능한 매장", "shadeStoresSub": "작은 올리브영은 21~23호만 있는 경우가 많아요. 플래그십·타운 매장이 테스터가 가장 다양하니 방문 전 확인하세요.", "shadeMap": "지도에서 열기", "shadeHours": "영업시간", "shadeReset": "초기화", "shadePrice": "{won} · {date} 확인", "shadeListPrice": "정가 {won}", "shadeLoading": "셰이드 표를 불러오는 중…", "shadeFail": "셰이드 표를 불러오지 못했어요.", "shadeDeepTag": "딥 30호+", "taxBadge": "즉시 면세", "taxNote": "외국인 방문객: 택스리펀 매장(대형 올리브영 대부분)에서 1회 15,000원 이상 구매하고 실물 여권을 보여주면 계산대에서 부가세를 빼 줍니다(약 5~8%). 일부 상품·매장은 제외되니, 약국에서는 먼저 물어보세요.", "taxModal": "1회 15,000원 이상 + 실물 여권 = 택스리펀 매장에서 즉시 면세(약 5~8%).", "dupeLabel": "품절이면 대신 이거!", "dupeBtn": "대체템 보기", "pickAll": "전체", "pickMen": "👨 남자 데일리", "pickGift20": "🎁 선물 3만원 미만", "pickGift30": "🎁 선물 3만원 이상", "pickMenTitle": "남자 데일리 픽", "pickMenSub": "끈적이지 않는 선케어, 진정 기초, 심플한 클렌저. 메이크업 느낌 없이 쓰기 좋아요.", "pickGiftTitle": "겨울 선물 픽", "pickGiftSub": "핸드크림·립 마스크·베스트셀러를 예산별로, 선물 이유 한 줄과 함께.", "pickWhy": "추천 이유", "pickBuy": "판매 페이지 열기", "pickEmpty": "아직 추천이 없어요."}
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V7[code] || UI_V7.en);

// v8 문자열: 올영·다이소 탭 분리, 평점/리뷰, 효과 칩, 정렬 (7개 국어)
const UI_V8 = {
  "en": {"tabPharm": "💊 Pharmacy", "tabOliveyoung": "🛍️ Olive Young", "tabDaiso": "🏬 Daiso", "headOliveyoung": "Olive Young bestsellers", "headDaiso": "Daiso value picks", "headEffectFmt": "{cat} ranking", "searchHead": "Results for “{q}”", "searchPh": "Search brands & products", "sortLabel": "Sort", "sortPopular": "Popular", "sortRating": "Rating", "sortPrice": "Total", "effectAll": "All concerns", "effects": {"moisture": "moisture", "soothing": "soothing", "brightening": "dark spots", "pore": "pores & oil", "firming": "firmness"}, "ratingLine": "★ {score}", "ratingReviews": "{n} reviews", "ratingSrcGlow": "Glowpick review data, checked {date}", "ratingSrc": "Olive Young / Daiso review data, checked {date}", "reviewTitle": "Rate it in one line", "reviewPh": "One line about what worked for you", "reviewSubmit": "Post", "reviewThanks": "Saved on this device.", "reviewEmpty": "No one-line reviews yet — be the first.", "reviewMine": "You", "reviewCount": "{n} one-line reviews", "reviewLocal": "One-line reviews are saved on this device only.", "reviewTooShort": "Write at least 2 characters.", "reviewStar": "{n} of 5 stars"},
  "ja": {"tabPharm": "💊 薬局", "tabOliveyoung": "🛍️ オリヤン", "tabDaiso": "🏬 ダイソー", "headOliveyoung": "オリヤン人気アイテム", "headDaiso": "ダイソーお得アイテム", "headEffectFmt": "{cat} 人気ランキング", "searchHead": "「{q}」の検索結果", "searchPh": "ブランド・商品を検索", "sortLabel": "並び替え", "sortPopular": "人気順", "sortRating": "評価順", "sortPrice": "価格が安い順", "effectAll": "すべての悩み", "effects": {"moisture": "うるおい", "soothing": "鎮静", "brightening": "シミ", "pore": "毛穴・皮脂", "firming": "弾力"}, "ratingLine": "★ {score}", "ratingReviews": "レビュー{n}件", "ratingSrcGlow": "グローピックのレビュー値（{date}確認）", "ratingSrc": "オリヤン・ダイソーのレビュー値（{date}確認）", "reviewTitle": "一言レビューを書く", "reviewPh": "よかった点を一言で", "reviewSubmit": "投稿", "reviewThanks": "この端末に保存しました。", "reviewEmpty": "まだレビューがありません。最初の一人に。", "reviewMine": "あなた", "reviewCount": "一言レビュー{n}件", "reviewLocal": "一言レビューはこの端末にのみ保存されます。", "reviewTooShort": "2文字以上で入力してください。", "reviewStar": "5つ星中{n}"},
  "zh-CN": {"tabPharm": "💊 药店", "tabOliveyoung": "🛍️ Olive Young", "tabDaiso": "🏬 大创", "headOliveyoung": "Olive Young 热卖", "headDaiso": "大创高性价比单品", "headEffectFmt": "{cat} 人气排行", "searchHead": "“{q}”的搜索结果", "searchPh": "搜索品牌·产品", "sortLabel": "排序", "sortPopular": "人气优先", "sortRating": "评分优先", "sortPrice": "总价", "effectAll": "全部诉求", "effects": {"moisture": "保湿", "soothing": "舒缓", "brightening": "淡斑", "pore": "毛孔控油", "firming": "紧致"}, "ratingLine": "★ {score}", "ratingReviews": "{n}条评论", "ratingSrcGlow": "Glowpick 评论数据（{date}核实）", "ratingSrc": "Olive Young·大创评论数据（{date}核实）", "reviewTitle": "写一句话评价", "reviewPh": "用一句话说说效果", "reviewSubmit": "发布", "reviewThanks": "已保存在本设备。", "reviewEmpty": "还没有评价，来当第一个。", "reviewMine": "我", "reviewCount": "{n}条一句话评价", "reviewLocal": "一句话评价只保存在本设备。", "reviewTooShort": "请至少输入2个字。", "reviewStar": "5星中的{n}星"},
  "zh-TW": {"tabPharm": "💊 藥局", "tabOliveyoung": "🛍️ Olive Young", "tabDaiso": "🏬 大創", "headOliveyoung": "Olive Young 熱賣", "headDaiso": "大創高性價比單品", "headEffectFmt": "{cat} 人氣排行", "searchHead": "「{q}」的搜尋結果", "searchPh": "搜尋品牌·產品", "sortLabel": "排序", "sortPopular": "人氣優先", "sortRating": "評分優先", "sortPrice": "總價", "effectAll": "全部訴求", "effects": {"moisture": "保濕", "soothing": "舒緩", "brightening": "淡斑", "pore": "毛孔控油", "firming": "緊緻"}, "ratingLine": "★ {score}", "ratingReviews": "{n}則評論", "ratingSrcGlow": "Glowpick 評論資料（{date}確認）", "ratingSrc": "Olive Young·大創評論資料（{date}確認）", "reviewTitle": "寫一句話評價", "reviewPh": "用一句話說說效果", "reviewSubmit": "發布", "reviewThanks": "已儲存在本裝置。", "reviewEmpty": "還沒有評價，來當第一個。", "reviewMine": "我", "reviewCount": "{n}則一句話評價", "reviewLocal": "一句話評價只儲存在本裝置。", "reviewTooShort": "請至少輸入2個字。", "reviewStar": "5星中的{n}星"},
  "vi": {"tabPharm": "💊 Nhà thuốc", "tabOliveyoung": "🛍️ Olive Young", "tabDaiso": "🏬 Daiso", "headOliveyoung": "Bán chạy tại Olive Young", "headDaiso": "Đồ giá tốt ở Daiso", "headEffectFmt": "Xếp hạng {cat}", "searchHead": "Kết quả cho “{q}”", "searchPh": "Tìm thương hiệu, sản phẩm", "sortLabel": "Sắp xếp", "sortPopular": "Phổ biến", "sortRating": "Đánh giá", "sortPrice": "Tổng", "effectAll": "Mọi vấn đề da", "effects": {"moisture": "dưỡng ẩm", "soothing": "làm dịu", "brightening": "thâm nám", "pore": "lỗ chân lông", "firming": "đàn hồi"}, "ratingLine": "★ {score}", "ratingReviews": "{n} đánh giá", "ratingSrcGlow": "Dữ liệu đánh giá Glowpick, kiểm tra {date}", "ratingSrc": "Dữ liệu đánh giá Olive Young·Daiso, kiểm tra {date}", "reviewTitle": "Đánh giá một dòng", "reviewPh": "Một dòng về điều bạn thấy hiệu quả", "reviewSubmit": "Gửi", "reviewThanks": "Đã lưu trên thiết bị này.", "reviewEmpty": "Chưa có đánh giá nào — bạn là người đầu tiên.", "reviewMine": "Bạn", "reviewCount": "{n} đánh giá một dòng", "reviewLocal": "Đánh giá một dòng chỉ lưu trên thiết bị này.", "reviewTooShort": "Hãy viết ít nhất 2 ký tự.", "reviewStar": "{n} trên 5 sao"},
  "th": {"tabPharm": "💊 ร้านขายยา", "tabOliveyoung": "🛍️ Olive Young", "tabDaiso": "🏬 Daiso", "headOliveyoung": "สินค้าขายดี Olive Young", "headDaiso": "ของคุ้มค่าไดโซ", "headEffectFmt": "อันดับ {cat}", "searchHead": "ผลการค้นหา “{q}”", "searchPh": "ค้นหาแบรนด์·สินค้า", "sortLabel": "เรียง", "sortPopular": "ยอดนิยม", "sortRating": "คะแนน", "sortPrice": "ยอดรวม", "effectAll": "ทุกปัญหา", "effects": {"moisture": "ความชุ่มชื้น", "soothing": "ปลอบประโลม", "brightening": "จุดด่างดำ", "pore": "รูขุมขน", "firming": "ความกระชับ"}, "ratingLine": "★ {score}", "ratingReviews": "{n} รีวิว", "ratingSrcGlow": "ข้อมูลรีวิว Glowpick ตรวจสอบ {date}", "ratingSrc": "ข้อมูลรีวิว Olive Young·Daiso ตรวจสอบ {date}", "reviewTitle": "ให้คะแนนเป็นประโยคเดียว", "reviewPh": "เขียนหนึ่งประโยคถึงสิ่งที่ได้ผลกับคุณ", "reviewSubmit": "โพสต์", "reviewThanks": "บันทึกในเครื่องนี้แล้ว", "reviewEmpty": "ยังไม่มีรีวิว มาเป็นคนแรกกัน", "reviewMine": "คุณ", "reviewCount": "{n} รีวิวสั้น", "reviewLocal": "รีวิวสั้นบันทึกไว้ในเครื่องนี้เท่านั้น", "reviewTooShort": "ใส่อย่างน้อย 2 ตัวอักษร", "reviewStar": "{n} จาก 5 ดาว"},
  "ko": {"tabPharm": "💊 약국", "tabOliveyoung": "🛍️ 올영", "tabDaiso": "🏬 다이소", "headOliveyoung": "올리브영 인기템", "headDaiso": "다이소 가성비템", "headEffectFmt": "{cat} 인기순위", "searchHead": "‘{q}’ 검색 결과", "searchPh": "브랜드·제품 검색", "sortLabel": "정렬", "sortPopular": "인기순", "sortRating": "평점순", "sortPrice": "낮은 가격순", "effectAll": "전체 고민", "effects": {"moisture": "수분·보습", "soothing": "진정·트러블", "brightening": "미백·잡티", "pore": "모공·피지", "firming": "탄력·주름"}, "ratingLine": "★ {score}", "ratingReviews": "리뷰 {n}", "ratingSrcGlow": "글로우픽 리뷰 기준 ({date} 확인)", "ratingSrc": "올리브영·다이소 리뷰 기준 ({date} 확인)", "reviewTitle": "별점 · 한줄 리뷰", "reviewPh": "써 본 느낌을 한 줄로", "reviewSubmit": "등록", "reviewThanks": "이 기기에 저장했어요.", "reviewEmpty": "아직 한줄 리뷰가 없어요. 첫 번째로 남겨 주세요.", "reviewMine": "나", "reviewCount": "한줄 리뷰 {n}개", "reviewLocal": "한줄 리뷰는 이 기기에만 저장돼요.", "reviewTooShort": "2자 이상 적어 주세요.", "reviewStar": "5점 중 {n}점"}
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V8[code] || UI_V8.en);

// v9 문자열: 연령대 필터 · 컴팩트 필터 바 · 카드 판매처 한 줄 (7개 국어)
const UI_V9 = {
  "en": { "ageLabel": "Age", "ageAll": "All ages", "ages": {"10s": "Teens", "20s": "20s", "30s": "30s", "40s": "40s+"}, "fPick": "Picks", "fSort": "Sort", "fSkin": "Skin type", "fEffect": "Concern", "fPrice": "Price", "bestShort": "Total" },
  "ja": { "ageLabel": "年代", "ageAll": "すべての年代", "ages": {"10s": "10代", "20s": "20代", "30s": "30代", "40s": "40代+"}, "fPick": "特集", "fSort": "並び替え", "fSkin": "肌質", "fEffect": "悩み", "fPrice": "価格", "bestShort": "合計" },
  "zh-CN": { "ageLabel": "年龄段", "ageAll": "全部年龄", "ages": {"10s": "10代", "20s": "20代", "30s": "30代", "40s": "40岁以上"}, "fPick": "精选", "fSort": "排序", "fSkin": "肤质", "fEffect": "诉求", "fPrice": "价格", "bestShort": "总价" },
  "zh-TW": { "ageLabel": "年齡層", "ageAll": "全部年齡", "ages": {"10s": "10代", "20s": "20代", "30s": "30代", "40s": "40歲以上"}, "fPick": "精選", "fSort": "排序", "fSkin": "膚質", "fEffect": "訴求", "fPrice": "價格", "bestShort": "總價" },
  "vi": { "ageLabel": "Độ tuổi", "ageAll": "Mọi độ tuổi", "ages": {"10s": "10-19", "20s": "20-29", "30s": "30-39", "40s": "40+"}, "fPick": "Chọn lọc", "fSort": "Sắp xếp", "fSkin": "Loại da", "fEffect": "Vấn đề", "fPrice": "Giá", "bestShort": "Tổng" },
  "th": { "ageLabel": "ช่วงอายุ", "ageAll": "ทุกช่วงอายุ", "ages": {"10s": "10-19", "20s": "20-29", "30s": "30-39", "40s": "40+"}, "fPick": "คัดสรร", "fSort": "เรียง", "fSkin": "สภาพผิว", "fEffect": "ปัญหา", "fPrice": "ราคา", "bestShort": "ยอดรวม" },
  "ko": { "ageLabel": "연령대", "ageAll": "전체", "ages": {"10s": "10대", "20s": "20대", "30s": "30대", "40s": "40대+"}, "fPick": "추천", "fSort": "정렬", "fSkin": "피부타입", "fEffect": "효과", "fPrice": "가격", "bestShort": "총액" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V9[code] || UI_V9.en);

// v12 문자열: 화장품 찜 · 외국어 화면 올리브영 매장가 (7개 국어)
const UI_V12 = {
  "en": { "detailBtn": "View details", "pharmNoMatch": "No pharmacy items match “{q}”. Brands like this are usually on the Olive Young tab.", "pharmNoMatchBtn": "Search Olive Young", "savedTitle": "My Shopping List", "savedDesc": "Save pharmacy items and cosmetics, then show them all at the counter.", "saveBtn": "Save", "storePriceLabel": "Olive Young price", "storePriceNote": "Olive Young's listed price. Stores can differ during sales.", "onlineLow": "Online {won} incl. shipping", "saveUpTo": "Save {won} vs. the priciest store" },
  "ja": { "detailBtn": "詳しく見る", "pharmNoMatch": "「{q}」に合う薬局アイテムはありません。このようなブランドはオリーブヤングタブにあります。", "pharmNoMatchBtn": "オリーブヤングで探す", "savedTitle": "お買い物リスト", "savedDesc": "薬局アイテムやコスメを保存して、レジでまとめて見せられます。", "saveBtn": "保存", "storePriceLabel": "オリーブヤング価格", "storePriceNote": "オリーブヤングの販売価格です。セール中は店舗と異なる場合があります。", "onlineLow": "ネット {won}（送料込み）", "saveUpTo": "一番高い店より{won}お得" },
  "zh-CN": { "detailBtn": "查看详情", "pharmNoMatch": "没有符合“{q}”的药店商品。这类品牌通常在 Olive Young 标签页。", "pharmNoMatchBtn": "在 Olive Young 搜索", "savedTitle": "我的购物清单", "savedDesc": "保存想买的药品和美妆，到店一次性展示。", "saveBtn": "收藏", "storePriceLabel": "Olive Young 价格", "storePriceNote": "Olive Young 标价，促销期间门店价格可能不同。", "onlineLow": "网购 {won}（含运费）", "saveUpTo": "比最贵的店省 {won}" },
  "zh-TW": { "detailBtn": "查看詳情", "pharmNoMatch": "沒有符合「{q}」的藥局商品。這類品牌通常在 Olive Young 分頁。", "pharmNoMatchBtn": "在 Olive Young 搜尋", "savedTitle": "我的購物清單", "savedDesc": "儲存想買的藥品和美妝，到店一次展示。", "saveBtn": "收藏", "storePriceLabel": "Olive Young 價格", "storePriceNote": "Olive Young 標價，促銷期間門市價格可能不同。", "onlineLow": "網購 {won}（含運費）", "saveUpTo": "比最貴的店省 {won}" },
  "vi": { "detailBtn": "Xem chi tiết", "pharmNoMatch": "Không có sản phẩm nhà thuốc nào khớp “{q}”. Thương hiệu này thường ở tab Olive Young.", "pharmNoMatchBtn": "Tìm ở Olive Young", "savedTitle": "Danh sách mua sắm", "savedDesc": "Lưu thuốc và mỹ phẩm muốn mua, rồi đưa nhân viên xem một lần.", "saveBtn": "Lưu", "storePriceLabel": "Giá Olive Young", "storePriceNote": "Giá niêm yết của Olive Young; cửa hàng có thể khác khi khuyến mãi.", "onlineLow": "Online {won} (gồm phí ship)", "saveUpTo": "Tiết kiệm {won} so với nơi đắt nhất" },
  "th": { "detailBtn": "ดูรายละเอียด", "pharmNoMatch": "ไม่พบสินค้าร้านขายยาที่ตรงกับ “{q}” แบรนด์แบบนี้มักอยู่ในแท็บ Olive Young", "pharmNoMatchBtn": "ค้นหาใน Olive Young", "savedTitle": "รายการซื้อของ", "savedDesc": "บันทึกยาและเครื่องสำอางที่อยากซื้อ แล้วยื่นให้พนักงานดูทีเดียว", "saveBtn": "บันทึก", "storePriceLabel": "ราคา Olive Young", "storePriceNote": "ราคาตั้งของ Olive Young ช่วงลดราคาที่ร้านอาจต่างกัน", "onlineLow": "ออนไลน์ {won} (รวมค่าส่ง)", "saveUpTo": "ถูกกว่าร้านที่แพงสุด {won}" },
  "ko": { "detailBtn": "자세히 보기", "pharmNoMatch": "약국 품목 중 “{q}”에 맞는 제품이 없어요. 이런 브랜드는 보통 올영 탭에 있어요.", "pharmNoMatchBtn": "올영에서 찾기", "savedTitle": "쇼핑 리스트", "savedDesc": "약국·올영·다이소에서 살 제품을 저장해 두고 한 번에 보여 주세요.", "saveBtn": "찜", "storePriceLabel": "올리브영 판매가", "storePriceNote": "올리브영 판매가예요. 세일 기간엔 매장과 다를 수 있어요.", "onlineLow": "온라인 {won} (배송비 포함)", "saveUpTo": "가장 비싼 곳보다 {won} 절약" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V12[code] || UI_V12.en);

// v13 문자열: 매장 도구 — 바코드 스캔 · 직원에게 보여주는 쇼핑 리스트 · 매장 필수 문장 · 택스리펀 계산기 · 내 피부 타입 (7개 국어)
const UI_V13 = {
  "en": {
    "bcChip": "📷 Scan barcode", "bcTitle": "Scan a barcode", "bcHint": "Point your camera at the barcode on the box.",
    "bcLoading": "Starting the camera…", "bcNoCam": "The camera isn't available here. Type the numbers under the barcode instead.",
    "bcDenied": "Camera access is blocked. Allow it in your browser settings, or type the numbers under the barcode.",
    "bcManualPh": "Numbers under the barcode", "bcManualBtn": "Find", "bcInvalid": "Type the 8–14 digits under the barcode.",
    "bcNoMatch": "Barcode {code} isn't in our list yet.", "bcKorean": "It's a Korean product code (starts with 880).",
    "bcLinkTitle": "Which product is it? Link it once and it opens by itself next time on this phone.",
    "bcLinkPh": "Type the product or brand name", "bcLinkBtn": "This one", "bcRescan": "Scan again", "bcNoResult": "No product with that name.",
    "listBtn": "🧾 Show list to staff", "listSub": "Show this screen to the staff. Tap an item once you have it.",
    "listFound": "{n} of {total} in your basket", "listShare": "Share list", "listCopied": "List copied", "listCopyFail": "Couldn't copy the list. Take a screenshot instead.",
    "phraseTitle": "Tap to show a phrase",
    "phrases": { "tester": "Do you have a tester?", "taxfree": "Can I get an instant tax refund? I have my passport.", "shade": "Do you have this in other shades?", "card": "Can I pay by card?", "bag": "One bag, please.", "receipt": "Receipt, please." },
    "taxTitle": "Tax refund calculator", "taxPh": "Total of one purchase (₩)", "taxSaved": "Use my saved Olive Young items ({won})",
    "taxUnder": "Add {won} more to the same purchase to get a refund (minimum ₩15,000).",
    "taxInstant": "Instant refund at the counter: about {low}–{high} back. Bring your physical passport.",
    "taxAirport": "₩1,000,000 or more in one purchase can't be refunded at the counter. Claim it at the airport or a downtown refund desk: about {low}–{high}.",
    "taxFoot": "One store, one receipt. For visitors staying under 6 months; some items and branches are excluded.",
    "mySkinAsk": "What's your skin type? We'll show matching products first and point out ingredients to check.",
    "mySkinSkip": "Skip", "mySkinOn": "Showing products for {skin} skin first.", "mySkinChange": "Change", "mySkinFit": "Fits your skin",
    "mySkinWarnTitle": "For {skin} skin", "mySkinNote": "Based on the key ingredients we list, not the full label.",
    "warn": { "fragrance": "Contains fragrance. Patch test first.", "alcohol": "Contains alcohol. It can feel drying.", "retinol": "Contains a retinoid. Start slowly and wear sunscreen.", "acid": "Contains an exfoliating acid. It can sting.", "heavyOil": "Rich oils or butters. It may feel heavy or clog pores." }
  },
  "ja": {
    "bcChip": "📷 バーコード", "bcTitle": "バーコードを読み取る", "bcHint": "箱のバーコードにカメラを向けてください。",
    "bcLoading": "カメラを起動中…", "bcNoCam": "ここではカメラが使えません。バーコードの下の数字を入力してください。",
    "bcDenied": "カメラが許可されていません。ブラウザ設定で許可するか、バーコードの下の数字を入力してください。",
    "bcManualPh": "バーコードの下の数字", "bcManualBtn": "探す", "bcInvalid": "バーコードの下の8〜14桁の数字を入力してください。",
    "bcNoMatch": "バーコード {code} はまだリストにありません。", "bcKorean": "韓国の商品コードです（880で始まる）。",
    "bcLinkTitle": "どの商品ですか？一度つなげると、次からこのスマホで自動で開きます。",
    "bcLinkPh": "商品名やブランド名を入力", "bcLinkBtn": "これ", "bcRescan": "もう一度読み取る", "bcNoResult": "その名前の商品はありません。",
    "listBtn": "🧾 店員に見せるリスト", "listSub": "この画面を店員に見せてください。手に取った商品はタップ。",
    "listFound": "{total}個中 {n}個 カゴに入れました", "listShare": "リストを共有", "listCopied": "リストをコピーしました", "listCopyFail": "リストをコピーできませんでした。画面を保存してください。",
    "phraseTitle": "タップしてフレーズを見せる",
    "phrases": { "tester": "テスターはありますか？", "taxfree": "即時免税できますか？パスポートがあります。", "shade": "これの他の色はありますか？", "card": "カードで払えますか？", "bag": "袋を一つください。", "receipt": "レシートをください。" },
    "taxTitle": "免税（タックスリファンド）計算", "taxPh": "1回の会計の合計（₩）", "taxSaved": "保存したオリーブヤング商品を使う（{won}）",
    "taxUnder": "同じ会計であと {won} 買うと免税になります（ ₩15,000）。",
    "taxInstant": "レジで即時免税：約 {low}〜{high} 戻ります。パスポート原本を持参してください。",
    "taxAirport": "1回の会計が ₩1,000,000 以上はレジで免税できません。空港か市内の還付カウンターで：約 {low}〜{high}。",
    "taxFoot": "1店舗・1枚のレシートごと。滞在6か月未満の旅行者のみ。対象外の商品・店舗もあります。",
    "mySkinAsk": "肌質は？合う商品を先に表示し、気をつけたい成分をお知らせします。",
    "mySkinSkip": "スキップ", "mySkinOn": "{skin}向けの商品を先に表示中。", "mySkinChange": "変更", "mySkinFit": "あなたの肌に合う",
    "mySkinWarnTitle": "{skin}の方へ", "mySkinNote": "表示している主な成分だけで判断しています。全成分は箱で確認を。",
    "warn": { "fragrance": "香料入り。先にパッチテストを。", "alcohol": "アルコール入り。乾燥を感じることがあります。", "retinol": "レチノール系入り。少しずつ使い、日焼け止めを。", "acid": "角質ケアの酸入り。しみることがあります。", "heavyOil": "油分・バター多め。重く感じたり毛穴が詰まることも。" }
  },
  "zh-CN": {
    "bcChip": "📷 扫条码", "bcTitle": "扫描条码", "bcHint": "把相机对准盒子上的条码。",
    "bcLoading": "正在打开相机…", "bcNoCam": "这里无法使用相机。请输入条码下方的数字。",
    "bcDenied": "相机权限被阻止。请在浏览器设置中允许，或输入条码下方的数字。",
    "bcManualPh": "条码下方的数字", "bcManualBtn": "查找", "bcInvalid": "请输入条码下方的8–14位数字。",
    "bcNoMatch": "条码 {code} 还不在我们的清单里。", "bcKorean": "这是韩国商品编码（以880开头）。",
    "bcLinkTitle": "是哪个商品？关联一次，下次在这部手机上会自动打开。",
    "bcLinkPh": "输入商品名或品牌", "bcLinkBtn": "就是这个", "bcRescan": "重新扫描", "bcNoResult": "没有这个名字的商品。",
    "listBtn": "🧾 给店员看清单", "listSub": "把这个画面给店员看。拿到的商品点一下。",
    "listFound": "已放入购物篮 {n}/{total}", "listShare": "分享清单", "listCopied": "清单已复制", "listCopyFail": "无法复制清单，请截图保存。",
    "phraseTitle": "点一下出示常用句",
    "phrases": { "tester": "有试用装吗？", "taxfree": "可以即时退税吗？我带了护照。", "shade": "这个还有别的色号吗？", "card": "可以刷卡吗？", "bag": "请给我一个袋子。", "receipt": "请给我收据。" },
    "taxTitle": "退税计算器", "taxPh": "一次结账的总额（₩）", "taxSaved": "用我收藏的 Olive Young 商品（{won}）",
    "taxUnder": "同一笔结账再买 {won} 就能退税（ ₩15,000）。",
    "taxInstant": "柜台即时退税：大约退 {low}–{high}。请带护照原件。",
    "taxAirport": "一次结账满 ₩1,000,000 不能在柜台退税，请在机场或市区退税处办理：大约 {low}–{high}。",
    "taxFoot": "按一家店、一张收据计算。仅限停留不满6个月的游客；部分商品和门店除外。",
    "mySkinAsk": "你是什么肤质？我们会先显示适合的产品，并提醒需要注意的成分。",
    "mySkinSkip": "跳过", "mySkinOn": "优先显示适合{skin}的产品。", "mySkinChange": "更改", "mySkinFit": "适合你的肤质",
    "mySkinWarnTitle": "{skin}请注意", "mySkinNote": "只根据我们列出的主要成分判断，完整成分请看包装。",
    "warn": { "fragrance": "含香料，请先做局部测试。", "alcohol": "含酒精，可能会觉得干。", "retinol": "含视黄醇类，请慢慢建立耐受并做好防晒。", "acid": "含去角质酸，可能会刺痛。", "heavyOil": "油脂或乳木果较多，可能厚重或堵塞毛孔。" }
  },
  "zh-TW": {
    "bcChip": "📷 掃條碼", "bcTitle": "掃描條碼", "bcHint": "把相機對準盒子上的條碼。",
    "bcLoading": "正在開啟相機…", "bcNoCam": "這裡無法使用相機。請輸入條碼下方的數字。",
    "bcDenied": "相機權限被封鎖。請在瀏覽器設定中允許，或輸入條碼下方的數字。",
    "bcManualPh": "條碼下方的數字", "bcManualBtn": "查詢", "bcInvalid": "請輸入條碼下方的8–14位數字。",
    "bcNoMatch": "條碼 {code} 還不在我們的清單裡。", "bcKorean": "這是韓國商品編碼（880開頭）。",
    "bcLinkTitle": "是哪個商品？連結一次，下次在這支手機上會自動打開。",
    "bcLinkPh": "輸入商品名或品牌", "bcLinkBtn": "就是這個", "bcRescan": "重新掃描", "bcNoResult": "沒有這個名稱的商品。",
    "listBtn": "🧾 給店員看清單", "listSub": "把這個畫面給店員看。拿到的商品點一下。",
    "listFound": "已放入購物籃 {n}/{total}", "listShare": "分享清單", "listCopied": "清單已複製", "listCopyFail": "無法複製清單，請截圖保存。",
    "phraseTitle": "點一下出示常用句",
    "phrases": { "tester": "有試用品嗎？", "taxfree": "可以即時退稅嗎？我有帶護照。", "shade": "這個還有其他色號嗎？", "card": "可以刷卡嗎？", "bag": "請給我一個袋子。", "receipt": "請給我收據。" },
    "taxTitle": "退稅計算機", "taxPh": "一次結帳的總額（₩）", "taxSaved": "用我收藏的 Olive Young 商品（{won}）",
    "taxUnder": "同一筆結帳再買 {won} 就能退稅（ ₩15,000）。",
    "taxInstant": "櫃檯即時退稅：大約退 {low}–{high}。請帶護照正本。",
    "taxAirport": "一次結帳滿 ₩1,000,000 不能在櫃檯退稅，請在機場或市區退稅處辦理：大約 {low}–{high}。",
    "taxFoot": "以一家店、一張收據計算。僅限停留未滿6個月的旅客；部分商品與門市除外。",
    "mySkinAsk": "你是什麼膚質？我們會先顯示適合的產品，並提醒要注意的成分。",
    "mySkinSkip": "略過", "mySkinOn": "優先顯示適合{skin}的產品。", "mySkinChange": "更改", "mySkinFit": "適合你的膚質",
    "mySkinWarnTitle": "{skin}請注意", "mySkinNote": "只根據我們列出的主要成分判斷，完整成分請看包裝。",
    "warn": { "fragrance": "含香料，請先做局部測試。", "alcohol": "含酒精，可能會覺得乾。", "retinol": "含視黃醇類，請慢慢建立耐受並做好防曬。", "acid": "含去角質酸，可能會刺痛。", "heavyOil": "油脂或乳油木較多，可能厚重或堵塞毛孔。" }
  },
  "vi": {
    "bcChip": "📷 Quét mã vạch", "bcTitle": "Quét mã vạch", "bcHint": "Hướng camera vào mã vạch trên hộp.",
    "bcLoading": "Đang mở camera…", "bcNoCam": "Không dùng được camera ở đây. Hãy nhập dãy số dưới mã vạch.",
    "bcDenied": "Camera đang bị chặn. Hãy cho phép trong cài đặt trình duyệt, hoặc nhập dãy số dưới mã vạch.",
    "bcManualPh": "Dãy số dưới mã vạch", "bcManualBtn": "Tìm", "bcInvalid": "Hãy nhập 8–14 chữ số dưới mã vạch.",
    "bcNoMatch": "Mã vạch {code} chưa có trong danh sách của chúng tôi.", "bcKorean": "Đây là mã sản phẩm Hàn Quốc (bắt đầu bằng 880).",
    "bcLinkTitle": "Đây là sản phẩm nào? Liên kết một lần, lần sau trên điện thoại này sẽ tự mở.",
    "bcLinkPh": "Nhập tên sản phẩm hoặc thương hiệu", "bcLinkBtn": "Sản phẩm này", "bcRescan": "Quét lại", "bcNoResult": "Không có sản phẩm tên này.",
    "listBtn": "🧾 Cho nhân viên xem danh sách", "listSub": "Đưa màn hình này cho nhân viên. Chạm vào món khi đã lấy.",
    "listFound": "Đã lấy {n}/{total}", "listShare": "Chia sẻ danh sách", "listCopied": "Đã sao chép danh sách", "listCopyFail": "Không sao chép được danh sách. Hãy chụp màn hình.",
    "phraseTitle": "Chạm để hiện câu nói",
    "phrases": { "tester": "Có hàng dùng thử không?", "taxfree": "Tôi được hoàn thuế ngay không? Tôi có hộ chiếu.", "shade": "Sản phẩm này có màu khác không?", "card": "Trả bằng thẻ được không?", "bag": "Cho tôi một túi.", "receipt": "Cho tôi hóa đơn." },
    "taxTitle": "Tính hoàn thuế", "taxPh": "Tổng một lần thanh toán (₩)", "taxSaved": "Dùng các món Olive Young đã lưu ({won})",
    "taxUnder": "Mua thêm {won} trong cùng lần thanh toán để được hoàn thuế (tối thiểu ₩15,000).",
    "taxInstant": "Hoàn thuế ngay tại quầy: nhận lại khoảng {low}–{high}. Mang hộ chiếu bản gốc.",
    "taxAirport": "Một lần thanh toán từ ₩1,000,000 không hoàn tại quầy. Hãy làm ở sân bay hoặc quầy hoàn thuế trong thành phố: khoảng {low}–{high}.",
    "taxFoot": "Tính theo một cửa hàng, một hóa đơn. Chỉ cho khách ở dưới 6 tháng; một số món và cửa hàng không áp dụng.",
    "mySkinAsk": "Da bạn thuộc loại nào? Chúng tôi sẽ hiện sản phẩm hợp trước và nhắc thành phần cần xem.",
    "mySkinSkip": "Bỏ qua", "mySkinOn": "Đang ưu tiên sản phẩm cho da {skin}.", "mySkinChange": "Đổi", "mySkinFit": "Hợp da bạn",
    "mySkinWarnTitle": "Với da {skin}", "mySkinNote": "Chỉ dựa trên thành phần chính chúng tôi liệt kê, không phải toàn bộ nhãn.",
    "warn": { "fragrance": "Có hương liệu. Hãy thử trên da trước.", "alcohol": "Có cồn. Có thể gây khô.", "retinol": "Có retinoid. Dùng từ từ và bôi kem chống nắng.", "acid": "Có axit tẩy da chết. Có thể châm chích.", "heavyOil": "Nhiều dầu hoặc bơ. Có thể nặng mặt hoặc bít lỗ chân lông." }
  },
  "th": {
    "bcChip": "📷 สแกนบาร์โค้ด", "bcTitle": "สแกนบาร์โค้ด", "bcHint": "หันกล้องไปที่บาร์โค้ดบนกล่อง",
    "bcLoading": "กำลังเปิดกล้อง…", "bcNoCam": "ใช้กล้องที่นี่ไม่ได้ พิมพ์ตัวเลขใต้บาร์โค้ดแทนได้",
    "bcDenied": "กล้องถูกบล็อกอยู่ อนุญาตในการตั้งค่าเบราว์เซอร์ หรือพิมพ์ตัวเลขใต้บาร์โค้ด",
    "bcManualPh": "ตัวเลขใต้บาร์โค้ด", "bcManualBtn": "ค้นหา", "bcInvalid": "พิมพ์ตัวเลข 8–14 หลักใต้บาร์โค้ด",
    "bcNoMatch": "บาร์โค้ด {code} ยังไม่มีในรายการของเรา", "bcKorean": "เป็นรหัสสินค้าเกาหลี (ขึ้นต้นด้วย 880)",
    "bcLinkTitle": "เป็นสินค้าไหน? เชื่อมครั้งเดียว ครั้งต่อไปจะเปิดเองในมือถือเครื่องนี้",
    "bcLinkPh": "พิมพ์ชื่อสินค้าหรือแบรนด์", "bcLinkBtn": "อันนี้", "bcRescan": "สแกนอีกครั้ง", "bcNoResult": "ไม่มีสินค้าชื่อนี้",
    "listBtn": "🧾 ให้พนักงานดูรายการ", "listSub": "ยื่นหน้าจอนี้ให้พนักงาน แตะสินค้าเมื่อหยิบแล้ว",
    "listFound": "หยิบแล้ว {n}/{total}", "listShare": "แชร์รายการ", "listCopied": "คัดลอกรายการแล้ว", "listCopyFail": "คัดลอกรายการไม่ได้ กรุณาแคปหน้าจอไว้",
    "phraseTitle": "แตะเพื่อโชว์ประโยค",
    "phrases": { "tester": "มีเทสเตอร์ไหม?", "taxfree": "คืนภาษีทันทีได้ไหม? มีพาสปอร์ตค่ะ/ครับ", "shade": "อันนี้มีสีอื่นไหม?", "card": "จ่ายด้วยบัตรได้ไหม?", "bag": "ขอถุงหนึ่งใบ", "receipt": "ขอใบเสร็จ" },
    "taxTitle": "คำนวณคืนภาษี", "taxPh": "ยอดรวมการจ่ายหนึ่งครั้ง (₩)", "taxSaved": "ใช้สินค้า Olive Young ที่บันทึกไว้ ({won})",
    "taxUnder": "ซื้อเพิ่มอีก {won} ในบิลเดียวกันเพื่อคืนภาษีได้ (ขั้นต่ำ ₩15,000)",
    "taxInstant": "คืนภาษีทันทีที่เคาน์เตอร์: ได้คืนประมาณ {low}–{high} พกพาสปอร์ตตัวจริง",
    "taxAirport": "บิลเดียวตั้งแต่ ₩1,000,000 คืนที่เคาน์เตอร์ไม่ได้ ไปทำที่สนามบินหรือจุดคืนภาษีในเมือง: ประมาณ {low}–{high}",
    "taxFoot": "คิดต่อร้านเดียว ใบเสร็จเดียว สำหรับนักท่องเที่ยวที่อยู่ไม่ถึง 6 เดือน บางสินค้าและบางสาขาไม่ร่วม",
    "mySkinAsk": "ผิวคุณเป็นแบบไหน? เราจะแสดงสินค้าที่เหมาะก่อนและบอกส่วนผสมที่ควรเช็ก",
    "mySkinSkip": "ข้าม", "mySkinOn": "แสดงสินค้าสำหรับผิว{skin}ก่อน", "mySkinChange": "เปลี่ยน", "mySkinFit": "เหมาะกับผิวคุณ",
    "mySkinWarnTitle": "สำหรับผิว{skin}", "mySkinNote": "ดูจากส่วนผสมหลักที่เราระบุเท่านั้น ส่วนผสมทั้งหมดดูที่กล่อง",
    "warn": { "fragrance": "มีน้ำหอม ทดสอบบนผิวก่อน", "alcohol": "มีแอลกอฮอล์ อาจทำให้รู้สึกแห้ง", "retinol": "มีเรตินอยด์ เริ่มใช้ทีละน้อยและทากันแดด", "acid": "มีกรดผลัดเซลล์ อาจแสบ", "heavyOil": "มีน้ำมันหรือบัตเตอร์มาก อาจหนักผิวหรืออุดตัน" }
  },
  "ko": {
    "bcChip": "📷 바코드 스캔", "bcTitle": "바코드 스캔", "bcHint": "상자에 있는 바코드에 카메라를 대 주세요.",
    "bcLoading": "카메라를 켜는 중…", "bcNoCam": "여기서는 카메라를 쓸 수 없어요. 바코드 아래 숫자를 입력해 주세요.",
    "bcDenied": "카메라 권한이 막혀 있어요. 브라우저 설정에서 허용하거나 바코드 아래 숫자를 입력해 주세요.",
    "bcManualPh": "바코드 아래 숫자", "bcManualBtn": "찾기", "bcInvalid": "바코드 아래 숫자 8~14자리를 입력해 주세요.",
    "bcNoMatch": "바코드 {code}는 아직 목록에 없어요.", "bcKorean": "한국 상품 코드예요(880으로 시작).",
    "bcLinkTitle": "어떤 상품인가요? 한 번 연결해 두면 다음부터 이 폰에서 바로 열려요.",
    "bcLinkPh": "제품명이나 브랜드 입력", "bcLinkBtn": "이거예요", "bcRescan": "다시 스캔", "bcNoResult": "그 이름의 상품이 없어요.",
    "listBtn": "🧾 매장에서 리스트 보기", "listSub": "담은 상품은 눌러서 체크하세요.",
    "listFound": "{total}개 중 {n}개 담음", "listShare": "리스트 공유", "listCopied": "리스트를 복사했어요", "listCopyFail": "리스트를 복사하지 못했어요. 화면을 캡처해 주세요.",
    "phraseTitle": "눌러서 크게 보여주기",
    "phrases": { "tester": "테스터 있어요?", "taxfree": "즉시 택스리펀 되나요?", "shade": "다른 색(호수) 있어요?", "card": "카드 돼요?", "bag": "봉투 하나 주세요", "receipt": "영수증 주세요" },
    "taxTitle": "택스리펀 계산기", "taxPh": "한 번 결제 금액(₩)", "taxSaved": "찜한 올영 상품으로 계산({won})",
    "taxUnder": "같은 결제에서 {won} 더 사면 환급돼요(최소 ₩15,000).",
    "taxInstant": "계산대에서 즉시환급: 약 {low}~{high} 돌려받아요. 여권 실물이 필요해요.",
    "taxAirport": "한 번 결제가 ₩1,000,000 이상이면 계산대 즉시환급이 안 돼요. 공항이나 시내 환급창구에서: 약 {low}~{high}.",
    "taxFoot": "한 매장·영수증 한 장 기준. 체류 6개월 미만 외국인 관광객만, 일부 상품·지점 제외.",
    "mySkinAsk": "피부 타입이 어떻게 되세요? 맞는 제품을 먼저 보여주고 확인할 성분을 알려드려요.",
    "mySkinSkip": "건너뛰기", "mySkinOn": "{skin} 피부에 맞는 제품을 먼저 보여주고 있어요.", "mySkinChange": "바꾸기", "mySkinFit": "내 피부에 맞음",
    "mySkinWarnTitle": "{skin} 피부라면 확인", "mySkinNote": "목록에 적힌 주요 성분만 보고 판단해요. 전성분은 상자에서 확인하세요.",
    "warn": { "fragrance": "향료가 들어 있어요. 먼저 조금 발라 보세요.", "alcohol": "알코올이 들어 있어요. 건조하게 느껴질 수 있어요.", "retinol": "레티놀 계열이 들어 있어요. 천천히 쓰고 선크림을 꼭 바르세요.", "acid": "각질 제거 산 성분이 있어요. 따가울 수 있어요.", "heavyOil": "오일·버터가 많아요. 무겁거나 모공이 막힐 수 있어요." }
  }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V13[code] || UI_V13.en);

// v14: 백화점 채널 탭(✨) — 탭 이름·목록 제목. 채널 배지(channel.department)는 UI_BEAUTY, 지도 종류(types.department)는 UI_MAP_TYPES
const UI_V14 = {
  "en": {"tabDepartment": "✨ Department Store", "headDepartment": "Department store beauty icons"},
  "ja": {"tabDepartment": "✨ 百貨店", "headDepartment": "百貨店コスメの定番"},
  "zh-CN": {"tabDepartment": "✨ 百货商店", "headDepartment": "百货商店美妆人气单品"},
  "zh-TW": {"tabDepartment": "✨ 百貨公司", "headDepartment": "百貨公司美妝人氣單品"},
  "vi": {"tabDepartment": "✨ Trung tâm thương mại", "headDepartment": "Mỹ phẩm nổi bật ở trung tâm thương mại"},
  "th": {"tabDepartment": "✨ ห้างสรรพสินค้า", "headDepartment": "บิวตี้ไอคอนในห้างสรรพสินค้า"},
  "ko": {"tabDepartment": "✨ 백화점", "headDepartment": "백화점 대표 화장품"}
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V14[code] || UI_V14.en);
// 직원에게 보여주는 문장은 항상 한국어(언어와 상관없이 같은 문장)
const STAFF_PHRASES_KO = { "tester": "테스터 있어요?", "taxfree": "즉시 택스리펀 되나요? 여권 있어요.", "shade": "이거 다른 색(호수)도 있어요?", "card": "카드 결제 돼요?", "bag": "봉투 하나 주세요.", "receipt": "영수증 주세요." };

// v17: 모달 구매 버튼 — '가격 비교 보기'를 펼치지 않아도 가격(또는 첫 유효) 판매처로 바로 이동 (7개 국어)
const UI_V17 = {
  "en": { "buyAt": "🛒 Buy at {store} ↗" },
  "ja": { "buyAt": "🛒 {store}で買う ↗" },
  "zh-CN": { "buyAt": "🛒 在{store}购买 ↗" },
  "zh-TW": { "buyAt": "🛒 在{store}購買 ↗" },
  "vi": { "buyAt": "🛒 Mua tại {store} ↗" },
  "th": { "buyAt": "🛒 ซื้อที่ {store} ↗" },
  "ko": { "buyAt": "🛒 {store}에서 구매하기 ↗" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V17[code] || UI_V17.en);

// v18: 모두가 보는 한줄 리뷰 (7개 국어)
const UI_V18 = {
  "en": { "reviewFlag": "Report", "reviewTitle": "Traveller reviews", "reviewPublic": "Anonymous. Everyone using the app sees your review. No links.", "reviewShared": "Posted — everyone can see it now.", "reviewSavedLocal": "Couldn't reach the server, so it's saved on this device only.", "reviewLimited": "Too many reviews at once. Try again later.", "reviewNoLink": "Links can't be posted in reviews.", "reviewFail": "Something went wrong. Please try again.", "reviewLoading": "Loading reviews…", "reviewDeviceOnly": "this device only" },
  "ja": { "reviewFlag": "通報", "reviewTitle": "旅行者レビュー", "reviewPublic": "匿名です。投稿したレビューはアプリの全員に表示されます。リンクは不可。", "reviewShared": "投稿しました。全員に表示されます。", "reviewSavedLocal": "サーバーにつながらないため、この端末にだけ保存しました。", "reviewLimited": "短時間に投稿が多すぎます。少し待ってから試してください。", "reviewNoLink": "レビューにリンクは入れられません。", "reviewFail": "うまくいきませんでした。もう一度お試しください。", "reviewLoading": "レビューを読み込み中…", "reviewDeviceOnly": "この端末のみ" },
  "zh-CN": { "reviewFlag": "举报", "reviewTitle": "游客评价", "reviewPublic": "匿名发布，所有用户都能看到你的评价。不能包含链接。", "reviewShared": "已发布，所有人都能看到。", "reviewSavedLocal": "无法连接服务器，只保存在本设备。", "reviewLimited": "发布太频繁，请稍后再试。", "reviewNoLink": "评价里不能放链接。", "reviewFail": "出错了，请再试一次。", "reviewLoading": "正在加载评价…", "reviewDeviceOnly": "仅本设备" },
  "zh-TW": { "reviewFlag": "檢舉", "reviewTitle": "旅客評價", "reviewPublic": "匿名發布，所有使用者都看得到你的評價。不能包含連結。", "reviewShared": "已發布，所有人都看得到。", "reviewSavedLocal": "無法連線伺服器，只儲存在本裝置。", "reviewLimited": "發布太頻繁，請稍後再試。", "reviewNoLink": "評價裡不能放連結。", "reviewFail": "發生錯誤，請再試一次。", "reviewLoading": "正在載入評價…", "reviewDeviceOnly": "僅本裝置" },
  "vi": { "reviewFlag": "Báo cáo", "reviewTitle": "Đánh giá của du khách", "reviewPublic": "Ẩn danh. Mọi người dùng ứng dụng đều thấy đánh giá của bạn. Không chèn liên kết.", "reviewShared": "Đã đăng — mọi người đều thấy.", "reviewSavedLocal": "Không kết nối được máy chủ nên chỉ lưu trên thiết bị này.", "reviewLimited": "Bạn đăng quá nhanh. Hãy thử lại sau.", "reviewNoLink": "Không thể đăng liên kết trong đánh giá.", "reviewFail": "Có lỗi xảy ra. Hãy thử lại.", "reviewLoading": "Đang tải đánh giá…", "reviewDeviceOnly": "chỉ thiết bị này" },
  "th": { "reviewFlag": "รายงาน", "reviewTitle": "รีวิวจากนักท่องเที่ยว", "reviewPublic": "ไม่ระบุตัวตน ทุกคนที่ใช้แอปจะเห็นรีวิวของคุณ ห้ามใส่ลิงก์", "reviewShared": "โพสต์แล้ว ทุกคนเห็นได้", "reviewSavedLocal": "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ จึงบันทึกไว้ในเครื่องนี้เท่านั้น", "reviewLimited": "โพสต์ถี่เกินไป ลองใหม่ภายหลัง", "reviewNoLink": "ใส่ลิงก์ในรีวิวไม่ได้", "reviewFail": "เกิดข้อผิดพลาด ลองอีกครั้ง", "reviewLoading": "กำลังโหลดรีวิว…", "reviewDeviceOnly": "เฉพาะเครื่องนี้" },
  "ko": { "reviewFlag": "신고", "reviewTitle": "별점 · 한줄 리뷰", "reviewPublic": "익명으로 올라가고, 앱을 쓰는 모든 사람에게 보여요. 링크는 넣을 수 없어요.", "reviewShared": "등록했어요. 이제 모두에게 보여요.", "reviewSavedLocal": "서버에 연결되지 않아 이 기기에만 저장했어요.", "reviewLimited": "너무 자주 올렸어요. 잠시 뒤 다시 해 주세요.", "reviewNoLink": "리뷰에는 링크를 넣을 수 없어요.", "reviewFail": "잘 안 됐어요. 다시 해 주세요.", "reviewLoading": "리뷰 불러오는 중…", "reviewDeviceOnly": "이 기기에만" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V18[code] || UI_V18.en);

// v18: 정품 판매처 표시 (7개 국어)
const UI_V18_TRUST = {
  "en": { "trustOfficial": "Authorized store", "trustBrand": "Official brand store", "trustRocket": "Coupang direct (Rocket)", "trustCheck": "Check the seller", "trustTip": "Online marketplaces can have fakes or grey imports. Buy from the brand's official store or Coupang Rocket (bought directly by Coupang), or in person at Olive Young or a department store." },
  "ja": { "trustOfficial": "正規販売店", "trustBrand": "ブランド公式ストア", "trustRocket": "クーパン直販（ロケット）", "trustCheck": "販売者を確認", "trustTip": "通販モールには偽物や並行輸入品が混ざることがあります。ブランド公式ストアやクーパンのロケット配送（クーパン直接仕入れ）、またはオリーブヤング・百貨店の店頭で買うと安心です。" },
  "zh-CN": { "trustOfficial": "正规门店", "trustBrand": "品牌官方店", "trustRocket": "Coupang自营（火箭配送）", "trustCheck": "请确认卖家", "trustTip": "网购平台可能有假货或水货。建议在品牌官方店、Coupang火箭配送（Coupang自营采购），或Olive Young、百货店实体店购买。" },
  "zh-TW": { "trustOfficial": "正規門市", "trustBrand": "品牌官方店", "trustRocket": "Coupang自營（火箭配送）", "trustCheck": "請確認賣家", "trustTip": "網購平台可能有假貨或水貨。建議在品牌官方店、Coupang火箭配送（Coupang自營進貨），或Olive Young、百貨公司實體店購買。" },
  "vi": { "trustOfficial": "Cửa hàng chính hãng", "trustBrand": "Cửa hàng chính thức của thương hiệu", "trustRocket": "Coupang bán trực tiếp (Rocket)", "trustCheck": "Kiểm tra người bán", "trustTip": "Sàn mua sắm online có thể có hàng giả hoặc hàng xách tay. Hãy mua ở cửa hàng chính thức của thương hiệu, Coupang Rocket (Coupang nhập trực tiếp), hoặc tại Olive Young, trung tâm thương mại." },
  "th": { "trustOfficial": "ร้านค้าที่ได้รับอนุญาต", "trustBrand": "ร้านทางการของแบรนด์", "trustRocket": "Coupang ขายเอง (Rocket)", "trustCheck": "ตรวจสอบผู้ขาย", "trustTip": "ตลาดออนไลน์อาจมีของปลอมหรือของหิ้ว ควรซื้อจากร้านทางการของแบรนด์ Coupang Rocket (Coupang รับซื้อเอง) หรือที่ Olive Young และห้างสรรพสินค้า" },
  "ko": { "trustOfficial": "정품 매장", "trustBrand": "브랜드 공식스토어", "trustRocket": "쿠팡 직매입(로켓배송)", "trustCheck": "판매자 확인", "trustTip": "오픈마켓에는 가품·병행수입품이 섞일 수 있어요. 브랜드 공식스토어나 쿠팡 로켓배송(쿠팡 직매입), 또는 올리브영·백화점 매장에서 사면 안심이에요." }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V18_TRUST[code] || UI_V18_TRUST.en);

// v19: 제품 사진 출처 (7개 국어)
const UI_V19 = {
  "en": { "photoSrc": "Photo: retailer product page" },
  "ja": { "photoSrc": "写真：販売店の商品ページ" },
  "zh-CN": { "photoSrc": "图片：零售商商品页" },
  "zh-TW": { "photoSrc": "圖片：零售商商品頁" },
  "vi": { "photoSrc": "Ảnh: trang sản phẩm của cửa hàng" },
  "th": { "photoSrc": "ภาพ: หน้าสินค้าของร้านค้า" },
  "ko": { "photoSrc": "사진: 판매처 상품 페이지" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V19[code] || UI_V19.en);

// v20: 미니멀 홈 — 필터 바텀시트·남자/선물 탭 (7개 국어)
const UI_V20 = {
  "en": { "tabPicks": "🎁 Men & Gifts", "filterBtn": "Filter", "filterTitle": "Filter", "filterReset": "Reset", "filterApply": "Show {n} items", "filterApplyPlain": "Done", "filterCount": "{n} filters on", "fsecSort": "Sort", "fsecSkin": "Skin type", "fsecAge": "Age", "fsecCat": "Category", "fsecEffect": "Concern", "fsecPrice": "Price", "fsecPcat": "Symptom", "cardFromShip": "incl. shipping", "cardStore": "Olive Young store price", "cardFixed": "list price", "bcScan": "Scan barcode" },
  "ja": { "tabPicks": "🎁 メンズ・ギフト", "filterBtn": "絞り込み", "filterTitle": "絞り込み", "filterReset": "リセット", "filterApply": "{n}件を表示", "filterApplyPlain": "完了", "filterCount": "絞り込み {n}件", "fsecSort": "並び替え", "fsecSkin": "肌タイプ", "fsecAge": "年代", "fsecCat": "カテゴリー", "fsecEffect": "お悩み", "fsecPrice": "価格", "fsecPcat": "症状", "cardFromShip": "送料込み", "cardStore": "オリーブヤング店頭価格", "cardFixed": "定価", "bcScan": "バーコードを読み取る" },
  "zh-CN": { "tabPicks": "🎁 男士·礼物", "filterBtn": "筛选", "filterTitle": "筛选", "filterReset": "重置", "filterApply": "查看 {n} 件", "filterApplyPlain": "完成", "filterCount": "已选 {n} 项筛选", "fsecSort": "排序", "fsecSkin": "肤质", "fsecAge": "年龄", "fsecCat": "类别", "fsecEffect": "肌肤困扰", "fsecPrice": "价格", "fsecPcat": "症状", "cardFromShip": "含运费价", "cardStore": "Olive Young 门店价", "cardFixed": "定价", "bcScan": "扫描条形码" },
  "zh-TW": { "tabPicks": "🎁 男士·禮物", "filterBtn": "篩選", "filterTitle": "篩選", "filterReset": "重設", "filterApply": "查看 {n} 件", "filterApplyPlain": "完成", "filterCount": "已選 {n} 項篩選", "fsecSort": "排序", "fsecSkin": "膚質", "fsecAge": "年齡", "fsecCat": "類別", "fsecEffect": "肌膚困擾", "fsecPrice": "價格", "fsecPcat": "症狀", "cardFromShip": "含運費價", "cardStore": "Olive Young 門市價", "cardFixed": "定價", "bcScan": "掃描條碼" },
  "vi": { "tabPicks": "🎁 Nam & Quà tặng", "filterBtn": "Bộ lọc", "filterTitle": "Bộ lọc", "filterReset": "Đặt lại", "filterApply": "Xem {n} sản phẩm", "filterApplyPlain": "Xong", "filterCount": "Đang bật {n} bộ lọc", "fsecSort": "Sắp xếp", "fsecSkin": "Loại da", "fsecAge": "Độ tuổi", "fsecCat": "Danh mục", "fsecEffect": "Vấn đề da", "fsecPrice": "Giá", "fsecPcat": "Triệu chứng", "cardFromShip": "gồm phí ship", "cardStore": "giá tại Olive Young", "cardFixed": "giá niêm yết", "bcScan": "Quét mã vạch" },
  "th": { "tabPicks": "🎁 ผู้ชาย·ของขวัญ", "filterBtn": "ตัวกรอง", "filterTitle": "ตัวกรอง", "filterReset": "ล้างค่า", "filterApply": "ดู {n} รายการ", "filterApplyPlain": "เสร็จ", "filterCount": "เปิดตัวกรอง {n} รายการ", "fsecSort": "เรียงตาม", "fsecSkin": "สภาพผิว", "fsecAge": "ช่วงอายุ", "fsecCat": "หมวดหมู่", "fsecEffect": "ปัญหาผิว", "fsecPrice": "ราคา", "fsecPcat": "อาการ", "cardFromShip": "รวมค่าส่ง", "cardStore": "ราคาหน้าร้าน Olive Young", "cardFixed": "ราคาป้าย", "bcScan": "สแกนบาร์โค้ด" },
  "ko": { "tabPicks": "🎁 남자·선물", "filterBtn": "필터", "filterTitle": "필터", "filterReset": "초기화", "filterApply": "{n}개 상품 보기", "filterApplyPlain": "완료", "filterCount": "필터 {n}개 적용", "fsecSort": "정렬", "fsecSkin": "피부 타입", "fsecAge": "연령대", "fsecCat": "카테고리", "fsecEffect": "피부 고민", "fsecPrice": "가격대", "fsecPcat": "증상", "cardFromShip": "배송비 포함", "cardStore": "올리브영 매장가", "cardFixed": "정가", "bcScan": "바코드 스캔" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V20[code] || UI_V20.en);

// v21: 무료 OCR(키가 없을 때 브라우저에서 Tesseract.js로 읽기) (7개 국어)
const UI_V21 = {
  "en": { "ocrFreeMode": "Free on-device text reader · no daily limit", "ocrLoading": "Reading the text in your photo… The first time, it downloads reading data (a few MB).", "ocrMatchHead": "Products we found in the photo", "ocrNote": "The free reader is less accurate than AI. Fix the text below and tap Analyze again if something looks off.", "ocrFail": "Couldn't read text from this photo. Take a closer, brighter shot of the label, or type the ingredients below.", "ocrLoadFail": "Couldn't load the free text reader (check your connection). You can still type the ingredients below.", "ocrOpen": "Open" },
  "ja": { "ocrFreeMode": "端末内の無料文字読み取り · 回数制限なし", "ocrLoading": "写真の文字を読み取っています… 初回は読み取りデータ（数MB）をダウンロードします。", "ocrMatchHead": "写真から見つかった商品", "ocrNote": "無料の読み取りはAIより精度が低めです。おかしな所は下の欄で直してもう一度分析してください。", "ocrFail": "この写真から文字を読み取れませんでした。成分表を明るく近くで撮るか、下に成分を入力してください。", "ocrLoadFail": "無料の文字読み取りを読み込めませんでした（通信を確認）。下に成分を入力して分析できます。", "ocrOpen": "開く" },
  "zh-CN": { "ocrFreeMode": "免费本机文字识别 · 不限次数", "ocrLoading": "正在识别照片中的文字…首次会下载识别数据（几MB）。", "ocrMatchHead": "照片中找到的商品", "ocrNote": "免费识别的准确度低于AI。如有错误，请在下方修改文字后再次分析。", "ocrFail": "无法从这张照片读出文字。请在明亮处靠近拍摄成分表，或在下方手动输入成分。", "ocrLoadFail": "无法加载免费文字识别（请检查网络）。仍可在下方输入成分进行分析。", "ocrOpen": "查看" },
  "zh-TW": { "ocrFreeMode": "免費本機文字辨識 · 不限次數", "ocrLoading": "正在辨識照片中的文字…首次會下載辨識資料（幾MB）。", "ocrMatchHead": "照片中找到的商品", "ocrNote": "免費辨識的準確度低於AI。如有錯誤，請在下方修改文字後再次分析。", "ocrFail": "無法從這張照片讀出文字。請在明亮處靠近拍攝成分表，或在下方手動輸入成分。", "ocrLoadFail": "無法載入免費文字辨識（請檢查網路）。仍可在下方輸入成分進行分析。", "ocrOpen": "查看" },
  "vi": { "ocrFreeMode": "Đọc chữ miễn phí trên máy · không giới hạn lượt", "ocrLoading": "Đang đọc chữ trong ảnh… Lần đầu sẽ tải dữ liệu đọc chữ (vài MB).", "ocrMatchHead": "Sản phẩm tìm thấy trong ảnh", "ocrNote": "Trình đọc miễn phí kém chính xác hơn AI. Nếu thấy sai, hãy sửa chữ bên dưới rồi bấm Phân tích lại.", "ocrFail": "Không đọc được chữ trong ảnh này. Hãy chụp gần, đủ sáng bảng thành phần, hoặc nhập thành phần bên dưới.", "ocrLoadFail": "Không tải được trình đọc chữ miễn phí (kiểm tra kết nối). Bạn vẫn có thể nhập thành phần bên dưới.", "ocrOpen": "Mở" },
  "th": { "ocrFreeMode": "อ่านตัวอักษรฟรีในเครื่อง · ไม่จำกัดครั้ง", "ocrLoading": "กำลังอ่านตัวอักษรในรูป… ครั้งแรกจะดาวน์โหลดข้อมูลการอ่าน (ไม่กี่ MB)", "ocrMatchHead": "สินค้าที่พบในรูป", "ocrNote": "ตัวอ่านฟรีแม่นยำน้อยกว่า AI ถ้ามีจุดผิด แก้ข้อความด้านล่างแล้วกดวิเคราะห์อีกครั้ง", "ocrFail": "อ่านตัวอักษรจากรูปนี้ไม่ได้ ลองถ่ายฉลากส่วนผสมใกล้ ๆ ในที่สว่าง หรือพิมพ์ส่วนผสมด้านล่าง", "ocrLoadFail": "โหลดตัวอ่านตัวอักษรฟรีไม่ได้ (ตรวจสอบการเชื่อมต่อ) ยังพิมพ์ส่วนผสมด้านล่างได้", "ocrOpen": "เปิด" },
  "ko": { "ocrFreeMode": "무료 OCR 모드 · 이 기기에서 읽어요 · 횟수 제한 없음", "ocrLoading": "사진 속 글자를 읽는 중이에요… 처음 한 번은 글자 인식 데이터(몇 MB)를 내려받아요.", "ocrMatchHead": "사진에서 찾은 상품", "ocrNote": "무료 OCR은 AI보다 정확도가 낮아요. 틀린 글자는 아래 칸에서 고친 뒤 다시 분석해 보세요.", "ocrFail": "이 사진에서 글자를 읽지 못했어요. 밝은 곳에서 성분표를 가까이 찍거나 아래에 직접 입력해 주세요.", "ocrLoadFail": "무료 OCR을 불러오지 못했어요(인터넷 연결 확인). 아래에 성분을 직접 입력해도 분석돼요.", "ocrOpen": "보기" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V21[code] || UI_V21.en);

// v22: 뒤로가기 두 번 눌러 종료 (7개 국어)
const UI_V22 = {
  "en": { "backExit": "Press back again to exit" },
  "ja": { "backExit": "もう一度押すと終了します" },
  "zh-CN": { "backExit": "再按一次返回键退出" },
  "zh-TW": { "backExit": "再按一次返回鍵離開" },
  "vi": { "backExit": "Nhấn quay lại lần nữa để thoát" },
  "th": { "backExit": "กดย้อนกลับอีกครั้งเพื่อออก" },
  "ko": { "backExit": "한 번 더 누르면 종료돼요" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V22[code] || UI_V22.en);

// v23: 남자·선물 픽 정렬 기준 안내 — 순위처럼 보이므로 근거(올리브영 리뷰 수)를 적는다
const UI_V23 = {
  "en": { "pickSortNote": "Sorted by most Olive Young reviews. Items without Olive Young reviews come last.", "pickRevCount": "{n} reviews" },
  "ja": { "pickSortNote": "オリーブヤングのレビュー数が多い順。オリーブヤングのレビューがない商品は最後に表示。", "pickRevCount": "レビュー{n}件" },
  "zh-CN": { "pickSortNote": "按 Olive Young 评价数从多到少排序。没有 Olive Young 评价的商品排在最后。", "pickRevCount": "{n} 条评价" },
  "zh-TW": { "pickSortNote": "依 Olive Young 評論數由多到少排序。沒有 Olive Young 評論的商品排在最後。", "pickRevCount": "{n} 則評論" },
  "vi": { "pickSortNote": "Sắp xếp theo số đánh giá trên Olive Young. Sản phẩm chưa có đánh giá Olive Young xếp cuối.", "pickRevCount": "{n} đánh giá" },
  "th": { "pickSortNote": "เรียงตามจำนวนรีวิวใน Olive Young สินค้าที่ไม่มีรีวิว Olive Young อยู่ท้ายสุด", "pickRevCount": "{n} รีวิว" },
  "ko": { "pickSortNote": "올리브영 리뷰 많은 순이에요. 올리브영 리뷰가 없는 상품은 맨 뒤에 있어요.", "pickRevCount": "리뷰 {n}" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V23[code] || UI_V23.en);

// v26: 화장품 상세 맨 위 요약 줄 — 확인된 가격·확인일 + 근처 매장 / 온라인 가격 보기
const UI_V26 = {
  "en": { "qNear": "📍 Nearby {store}", "qOnline": "🛒 Online prices", "qPriceNone": "Price not confirmed yet" },
  "ja": { "qNear": "📍 近くの{store}", "qOnline": "🛒 オンライン価格", "qPriceNone": "価格は未確認です" },
  "zh-CN": { "qNear": "📍 附近的{store}", "qOnline": "🛒 网上价格", "qPriceNone": "价格尚未核实" },
  "zh-TW": { "qNear": "📍 附近的{store}", "qOnline": "🛒 網路價格", "qPriceNone": "價格尚未確認" },
  "vi": { "qNear": "📍 {store} gần đây", "qOnline": "🛒 Giá online", "qPriceNone": "Chưa xác nhận giá" },
  "th": { "qNear": "📍 {store} ใกล้ฉัน", "qOnline": "🛒 ราคาออนไลน์", "qPriceNone": "ยังไม่ได้ยืนยันราคา" },
  "ko": { "qNear": "📍 근처 {store}", "qOnline": "🛒 온라인 가격 보기", "qPriceNone": "가격 미확인" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V26[code] || UI_V26.en);

// v29: 비공개 제품 요청함 — 검색 결과가 0건일 때만 보이는 1줄 요청 상자 (7개 국어)
const UI_V29 = {
  "en": { "reqTitle": "Can't find a product? Tell us its name in one line — no login needed. Requests are never made public.", "reqPh": "Product name only", "reqSend": "Send", "reqEmpty": "Please type a product name.", "reqTooLong": "Please keep it to 100 characters or less.", "reqLink": "Links aren't accepted — just the product name, please.", "reqLimited": "That's enough requests for today. Please try again tomorrow.", "reqThanks": "Thanks! We'll look into adding this product.", "reqFail": "Couldn't send it. Please try again in a moment." },
  "ja": { "reqTitle": "商品が見つかりませんか？商品名を1行で教えてください（ログイン不要）。リクエストは公開されません。", "reqPh": "商品名だけ入力", "reqSend": "送信", "reqEmpty": "商品名を入力してください。", "reqTooLong": "100文字以内で入力してください。", "reqLink": "リンクは送れません。商品名だけ入力してください。", "reqLimited": "今日は送信できません。明日もう一度お試しください。", "reqThanks": "ありがとうございます！追加を検討します。", "reqFail": "送信できませんでした。しばらくしてから再度お試しください。" },
  "zh-CN": { "reqTitle": "找不到商品？用一行告诉我们商品名（无需登录）。请求内容不会公开。", "reqPh": "只填商品名称", "reqSend": "发送", "reqEmpty": "请输入商品名称。", "reqTooLong": "请控制在100字以内。", "reqLink": "不接受链接，请只输入商品名称。", "reqLimited": "今天已达到提交次数，请明天再试。", "reqThanks": "谢谢！我们会考虑添加这个商品。", "reqFail": "发送失败，请稍后再试。" },
  "zh-TW": { "reqTitle": "找不到商品？用一行告訴我們商品名稱（免登入）。需求內容不會公開。", "reqPh": "只填商品名稱", "reqSend": "送出", "reqEmpty": "請輸入商品名稱。", "reqTooLong": "請控制在100字以內。", "reqLink": "不接受連結，請只輸入商品名稱。", "reqLimited": "今天已達送出次數，請明天再試。", "reqThanks": "謝謝！我們會考慮加入這個商品。", "reqFail": "送出失敗，請稍後再試。" },
  "vi": { "reqTitle": "Không tìm thấy sản phẩm? Cho chúng tôi biết tên trong một dòng — không cần đăng nhập. Yêu cầu sẽ không được công khai.", "reqPh": "Chỉ nhập tên sản phẩm", "reqSend": "Gửi", "reqEmpty": "Vui lòng nhập tên sản phẩm.", "reqTooLong": "Vui lòng nhập tối đa 100 ký tự.", "reqLink": "Không nhận liên kết — chỉ nhập tên sản phẩm.", "reqLimited": "Hôm nay bạn đã gửi đủ số lần. Vui lòng thử lại vào ngày mai.", "reqThanks": "Cảm ơn bạn! Chúng tôi sẽ xem xét thêm sản phẩm này.", "reqFail": "Không gửi được. Vui lòng thử lại sau giây lát." },
  "th": { "reqTitle": "หาสินค้าไม่เจอ? บอกชื่อสินค้าเป็นบรรทัดเดียว ไม่ต้องเข้าสู่ระบบ คำขอจะไม่ถูกเปิดเผย", "reqPh": "พิมพ์แค่ชื่อสินค้า", "reqSend": "ส่ง", "reqEmpty": "กรุณาพิมพ์ชื่อสินค้า", "reqTooLong": "กรุณาพิมพ์ไม่เกิน 100 ตัวอักษร", "reqLink": "ไม่รับลิงก์ กรุณาพิมพ์เฉพาะชื่อสินค้า", "reqLimited": "วันนี้ส่งครบจำนวนแล้ว กรุณาลองใหม่พรุ่งนี้", "reqThanks": "ขอบคุณ! เราจะพิจารณาเพิ่มสินค้านี้", "reqFail": "ส่งไม่สำเร็จ กรุณาลองอีกครั้ง" },
  "ko": { "reqTitle": "찾는 제품이 없나요? 제품 이름만 한 줄로 알려주세요 · 로그인 없이 · 요청은 공개되지 않아요", "reqPh": "제품명만 적어주세요", "reqSend": "보내기", "reqEmpty": "제품 이름을 입력해 주세요.", "reqTooLong": "100자까지 입력할 수 있어요.", "reqLink": "링크는 보낼 수 없어요. 제품 이름만 입력해 주세요.", "reqLimited": "오늘은 여기까지예요. 내일 다시 보낼 수 있어요.", "reqThanks": "고마워요! 이 제품을 추가할지 살펴볼게요.", "reqFail": "보내지 못했어요. 잠시 뒤 다시 시도해 주세요." }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V29[code] || UI_V29.en);

// v33: 0원 스캔 1단계 — 스캔 탭 바코드 버튼 · 후보별 대체품 · 후보 없음 폴백 · "라벨에서 읽은 성분 · 확인 필요"
const UI_V33 = {
  "en": { "scanOcrNote": "Photo text can be misread — compare with the box before relying on it.", "scanBc": "Scan a barcode instead", "scanDupe": "Similar alternative", "scanNoMatch": "No product matched. Pick it by name, or type the ingredients.", "scanNamePh": "Product or brand name (e.g. Torriden, 토리든)", "scanTypeBtn": "Type ingredients myself", "scanReadHead": "Ingredients read from the label · please double-check", "scanAnalyzeFail": "Ingredient check didn't run (connection or server). This does NOT mean no caution ingredients — fix the text below and tap Analyze again, or ask the pharmacist.", "scanNameLabel": "Search product by name", "scanDupeAfter": "Same type, similar ingredients" },
  "ja": { "scanOcrNote": "写真の文字は読み違えることがあります。箱の表示と見比べてください。", "scanBc": "バーコードで探す", "scanDupe": "似た代わりの商品", "scanNoMatch": "一致する商品がありませんでした。名前で選ぶか、成分を入力してください。", "scanNamePh": "商品名・ブランド名（例: Torriden、토리든）", "scanTypeBtn": "成分を自分で入力する", "scanReadHead": "ラベルから読み取った成分 · 要確認", "scanAnalyzeFail": "成分チェックができませんでした（通信・サーバー）。注意成分がないという意味ではありません。下の欄で直して再分析するか、薬剤師に確認してください。", "scanNameLabel": "商品名で探す", "scanDupeAfter": "同じ種類・似た成分" },
  "zh-CN": { "scanOcrNote": "照片文字可能识别错误，请与包装上的成分对照。", "scanBc": "改用条形码查找", "scanDupe": "相似替代品", "scanNoMatch": "没有匹配的商品。请按名称选择，或手动输入成分。", "scanNamePh": "商品或品牌名（如 Torriden、토리든）", "scanTypeBtn": "自己输入成分", "scanReadHead": "从标签读出的成分 · 请再确认", "scanAnalyzeFail": "成分检查未能完成（网络或服务器）。这不代表没有需注意的成分——请修改下方文字后重新分析，或向药剂师确认。", "scanNameLabel": "按名称搜索商品", "scanDupeAfter": "同类型、成分相近" },
  "zh-TW": { "scanOcrNote": "照片文字可能辨識錯誤，請與包裝上的成分對照。", "scanBc": "改用條碼查找", "scanDupe": "相似替代品", "scanNoMatch": "沒有符合的商品。請依名稱選擇，或手動輸入成分。", "scanNamePh": "商品或品牌名（如 Torriden、토리든）", "scanTypeBtn": "自己輸入成分", "scanReadHead": "從標籤讀出的成分 · 請再確認", "scanAnalyzeFail": "成分檢查未能完成（網路或伺服器）。這不代表沒有需注意的成分——請修改下方文字後重新分析，或向藥師確認。", "scanNameLabel": "依名稱搜尋商品", "scanDupeAfter": "同類型、成分相近" },
  "vi": { "scanOcrNote": "Chữ từ ảnh có thể bị đọc sai — hãy đối chiếu với bao bì.", "scanBc": "Quét mã vạch thay thế", "scanDupe": "Sản phẩm thay thế tương tự", "scanNoMatch": "Không tìm thấy sản phẩm khớp. Hãy chọn theo tên hoặc tự nhập thành phần.", "scanNamePh": "Tên sản phẩm hoặc thương hiệu (vd: Torriden, 토리든)", "scanTypeBtn": "Tự nhập thành phần", "scanReadHead": "Thành phần đọc từ nhãn · cần kiểm tra lại", "scanAnalyzeFail": "Chưa kiểm tra được thành phần (mạng hoặc máy chủ). Điều này KHÔNG có nghĩa là không có thành phần cần lưu ý — hãy sửa chữ bên dưới rồi phân tích lại, hoặc hỏi dược sĩ.", "scanNameLabel": "Tìm sản phẩm theo tên", "scanDupeAfter": "Cùng loại, thành phần tương tự" },
  "th": { "scanOcrNote": "ข้อความจากรูปอาจอ่านผิด โปรดเทียบกับฉลากบนกล่อง", "scanBc": "สแกนบาร์โค้ดแทน", "scanDupe": "สินค้าทดแทนที่คล้ายกัน", "scanNoMatch": "ไม่พบสินค้าที่ตรงกัน เลือกจากชื่อ หรือพิมพ์ส่วนผสมเอง", "scanNamePh": "ชื่อสินค้าหรือแบรนด์ (เช่น Torriden, 토리든)", "scanTypeBtn": "พิมพ์ส่วนผสมเอง", "scanReadHead": "ส่วนผสมที่อ่านจากฉลาก · โปรดตรวจสอบอีกครั้ง", "scanAnalyzeFail": "ตรวจส่วนผสมไม่สำเร็จ (เครือข่ายหรือเซิร์ฟเวอร์) ไม่ได้หมายความว่าไม่มีส่วนผสมที่ต้องระวัง — แก้ข้อความด้านล่างแล้วกดวิเคราะห์อีกครั้ง หรือถามเภสัชกร", "scanNameLabel": "ค้นหาสินค้าตามชื่อ", "scanDupeAfter": "ประเภทเดียวกัน ส่วนผสมคล้ายกัน" },
  "ko": { "scanOcrNote": "사진 글자는 잘못 읽힐 수 있어요. 상자 표기와 꼭 대조해 주세요.", "scanBc": "바코드로 찾기", "scanDupe": "비슷한 대체품", "scanNoMatch": "맞는 상품을 찾지 못했어요. 이름으로 고르거나 성분을 직접 입력해 주세요.", "scanNamePh": "상품명·브랜드 (예: 토리든, Torriden)", "scanTypeBtn": "성분 직접 입력", "scanReadHead": "라벨에서 읽은 성분 · 확인 필요", "scanAnalyzeFail": "성분 확인을 하지 못했어요(연결·서버 문제). 주의 성분이 없다는 뜻이 아니에요 — 아래 글자를 고쳐 다시 분석하거나 약사에게 확인하세요.", "scanNameLabel": "상품 이름으로 찾기", "scanDupeAfter": "같은 종류 · 성분 비슷" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V33[code] || UI_V33.en);

// v34: 모바일 홈 — 상단 3탭 [홈 · 뷰티 · 약국] + 시즌·쇼핑 가이드 배너(정보형, 할인·순위 아님)
const UI_V34 = {
  "en": { "hmLabel": "Home sections", "hm_home": "Home", "hm_beauty": "Beauty", "hm_pharm": "Pharmacy", "seasonTag": "Seasonal guide",
    "season_winter_t": "Korean winter is cold and dry", "season_winter_d": "Heated rooms and cold wind dry the skin quickly. Many travelers look for moisturizing creams and lip balms.", "season_winter_go": "See moisturizing picks",
    "season_spring_t": "Spring brings fine dust and pollen", "season_spring_d": "Yellow dust and big temperature swings are common. Gentle cleansing and calming care are popular.", "season_spring_go": "See soothing picks",
    "season_summer_t": "Summer is hot, humid and sunny", "season_summer_d": "Strong UV and the rainy season. Light sunscreens are the best-known K-beauty buy.", "season_summer_go": "See sun care",
    "season_autumn_t": "Autumn air turns dry", "season_autumn_d": "Cool mornings and warm afternoons. Hydrating toners and creams are common picks.", "season_autumn_go": "See moisturizing picks" },
  "ja": { "hmLabel": "ホームのメニュー", "hm_home": "ホーム", "hm_beauty": "コスメ", "hm_pharm": "薬局", "seasonTag": "季節のガイド",
    "season_winter_t": "韓国の冬は寒くて乾燥します", "season_winter_d": "暖房と冷たい風で肌がすぐ乾きます。保湿クリームやリップバームを探す旅行者が多いです。", "season_winter_go": "保湿アイテムを見る",
    "season_spring_t": "春は黄砂・花粉の季節", "season_spring_d": "黄砂や寒暖差が大きい時期です。やさしい洗顔と鎮静ケアが人気です。", "season_spring_go": "鎮静アイテムを見る",
    "season_summer_t": "夏は暑くて湿度が高く、日差しが強い", "season_summer_d": "紫外線が強く梅雨もあります。軽い日焼け止めは定番のKビューティーです。", "season_summer_go": "日焼け止めを見る",
    "season_autumn_t": "秋は空気が乾燥します", "season_autumn_d": "朝は涼しく昼は暖かい時期です。保湿化粧水やクリームがよく選ばれます。", "season_autumn_go": "保湿アイテムを見る" },
  "zh-CN": { "hmLabel": "首页菜单", "hm_home": "首页", "hm_beauty": "美妆", "hm_pharm": "药店", "seasonTag": "季节指南",
    "season_winter_t": "韩国冬天寒冷干燥", "season_winter_d": "暖气和冷风会让皮肤很快变干。很多游客会找保湿面霜和润唇膏。", "season_winter_go": "查看保湿单品",
    "season_spring_t": "春天有沙尘和花粉", "season_spring_d": "常有黄沙，早晚温差大。温和洁面和舒缓护理很受欢迎。", "season_spring_go": "查看舒缓单品",
    "season_summer_t": "夏天炎热潮湿、阳光强烈", "season_summer_d": "紫外线强，还有雨季。清爽防晒是最有名的韩国美妆单品。", "season_summer_go": "查看防晒",
    "season_autumn_t": "秋天空气变干", "season_autumn_d": "早晚凉、白天暖。保湿爽肤水和面霜是常见选择。", "season_autumn_go": "查看保湿单品" },
  "zh-TW": { "hmLabel": "首頁選單", "hm_home": "首頁", "hm_beauty": "美妝", "hm_pharm": "藥局", "seasonTag": "季節指南",
    "season_winter_t": "韓國冬天寒冷乾燥", "season_winter_d": "暖氣和冷風會讓皮膚很快變乾。很多旅客會找保濕乳霜和護唇膏。", "season_winter_go": "查看保濕單品",
    "season_spring_t": "春天有沙塵和花粉", "season_spring_d": "常有黃沙，早晚溫差大。溫和洗臉和舒緩保養很受歡迎。", "season_spring_go": "查看舒緩單品",
    "season_summer_t": "夏天炎熱潮濕、陽光強烈", "season_summer_d": "紫外線強，還有梅雨季。清爽防曬是最有名的韓國美妝單品。", "season_summer_go": "查看防曬",
    "season_autumn_t": "秋天空氣變乾", "season_autumn_d": "早晚涼、白天暖。保濕化妝水和乳霜是常見選擇。", "season_autumn_go": "查看保濕單品" },
  "vi": { "hmLabel": "Mục trang chủ", "hm_home": "Trang chủ", "hm_beauty": "Mỹ phẩm", "hm_pharm": "Nhà thuốc", "seasonTag": "Hướng dẫn theo mùa",
    "season_winter_t": "Mùa đông Hàn Quốc lạnh và khô", "season_winter_d": "Máy sưởi và gió lạnh làm da khô nhanh. Nhiều du khách tìm kem dưỡng ẩm và son dưỡng.", "season_winter_go": "Xem đồ dưỡng ẩm",
    "season_spring_t": "Mùa xuân có bụi mịn và phấn hoa", "season_spring_d": "Hay có bụi vàng, nhiệt độ chênh lệch lớn. Rửa mặt dịu nhẹ và chăm sóc làm dịu được ưa chuộng.", "season_spring_go": "Xem đồ làm dịu",
    "season_summer_t": "Mùa hè nóng, ẩm và nắng gắt", "season_summer_d": "Tia UV mạnh và có mùa mưa. Kem chống nắng nhẹ là món K-beauty nổi tiếng nhất.", "season_summer_go": "Xem chống nắng",
    "season_autumn_t": "Mùa thu không khí khô dần", "season_autumn_d": "Sáng mát, chiều ấm. Toner và kem cấp ẩm là lựa chọn phổ biến.", "season_autumn_go": "Xem đồ dưỡng ẩm" },
  "th": { "hmLabel": "เมนูหน้าแรก", "hm_home": "หน้าแรก", "hm_beauty": "บิวตี้", "hm_pharm": "ร้านยา", "seasonTag": "คู่มือตามฤดูกาล",
    "season_winter_t": "ฤดูหนาวเกาหลีหนาวและแห้ง", "season_winter_d": "เครื่องทำความร้อนและลมหนาวทำให้ผิวแห้งเร็ว นักท่องเที่ยวหลายคนมองหาครีมบำรุงและลิปบาล์ม", "season_winter_go": "ดูไอเท็มให้ความชุ่มชื้น",
    "season_spring_t": "ฤดูใบไม้ผลิมีฝุ่นและละอองเกสร", "season_spring_d": "มีฝุ่นเหลืองและอุณหภูมิเปลี่ยนมาก การล้างหน้าอย่างอ่อนโยนและการดูแลผิวให้สงบเป็นที่นิยม", "season_spring_go": "ดูไอเท็มปลอบประโลมผิว",
    "season_summer_t": "ฤดูร้อนร้อนชื้นและแดดแรง", "season_summer_d": "รังสี UV แรงและมีฤดูฝน กันแดดเนื้อบางเบาเป็นไอเท็ม K-beauty ที่ขึ้นชื่อที่สุด", "season_summer_go": "ดูกันแดด",
    "season_autumn_t": "ฤดูใบไม้ร่วงอากาศเริ่มแห้ง", "season_autumn_d": "เช้าเย็นสบาย กลางวันอุ่น โทนเนอร์และครีมเพิ่มความชุ่มชื้นเป็นตัวเลือกยอดนิยม", "season_autumn_go": "ดูไอเท็มให้ความชุ่มชื้น" },
  "ko": { "hmLabel": "홈 메뉴", "hm_home": "홈", "hm_beauty": "뷰티", "hm_pharm": "약국", "seasonTag": "시즌 가이드",
    "season_winter_t": "한국 겨울은 춥고 건조해요", "season_winter_d": "난방과 찬 바람에 피부가 금방 건조해져요. 보습 크림과 립밤을 많이 찾는 시기예요.", "season_winter_go": "보습템 보기",
    "season_spring_t": "봄에는 황사·꽃가루가 많아요", "season_spring_d": "황사와 큰 일교차가 잦은 계절이에요. 순한 세안과 진정 케어가 인기예요.", "season_spring_go": "진정템 보기",
    "season_summer_t": "여름은 덥고 습하고 햇빛이 강해요", "season_summer_d": "자외선이 강하고 장마도 있어요. 가벼운 선크림이 대표 K뷰티템이에요.", "season_summer_go": "선케어 보기",
    "season_autumn_t": "가을엔 공기가 건조해져요", "season_autumn_d": "아침은 서늘하고 낮은 따뜻해요. 보습 토너와 크림을 많이 골라요.", "season_autumn_go": "보습템 보기" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V34[code] || UI_V34.en);

// v34 ②: 홈 퀵메뉴 5칸 라벨
const UI_V34Q = {
  "en": { "qm_scan": "Ingredients", "qm_price": "Best price", "qm_pharm": "Pharmacy", "qm_nearby": "Map", "qm_saved": "Saved", "qmLabel": "Quick menu" },
  "ja": { "qm_scan": "成分", "qm_price": "最安値", "qm_pharm": "薬局", "qm_nearby": "地図", "qm_saved": "お気に入り", "qmLabel": "クイックメニュー" },
  "zh-CN": { "qm_scan": "成分", "qm_price": "最低价", "qm_pharm": "药店", "qm_nearby": "地图", "qm_saved": "收藏", "qmLabel": "快捷菜单" },
  "zh-TW": { "qm_scan": "成分", "qm_price": "最低價", "qm_pharm": "藥局", "qm_nearby": "地圖", "qm_saved": "收藏", "qmLabel": "快捷選單" },
  "vi": { "qm_scan": "Thành phần", "qm_price": "Giá rẻ nhất", "qm_pharm": "Nhà thuốc", "qm_nearby": "Bản đồ", "qm_saved": "Đã lưu", "qmLabel": "Menu nhanh" },
  "th": { "qm_scan": "ส่วนผสม", "qm_price": "ราคาถูกสุด", "qm_pharm": "ร้านยา", "qm_nearby": "แผนที่", "qm_saved": "บันทึก", "qmLabel": "เมนูลัด" },
  "ko": { "qm_scan": "성분", "qm_price": "최저가", "qm_pharm": "약국", "qm_nearby": "지도", "qm_saved": "찜", "qmLabel": "바로가기" }
};
for (const code of Object.keys(UI)) Object.assign(UI[code], UI_V34Q[code] || UI_V34Q.en);

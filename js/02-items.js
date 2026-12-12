// KBeauty Radar — 약국 TOP 10 데이터(ITEMS). id는 supabase/schema.sql의 reports_product_id_check와 같아야 한다
// 일반 <script>로 index.html 순서대로 로드된다(전역 공유). 순서를 바꾸지 말 것.

const ITEMS = [
  {
    id: "rejuvenex",
    cat: "skin",
    hot: true,
    price: "₩45,000~55,000",
    // 출처: 리쥬비넥스 크림 제품 표시사항(화장품 표기). 판정 재확인·제휴처 확정 전까지 링크 없음
    legalType: "cosmetic",
    affiliateUrl: null,
    krName: "리쥬비넥스 크림 (PDRN)",
    krSpeech: "안녕하세요, 요즘 인기 많은 피부 재생 크림 '리쥬비넥스 크림(PDRN)' 있나요?",
    ing: ["PDRN 0.08%", "Skin Repair", "No Steroid"],
    title: { en: "Rejuvenex PDRN Cream", ja: "リジュビネックス クリーム", "zh-CN": "丽珠兰同源 PDRN 修复霜", "zh-TW": "麗珠蘭同源 PDRN 修護霜", vi: "Kem phục hồi PDRN Rejuvenex", th: "ครีมฟื้นฟูผิว PDRN Rejuvenex", ko: "리쥬비넥스 PDRN 크림" },
    desc: { en: "Viral Korean pharmacy salmon-DNA (PDRN) cream for barrier repair & post-laser care.", ja: "韓国薬局で大人気のPDRN再生クリーム。施術後や肌バリアケアに。", "zh-CN": "韩国药店爆款三文鱼PDRN修复霜，适合术后及屏障修护。", "zh-TW": "韓國藥局爆款鮭魚PDRN修護霜，適合醫美術後修護。", vi: "Kem PDRN phục hồi hàng rào da cực hot tại nhà thuốc Hàn.", th: "ครีม PDRN ฟื้นฟูผิวตัวดังในร้านขายยาเกาหลี", ko: "피부 재생·장벽 회복으로 유명한 약국 전용 PDRN 크림." },
    note: { en: "Often sold out in Myeongdong. Apply a thin layer at night; pharmacy-only OTC item.", ja: "明洞では品切れが多め。夜に薄く塗布します。", "zh-CN": "明洞经常断货，建议夜间薄涂。", "zh-TW": "明洞經常缺貨，建議夜間薄擦。", vi: "Thường cháy hàng ở Myeongdong. Bôi mỏng buổi tối.", th: "มักหมดไวในย่านเมียงดง ทาบางๆ ตอนกลางคืน", ko: "명동 등 관광지 품절 잦음. 밤에 얇게 도포." }
  },
  {
    id: "noscarna",
    cat: "acne",
    hot: true,
    price: "₩12,000~15,000",
    // 출처: 동국제약 노스카나겔 — 의약품안전나라 일반의약품(헤파린나트륨·알란토인·덱스판테놀)
    legalType: "drug",
    affiliateUrl: null,
    krName: "노스카나겔 (흉터 연고)",
    krSpeech: "여드름 흉터나 색소침착에 바르는 '노스카나겔' 하나 주세요.",
    ing: ["Heparin", "Allantoin", "Dexpanthenol"],
    title: { en: "Noscarna Scar Gel", ja: "ノスカーナゲル (傷跡・ニキビ跡)", "zh-CN": "Noscarna 祛疤淡印凝胶", "zh-TW": "Noscarna 淡疤凝膠", vi: "Gel trị sẹo Noscarna", th: "เจลลดรอยแผลเป็น Noscarna", ko: "노스카나겔" },
    desc: { en: "#1 Korean pharmacy gel for dark acne marks, red scars, and keloid softening.", ja: "ニキビ跡・色素沈着・傷跡ケアの定番薬局ジェル。", "zh-CN": "韩国药店销量第一的痘印淡疤凝胶。", "zh-TW": "韓國藥局銷量第一的痘疤淡印凝膠。", vi: "Gel trị thâm mụn và sẹo số 1 tại nhà thuốc Hàn.", th: "เจลลดรอยดำสิวและแผลเป็นอันดับ 1 ในเกาหลี", ko: "여드름 흉터·색소침착 완화 대표 연고." },
    note: { en: "Use only AFTER the wound has closed (not on open bleeding pimples).", ja: "傷口が閉じてから使用してください（開いた傷にはNG）。", "zh-CN": "仅限伤口愈合后使用，勿涂在破口痘痘上。", "zh-TW": "僅限傷口癒合後使用，勿塗於開放傷口。", vi: "Chỉ dùng khi vết thương đã khép miệng.", th: "ใช้เฉพาะหลังแผลปิดสนิทแล้วเท่านั้น", ko: "상처가 아문 뒤 흉터 부위에만 사용." }
  },
  {
    id: "acnon",
    cat: "acne",
    hot: true,
    price: "₩10,000~13,000",
    // 출처: 애크논크림 — 의약품안전나라 일반의약품(이부프로펜피코놀)
    legalType: "drug",
    affiliateUrl: null,
    krName: "애크논 크림 (화농성 여드름)",
    krSpeech: "붉고 아픈 화농성 여드름에 바르는 '애크논 크림' 있나요?",
    ing: ["Ibuprofen Piconol", "Isopropylmethylphenol"],
    title: { en: "Acnon Acne Cream", ja: "アクノン クリーム (赤ニキビ)", "zh-CN": "Acnon 祛痘消炎膏", "zh-TW": "Acnon 抗痘消炎乳膏", vi: "Kem trị mụn viêm Acnon", th: "ครีมแต้มสิวอักเสบ Acnon", ko: "애크논 크림" },
    desc: { en: "Fast-acting anti-inflammatory spot cream for red, painful, pus-filled pimples.", ja: "赤く腫れた炎症ニキビに効く定番スポットクリーム。", "zh-CN": "针对红肿发炎痘痘的消炎点涂膏。", "zh-TW": "針對紅腫發炎痘痘的消炎點塗乳膏。", vi: "Kem chấm mụn sưng đỏ giảm viêm nhanh.", th: "ครีมแต้มสิวอักเสบหัวหนอง ลดบวมแดง", ko: "붉고 아픈 화농성 여드름 진정 연고." },
    note: { en: "Spot-apply 2–3 times daily after cleansing. Non-antibiotic & non-steroid.", ja: "洗顔後、1日2〜3回患部に点塗り。非ステロイド。", "zh-CN": "洁面后每日点涂2~3次，不含激素。", "zh-TW": "洗臉後每日點塗2~3次，不含類固醇。", vi: "Chấm lên nốt mụn 2-3 lần/ngày. Không corticoid.", th: "แต้มเฉพาะจุดวันละ 2-3 ครั้ง ไม่มีสเตียรอยด์", ko: "세안 후 환부에 소량 도포. 비스테로이드." }
  },
  {
    id: "melatoning",
    cat: "skin",
    hot: false,
    price: "₩18,000~22,000",
    // 출처: 멜라토닝크림 — 의약품안전나라 일반의약품(히드로퀴논 2%)
    legalType: "drug",
    affiliateUrl: null,
    krName: "멜라토닝 크림 (기미·미백)",
    krSpeech: "기미나 잡티, 색소침착에 바르는 '멜라토닝 크림' 찾고 있어요.",
    ing: ["Hydroquinone 2%", "Sunscreen Required"],
    title: { en: "Melatoning Dark Spot Cream", ja: "メラトニング クリーム (シミ・肝斑)", "zh-CN": "Melatoning 淡斑美白霜", "zh-TW": "Melatoning 淡斑乳霜", vi: "Kem trị nám Melatoning", th: "ครีมลดฝ้ากระ Melatoning", ko: "멜라토닝 크림" },
    desc: { en: "Gentle 2% hydroquinone cream for melasma, freckles, and stubborn dark spots.", ja: "ハイドロキノン2%配合のシミ・そばかす用クリーム。", "zh-CN": "含2%氢醌的温和淡斑霜，改善晒斑与黄褐斑。", "zh-TW": "含2%對苯二酚的溫和淡斑霜，改善晒斑。", vi: "Kem chứa Hydroquinone 2% làm mờ nám và tàn nhang.", th: "ครีมลดฝ้ากระและจุดด่างดำ (Hydroquinone 2%)", ko: "기미·주근깨 색소침착 개선(히드로퀴논 2%)." },
    note: { en: "Apply ONLY at night on spots. Must wear SPF 50+ during the day!", ja: "夜のみ患部に使用。日中は必ず日焼け止めを塗ってください。", "zh-CN": "仅限夜间局部点涂，白天必须严格防晒！", "zh-TW": "僅限夜間局部點塗，白天務必防曬！", vi: "Chỉ bôi ban đêm. Ban ngày bắt buộc dùng kem chống nắng!", th: "ทาเฉพาะกลางคืนเท่านั้น กลางวันต้องทากันแดด!", ko: "밤에만 국소 도포, 낮에는 자외선 차단제 필수." }
  },
  {
    id: "easyderm",
    cat: "acne",
    hot: false,
    price: "₩7,000~10,000",
    // 출처: 이지덤 씬/뷰티 제품 표시사항 — 하이드로콜로이드 드레싱(의료기기). 판정 재확인·제휴처 확정 전까지 링크 없음
    legalType: "device",
    affiliateUrl: null,
    krName: "이지덤 씬 / 뷰티 (여드름 패치)",
    krSpeech: "얇고 티 안 나는 하이드로콜로이드 패치 '이지덤 씬'이나 '이지덤 뷰티' 있나요?",
    ing: ["Hydrocolloid 100%", "UV Protection"],
    title: { en: "Easyderm Thin Pimple Patch", ja: "イージーダム 薄型ニキビパッチ", "zh-CN": "Easyderm 超薄痘痘贴", "zh-TW": "Easyderm 超薄痘痘貼", vi: "Miếng dán mụn Easyderm", th: "แผ่นแปะสิว Easyderm", ko: "이지덤 씬 / 뷰티" },
    desc: { en: "Ultra-thin Korean pharmacy hydrocolloid patch that absorbs exudate & blends under makeup.", ja: "メイクの上からも目立たない極薄ハイドロコロイドパッチ。", "zh-CN": "超薄隐形水胶体痘痘贴，吸收渗液且可带妆。", "zh-TW": "超薄隱形水膠體痘痘貼，可上妝不卡粉。", vi: "Miếng dán mụn siêu mỏng hút dịch và che khuyết điểm.", th: "แผ่นแปะสิวบางเฉียบ ดูดซับของเหลว แต่งหน้าทับได้", ko: "티 안 나는 초박형 하이드로콜로이드 패치." },
    note: { en: "Great value in 42~84 patch packs at Korean pharmacies.", ja: "大容量パックがお得です。", "zh-CN": "药店买大包装性价比很高。", "zh-TW": "藥局買大包裝CP值很高。", vi: "Mua gói lớn tại nhà thuốc rất tiết kiệm.", th: "ซื้อแบบแพ็คใหญ่ในร้านขายยาคุ้มมาก", ko: "대용량 팩으로 사면 가성비가 좋아요." }
  },
  {
    id: "cold",
    cat: "care",
    hot: false,
    price: "₩3,500~6,000",
    // 출처: 종합감기약(아세트아미노펜 등) — 의약품안전나라 일반의약품
    legalType: "drug",
    affiliateUrl: null,
    krName: "종합감기약 / 목감기약",
    krSpeech: "감기 기운이 있어서요. 열, 콧물, 목 아픈 데 먹는 종합감기약 추천해 주세요.",
    ing: ["Acetaminophen", "Antihistamine"],
    title: { en: "Cold, Fever & Sore Throat", ja: "総合風邪薬・のどの痛み", "zh-CN": "综合感冒药 / 咽喉痛", "zh-TW": "綜合感冒藥 / 喉嚨痛", vi: "Thuốc cảm cúm & Đau họng", th: "ยาแก้หวัด ไข้ และเจ็บคอ", ko: "종합감기약 · 목감기" },
    desc: { en: "Ask for fast-acting liquid softgel cold medicine (e.g. Modecol / Pancold).", ja: "韓国の即効性ソフトカプセル風邪薬（モドコルなど）。", "zh-CN": "快速起效的韩国液体软胶囊感冒药。", "zh-TW": "快速見效的韓國液體軟膠囊感冒藥。", vi: "Thuốc cảm dạng viên nang mềm tác dụng nhanh.", th: "ยาแก้หวัดแบบซอฟต์เจลออกฤทธิ์ไว", ko: "열·콧물·목통증 완화 종합감기약." },
    note: { en: "Tell the pharmacist if you need a non-drowsy daytime formula.", ja: "眠くならないタイプが必要なら伝えてください。", "zh-CN": "如需不嗜睡的日用款可告知药师。", "zh-TW": "若需不嗜睡款可告知藥師。", vi: "Nhắn dược sĩ nếu cần loại không gây buồn ngủ.", th: "แจ้งเภสัชกรหากต้องการสูตรไม่ง่วง", ko: "졸리지 않는 약을 원하면 미리 말씀하세요." }
  },
  {
    id: "eyedrop",
    cat: "care",
    hot: false,
    price: "₩3,000~15,000",
    // 출처: 점안액(인공눈물·프렌즈아이드롭 등) — 의약품안전나라 일반의약품(점안제). 이슈 #1 확정: 의약품 → 링크 금지
    legalType: "drug",
    affiliateUrl: null,
    krName: "인공눈물 (프렌즈아이드롭 등)",
    krSpeech: "눈이 뻑뻑하고 따가워서요. 인공눈물 하나 추천해 주세요.",
    ing: ["Sodium Hyaluronate", "Preservative-free option"],
    title: { en: "Artificial Tears / Eye Drops", ja: "人工涙液・目薬（フレンズアイドロップなど）", "zh-CN": "人工泪液 / 眼药水", "zh-TW": "人工淚液 / 眼藥水", vi: "Nước mắt nhân tạo / Thuốc nhỏ mắt", th: "น้ำตาเทียม / ยาหยอดตา", ko: "인공눈물 (프렌즈아이드롭 등)" },
    desc: { en: "For dry, tired or stinging eyes from flights, contact lenses or fine dust.", ja: "飛行機・コンタクト・PM2.5などによる目の乾き・疲れ・しみる感じに。", "zh-CN": "适用于因乘机、隐形眼镜或雾霾引起的眼睛干涩、疲劳、刺痛。", "zh-TW": "適用於搭機、隱形眼鏡或懸浮微粒造成的眼睛乾澀、疲勞、刺痛。", vi: "Dành cho mắt khô, mỏi hoặc cay do đi máy bay, đeo kính áp tròng hay bụi mịn.", th: "สำหรับอาการตาแห้ง ตาล้า หรือแสบตา จากการนั่งเครื่องบิน ใส่คอนแทคเลนส์ หรือฝุ่น PM2.5", ko: "비행기·렌즈·미세먼지로 뻑뻑하고 피로한 눈에 많이 찾는 인공눈물." },
    note: { en: "If you wear contact lenses, ask the pharmacist which drops can be used with them. Single-use vials are preservative-free.", ja: "コンタクト使用中なら、装着したまま使えるか薬剤師に確認しましょう。使い切りタイプは防腐剤なしです。", "zh-CN": "戴隐形眼镜的话，请向药师确认能否戴着使用。一次性小支装不含防腐剂。", "zh-TW": "配戴隱形眼鏡者，請向藥師確認能否配戴時使用。單支拋棄式不含防腐劑。", vi: "Nếu đeo kính áp tròng, hãy hỏi dược sĩ loại nào dùng được khi đang đeo kính. Loại ống dùng một lần không chứa chất bảo quản.", th: "หากใส่คอนแทคเลนส์ ให้ถามเภสัชกรว่าใช้ขณะใส่เลนส์ได้หรือไม่ แบบหลอดใช้ครั้งเดียวไม่มีสารกันเสีย", ko: "렌즈 착용 중이라면 렌즈 낀 채 써도 되는지 약사에게 확인하세요. 일회용 제품은 보존제가 없어요." }
  },
  {
    id: "coolpatch",
    cat: "care",
    hot: false,
    price: "₩3,000~10,000",
    // 출처: 동전파스·쿨파스(살리실산메틸·l-멘톨 등 첩부제) — 의약품안전나라상 다수 제품이 일반의약품(일부 의약외품).
    // 이슈 #1 "확인 후 결정" → 제품별 확인 전까지 보수적으로 drug, 링크 없음
    legalType: "drug",
    affiliateUrl: null,
    krName: "동전파스 · 쿨파스",
    krSpeech: "어깨랑 허리가 결려서요. 붙이는 쿨파스나 동전파스 있나요?",
    ing: ["Methyl Salicylate", "Menthol"],
    title: { en: "Coin Patches & Cooling Pain Patches", ja: "コインパッチ・冷感湿布", "zh-CN": "硬币贴 / 清凉镇痛贴", "zh-TW": "硬幣貼 / 涼感痠痛貼布", vi: "Cao dán đồng xu & Cao dán lạnh", th: "พลาสเตอร์บรรเทาปวดแบบเหรียญ / แบบเย็น", ko: "동전파스 · 쿨파스" },
    desc: { en: "Small coin-size and cooling patches for stiff shoulders, back and legs after long walks.", ja: "歩き疲れた肩・腰・脚のこりに貼る、小さなコイン型や冷感タイプの湿布。", "zh-CN": "逛街走累后，针对肩颈、腰、腿酸痛的硬币型或清凉型贴布。", "zh-TW": "逛街走累後，針對肩頸、腰、腿痠痛的硬幣型或涼感型貼布。", vi: "Miếng dán nhỏ cỡ đồng xu và cao dán lạnh cho vai, lưng, chân mỏi sau khi đi bộ nhiều.", th: "แผ่นแปะขนาดเหรียญและแบบเย็น สำหรับไหล่ หลัง และขาที่ปวดเมื่อยหลังเดินเที่ยว", ko: "많이 걸어 뭉친 어깨·허리·다리에 붙이는 작은 동전파스와 쿨파스." },
    note: { en: "Not for broken skin or the face. Tell the pharmacist about aspirin allergies or pregnancy.", ja: "傷のある皮膚や顔には使えません。アスピリンのアレルギーや妊娠中の場合は薬剤師に伝えてください。", "zh-CN": "不可用于破损皮肤或面部。如对阿司匹林过敏或正在怀孕，请告知药师。", "zh-TW": "不可用於破損皮膚或臉部。如對阿斯匹靈過敏或正在懷孕，請告知藥師。", vi: "Không dùng cho da trầy xước hoặc vùng mặt. Hãy báo dược sĩ nếu bạn dị ứng aspirin hoặc đang mang thai.", th: "ไม่ใช้กับผิวที่มีแผลหรือบริเวณใบหน้า แจ้งเภสัชกรหากแพ้แอสไพรินหรือกำลังตั้งครรภ์", ko: "상처 난 피부나 얼굴에는 쓰지 않아요. 아스피린 알레르기가 있거나 임신 중이면 약사에게 말씀하세요." }
  },
  {
    id: "madecassol",
    cat: "skin",
    hot: false,
    price: "₩5,000~20,000",
    // 출처: 마데카솔 연고(센텔라아시아티카정량추출물, 케어 제품은 네오마이신황산염 추가) — 의약품안전나라 일반의약품.
    // 세라마이드 크림은 화장품이지만 한 카드로 묶으므로 이슈 #1 확정대로 drug, 링크 없음
    legalType: "drug",
    affiliateUrl: null,
    krName: "마데카솔 / 세라마이드 크림",
    krSpeech: "상처가 났는데 흉터 안 남게 바르는 마데카솔 같은 연고 있을까요?",
    ing: ["Centella Asiatica", "Neomycin (some types)", "Ceramide (cream)"],
    title: { en: "Madecassol Ointment / Ceramide Cream", ja: "マデカソール軟膏 / セラミドクリーム", "zh-CN": "Madecassol 积雪草药膏 / 神经酰胺霜", "zh-TW": "Madecassol 積雪草藥膏 / 神經醯胺霜", vi: "Thuốc mỡ Madecassol / Kem Ceramide", th: "ขี้ผึ้ง Madecassol / ครีมเซราไมด์", ko: "마데카솔 / 세라마이드 크림" },
    desc: { en: "Korea's household centella ointment for small cuts and scrapes, plus the barrier-care ceramide creams shelved next to it.", ja: "小さな切り傷・すり傷向けの韓国定番ツボクサ軟膏と、隣に並ぶバリアケア用セラミドクリーム。", "zh-CN": "韩国家庭常备的积雪草药膏，用于小割伤、擦伤；旁边常摆着修护屏障的神经酰胺霜。", "zh-TW": "韓國家庭常備的積雪草藥膏，用於小割傷、擦傷；旁邊常擺著修護屏障的神經醯胺霜。", vi: "Thuốc mỡ rau má quen thuộc ở Hàn cho vết cắt, trầy xước nhỏ, cùng các loại kem ceramide phục hồi hàng rào da bày cạnh.", th: "ขี้ผึ้งใบบัวบกประจำบ้านของเกาหลีสำหรับแผลบาดหรือถลอกเล็กๆ และครีมเซราไมด์ฟื้นฟูเกราะผิวที่วางขายคู่กัน", ko: "작은 상처·찰과상에 쓰는 국민 센텔라 연고와, 옆에 놓인 장벽 보습용 세라마이드 크림." },
    note: { en: "The ointment is a medicine (some types contain the antibiotic neomycin); ceramide creams are cosmetics. Ask the pharmacist which one fits.", ja: "軟膏は医薬品（抗生物質ネオマイシン配合タイプあり）、セラミドクリームは化粧品です。どちらが合うか薬剤師に確認を。", "zh-CN": "药膏属于药品（部分含抗生素新霉素），神经酰胺霜属于化妆品。适合哪种请咨询药师。", "zh-TW": "藥膏屬於藥品（部分含抗生素新黴素），神經醯胺霜屬於化妝品。適合哪種請諮詢藥師。", vi: "Thuốc mỡ là thuốc (một số loại có kháng sinh neomycin); kem ceramide là mỹ phẩm. Hãy hỏi dược sĩ loại nào phù hợp.", th: "ขี้ผึ้งเป็นยา (บางชนิดมียาปฏิชีวนะนีโอมัยซิน) ส่วนครีมเซราไมด์เป็นเครื่องสำอาง สอบถามเภสัชกรว่าแบบไหนเหมาะ", ko: "연고는 의약품(일부 제품은 항생제 네오마이신 함유), 세라마이드 크림은 화장품이에요. 어떤 게 맞는지 약사에게 확인하세요." }
  },
  {
    id: "oypatch",
    cat: "acne",
    hot: false,
    price: "₩5,000~15,000",
    // 출처: 시판 여드름 패치 제품 표시사항 — 하이드로콜로이드 드레싱(의료기기) 또는 화장품으로 제품마다 다름.
    // 이슈 #1 "확인 후 결정" → 개별 제품 확인 전까지 링크 없음
    legalType: "device",
    affiliateUrl: null,
    krName: "올리브영 여드름 패치",
    krSpeech: "올리브영에서 파는 여드름 패치 같은 거 약국에도 있나요?",
    ing: ["Hydrocolloid", "Micro-dot (some)"],
    title: { en: "Olive Young–style Acne Patches", ja: "オリーブヤング系ニキビパッチ", "zh-CN": "Olive Young 同款痘痘贴", "zh-TW": "Olive Young 同款痘痘貼", vi: "Miếng dán mụn kiểu Olive Young", th: "แผ่นแปะสิวแบบ Olive Young", ko: "올리브영 여드름 패치" },
    desc: { en: "Trendy printed and micro-dot acne patches from Olive Young — ask if the pharmacy carries similar ones.", ja: "オリーブヤングで人気の柄付き・マイクロドットのニキビパッチ。薬局に似たものがあるか聞いてみましょう。", "zh-CN": "Olive Young 热卖的印花款、微针点款痘痘贴，可以问问药店有没有类似的。", "zh-TW": "Olive Young 熱賣的印花款、微針點款痘痘貼，可以問問藥局有沒有類似的。", vi: "Miếng dán mụn in hình và dạng vi điểm đang hot ở Olive Young — hỏi xem nhà thuốc có loại tương tự không.", th: "แผ่นแปะสิวลายน่ารักและแบบไมโครดอทที่ฮิตใน Olive Young ลองถามว่าร้านขายยามีแบบคล้ายกันไหม", ko: "올리브영에서 인기인 캐릭터·마이크로 돌기 여드름 패치. 약국에도 비슷한 제품이 있는지 물어보세요." },
    note: { en: "Types vary by product. For very red or pus-filled pimples, ask the pharmacist which patch fits.", ja: "製品によって種類が異なります。赤く腫れた・膿んだニキビには、どのパッチが合うか薬剤師に確認を。", "zh-CN": "不同产品类型各异。红肿或化脓的痘痘适合哪种贴，请咨询药师。", "zh-TW": "不同產品類型各異。紅腫或化膿的痘痘適合哪種貼，請諮詢藥師。", vi: "Mỗi sản phẩm một loại khác nhau. Với mụn sưng đỏ hoặc có mủ, hãy hỏi dược sĩ loại miếng dán phù hợp.", th: "แต่ละผลิตภัณฑ์ต่างกัน หากสิวอักเสบแดงหรือเป็นหนอง ให้ถามเภสัชกรว่าแผ่นแบบไหนเหมาะ", ko: "제품마다 종류가 달라요. 붉게 곪은 여드름이라면 어떤 패치가 맞는지 약사에게 물어보세요." }
  }
];
// ITEMS 배열 순서 = TOP 10 노출 순서("한국 약국에서 많이 찾는 순서", 실시간 판매 순위 아님).
// legalType: "drug"(일반의약품) | "quasi-drug"(의약외품) | "cosmetic"(화장품) | "device"(의료기기 — 이슈 표에 없던 값, 링크 허용 유형이지만 확인 전 null)
// 약사법상 의약품 통신판매·알선 금지 → drug는 affiliateUrl을 두더라도 affiliateOf()가 무시한다.

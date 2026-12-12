// v24: 주요 품목 실구매자 반응 요약 보강 (상위 8종) — 7개 국어
import fs from "node:fs";

const P = "data/weekly-hot.json";
const d = JSON.parse(fs.readFileSync(P, "utf8"));

const NEW = {
  "cos_torriden-divein-serum": {
    pros: {
      ko: "묽은 물 제형이라 세안 직후 2~3번 겹쳐도 끈적임 없이 스며들어요. 메이크업 전에 써도 밀리지 않고, 다음 날 아침 볼이 말랑해진 느낌이에요.",
      en: "So watery you can layer it two or three times right after cleansing without stickiness. It sits well under makeup, and cheeks feel softer the next morning.",
      ja: "水のようにさらっとしたテクスチャーで、洗顔後すぐ2〜3回重ねてもベタつきません。メイク前でもよれず、翌朝の頬がやわらかく感じます。",
      "zh-CN": "水感稀薄质地，洁面后叠加两三层也不黏腻。妆前用不搓泥，第二天早上脸颊摸起来更柔软。",
      "zh-TW": "水感稀薄質地，洗臉後疊擦兩三層也不黏膩。妝前用不搓泥，隔天早上臉頰摸起來更柔軟。",
      vi: "Kết cấu nước loãng, thoa 2–3 lớp ngay sau rửa mặt vẫn thấm nhanh, không dính. Dùng dưới lớp trang điểm không bị vón, sáng hôm sau má thấy mềm hơn.",
      th: "เนื้อน้ำบางเบา ทาซ้ำ 2–3 รอบหลังล้างหน้าก็ไม่เหนียว ใช้ก่อนแต่งหน้าไม่ทำให้เมคอัพเยิ้ม เช้าวันถัดมาผิวแก้มรู้สึกนุ่มขึ้น"
    },
    cons: {
      ko: "수분 세럼이라 겨울철 건성은 크림을 꼭 덧발라야 하고, 스포이드 끝에 남은 액이 흘러 손으로 받아야 할 때가 있어요.",
      en: "It is a moisture serum, so dry skin needs a cream on top in winter, and the dropper tip tends to drip — be ready to catch it.",
      ja: "水分重視のセラムなので、冬の乾燥肌はクリームで蓋が必要です。スポイトの先から液が垂れやすく、手で受けることがあります。",
      "zh-CN": "属于补水精华，冬天干性肌肤一定要再涂面霜；滴管尖端容易滴液，需要用手接一下。",
      "zh-TW": "屬於補水精華，冬天乾性肌一定要再上乳霜；滴管尖端容易滴液，需要用手接一下。",
      vi: "Đây là serum cấp ẩm nên da khô mùa đông vẫn cần kem dưỡng; đầu ống nhỏ giọt hay bị chảy, cần hứng bằng tay.",
      th: "เป็นเซรั่มเน้นความชุ่มชื้น ผิวแห้งหน้าหนาวต้องทาครีมทับ และหัวหยดมักมีของเหลวไหล ต้องเอามือรอง"
    }
  },
  "cos_anua-heartleaf-77-toner": {
    pros: {
      ko: "250ml 대용량이라 화장솜에 듬뿍 적셔 닦토로 쓰거나 손으로 여러 번 레이어링하기 좋아요. 시원한 물 텍스처라 세안 후 열감과 붉은 기를 빠르게 가라앉히는 느낌이에요.",
      en: "A 250ml bottle you can soak a cotton pad with for a wipe-down or layer by hand several times. The cool watery texture quickly calms heat and redness after cleansing.",
      ja: "250mlの大容量で、コットンにたっぷり含ませて拭き取りにも、手で何度も重ねるのも便利です。ひんやりした水状で、洗顔後のほてりや赤みを素早く落ち着かせます。",
      "zh-CN": "250ml大容量，可以浸湿化妆棉擦拭，也可以用手反复叠加。清凉水状质地，洁面后能快速压下发热和泛红。",
      "zh-TW": "250ml大容量，可以浸濕化妝棉擦拭，也可以用手反覆疊擦。清涼水狀質地，洗臉後能快速舒緩發熱與泛紅。",
      vi: "Chai 250ml, đủ để thấm đẫm bông tẩy trang lau mặt hoặc vỗ nhiều lớp bằng tay. Kết cấu nước mát giúp hạ nóng và dịu mẩn đỏ nhanh sau khi rửa mặt.",
      th: "ขวดใหญ่ 250ml ใช้สำลีชุบเช็ดหน้า หรือตบด้วยมือหลายรอบก็ได้ เนื้อน้ำเย็นสบายช่วยลดความร้อนและรอยแดงหลังล้างหน้าได้เร็ว"
    },
    cons: {
      ko: "어성초 특유의 흙 같은 향이 호불호가 갈리고, 수분 위주라 겨울엔 뒤에 크림이 필요해요. 트러블이 올라온 부위엔 살짝 따갑다는 반응도 있어요.",
      en: "The earthy heartleaf scent divides people, and being water-focused it needs a cream after it in winter. Some feel a slight sting on active breakouts.",
      ja: "ドクダミ特有の土のような香りは好みが分かれ、水分中心なので冬は後にクリームが必要です。できものの上では少ししみるという声もあります。",
      "zh-CN": "鱼腥草特有的土味评价两极，偏补水，冬天后面要跟面霜。长痘的部位有人觉得轻微刺痛。",
      "zh-TW": "魚腥草特有的土味評價兩極，偏補水，冬天後面要跟乳霜。長痘的部位有人覺得輕微刺痛。",
      vi: "Mùi đất đặc trưng của rau diếp cá gây chia rẽ, thiên về cấp nước nên mùa đông cần kem sau đó. Một số người thấy hơi rát ở vùng đang nổi mụn.",
      th: "กลิ่นดินเฉพาะตัวของฮาร์ทลีฟแล้วแต่คนชอบ และเน้นน้ำ จึงต้องตามด้วยครีมในหน้าหนาว บางคนรู้สึกแสบเล็กน้อยตรงที่กำลังเป็นสิว"
    }
  },
  "cos_mediheal-madecassoside-pad": {
    pros: {
      ko: "패드가 도톰해서 한 장으로 얼굴 전체를 닦을 수 있고, 각질이 일어난 볼을 부드럽게 정돈해 화장이 들뜨는 아침에 특히 유용해요.",
      en: "The pads are thick enough to wipe the whole face with one, gently smoothing flaky cheeks — especially handy on mornings when makeup would otherwise cake.",
      ja: "パッドが厚めで1枚で顔全体を拭け、角質が浮いた頬をやさしく整えるので、メイクがよれる朝に重宝します。",
      "zh-CN": "棉片较厚，一片就能擦全脸，温和整理起皮的颊部，妆容易浮粉的早晨特别好用。",
      "zh-TW": "棉片較厚，一片就能擦全臉，溫和整理起皮的臉頰，妝容易浮粉的早晨特別好用。",
      vi: "Pad khá dày, một miếng đủ lau cả mặt, nhẹ nhàng dọn lớp da bong tróc ở má — rất hữu ích vào buổi sáng khi lớp nền dễ bị mốc.",
      th: "แผ่นหนาพอที่หนึ่งแผ่นเช็ดได้ทั้งหน้า ช่วยจัดผิวลอกเป็นขุยที่แก้มอย่างนุ่มนวล เหมาะมากในเช้าที่เมคอัพชอบเป็นขุย"
    },
    cons: {
      ko: "에센스가 넉넉해 통을 열면 액이 흘러내릴 수 있고, 피부가 예민한 날엔 문지르지 말고 두드려 흡수시키는 편이 좋아요.",
      en: "The tub holds plenty of essence, so it can drip when opened; on sensitive days pat it in instead of rubbing.",
      ja: "エッセンスがたっぷりで、フタを開けると液が垂れることがあります。敏感な日はこすらず、押さえてなじませてください。",
      "zh-CN": "精华液很足，开盖时容易滴落；敏感的日子不要摩擦，轻拍吸收更好。",
      "zh-TW": "精華液很足，開蓋時容易滴落；敏感的日子不要摩擦，輕拍吸收更好。",
      vi: "Tinh chất khá nhiều nên dễ chảy khi mở nắp; hôm da nhạy cảm nên vỗ nhẹ thay vì chà.",
      th: "มีเอสเซนส์เยอะ เปิดฝาอาจมีของเหลวไหล วันผิวแพ้ง่ายไม่ควรถู ให้ตบให้ซึมแทน"
    }
  },
  "cos_dalba-first-spray-serum": {
    pros: {
      ko: "흔들어 뿌리면 오일층이 얇게 덮여 메이크업 전 광이 살아나요. 손을 대지 않고 뿌릴 수 있어 여행이나 낮 화장 수정할 때 특히 편해요.",
      en: "Shake and spray and a thin oil layer adds glow before makeup. Because you never touch your face, it is especially handy when travelling or touching up during the day.",
      ja: "振ってスプレーすると薄いオイル層がツヤを足します。顔に触れずに使えるので、旅行中や日中のメイク直しに便利です。",
      "zh-CN": "摇匀喷上，薄薄一层油分带出光泽，妆前很好用。不用手碰脸，旅行或白天补妆时特别方便。",
      "zh-TW": "搖勻噴上，薄薄一層油分帶出光澤，妝前很好用。不用手碰臉，旅行或白天補妝時特別方便。",
      vi: "Lắc rồi xịt, một lớp dầu mỏng tạo độ bóng trước khi trang điểm. Không cần chạm tay vào mặt nên rất tiện khi đi du lịch hay dặm lại lớp nền ban ngày.",
      th: "เขย่าแล้วฉีด ชั้นออยล์บาง ๆ ช่วยเพิ่มความโกลว์ก่อนแต่งหน้า ไม่ต้องใช้มือแตะหน้า จึงสะดวกเวลาเดินทางหรือเติมเมคอัพระหว่างวัน"
    },
    cons: {
      ko: "오일층 때문에 지성 피부는 낮에 번들거릴 수 있고, 뿌린 뒤 손바닥으로 눌러주지 않으면 옷깃에 묻을 수 있어요.",
      en: "The oil layer can look shiny on oily skin by midday, and if you do not press it in with your palms after spraying it may transfer to your collar.",
      ja: "オイル層のため脂性肌は日中テカりやすく、噴射後に手のひらで押さえないと襟に付くことがあります。",
      "zh-CN": "含油层，油性肌肤到了中午容易泛油；喷完不用手掌按压，可能会沾到衣领。",
      "zh-TW": "含油層，油性肌膚到了中午容易泛油；噴完不用手掌按壓，可能會沾到衣領。",
      vi: "Vì có lớp dầu, da dầu dễ bóng nhờn vào giữa ngày; nếu không áp lòng bàn tay sau khi xịt, sản phẩm có thể dính vào cổ áo.",
      th: "因为有ชั้นออยล์ ผิวมันอาจมันเงากลางวัน และถ้าไม่กดด้วยฝ่ามือหลังฉีด อาจติดปกเสื้อ"
    }
  },
  "cos_beautyofjoseon-rice-sunscreen": {
    pros: {
      ko: "쌀 추출물 베이스의 유기자차로 크림처럼 부드럽게 발리고, 백탁 없이 스며들어 선크림이 처음인 사람도 쓰기 쉬워요. 메이크업 전 프라이머처럼 밀착돼요.",
      en: "A rice-extract chemical sunscreen that spreads like cream and sinks in without a white cast — easy even for sunscreen beginners. It grips like a primer under makeup.",
      ja: "米エキスベースの有機フィルター日焼け止め。クリームのようにやわらかく伸び、白浮きせずなじむので日焼け止め初心者にも使いやすいです。メイク下地のように密着します。",
      "zh-CN": "以米提取物为基底的化学防晒，像面霜一样柔滑易推，不泛白、好吸收，第一次用防晒的人也好上手。妆前像隔离一样服帖。",
      "zh-TW": "以米萃取為基底的化學防曬，像乳霜一樣柔滑易推，不泛白、好吸收，第一次用防曬的人也好上手。妝前像隔離一樣服貼。",
      vi: "Kem chống nắng màng lọc hóa học gốc chiết xuất gạo, tán mềm như kem và thấm vào không để lại vệt trắng — dễ dùng cả với người mới. Bám tốt như lớp lót trang điểm.",
      th: "กันแดดฟิลเตอร์เคมีจากสารสกัดข้าว เกลี่ยง่ายเหมือนครีม ซึมโดยไม่ทิ้งคราบขาว ใช้ง่ายแม้กับคนที่เพิ่งเริ่มใช้กันแดด และติดผิวเหมือนไพรเมอร์ก่อนแต่งหน้า"
    },
    cons: {
      ko: "워터프루프가 아니라 땀과 물에 약해서 야외 활동 중에는 자주 덧발라야 하고, 촉촉한 마무리라 지성 피부는 한여름에 번들거릴 수 있어요.",
      en: "Not water-resistant, so it needs frequent reapplication outdoors; the moist finish can look shiny on oily skin in midsummer.",
      ja: "ウォータープルーフではないため汗や水に弱く、屋外ではこまめな塗り直しが必要です。しっとり仕上がるので、脂性肌は真夏にテカりやすいです。",
      "zh-CN": "不防水，出汗或碰水后要勤补涂；收尾偏滋润，油性肌肤盛夏容易泛油。",
      "zh-TW": "不防水，出汗或碰水後要勤補擦；收尾偏滋潤，油性肌膚盛夏容易泛油。",
      vi: "Không chống nước nên dễ trôi khi ra mồ hôi, phải thoa lại thường xuyên khi ở ngoài; lớp finish ẩm nên da dầu có thể bóng vào giữa hè.",
      th: "ไม่กันน้ำ จึงต้องทาซ้ำบ่อยเมื่ออยู่กลางแจ้ง และเนื้อชุ่มชื้นอาจทำให้ผิวมันเงาในหน้าร้อน"
    }
  },
  "cos_roundlab-birch-sunscreen": {
    pros: {
      ko: "자작나무 수액 베이스로 촉촉하게 밀착돼 건조한 날 메이크업 전에 쓰면 각질이 덜 들떠요. 백탁이 거의 없고 눈시림도 적은 편이에요.",
      en: "Birch-sap base makes it cling moistly, so flaky skin lifts less when worn under makeup on dry days. Almost no white cast and little eye sting.",
      ja: "白樺樹液ベースでしっとり密着し、乾燥した日にメイク前へ使うと角質が目立ちにくいです。白浮きがほとんどなく、目にしみにくい方です。",
      "zh-CN": "白桦树液基底，滋润贴合，干燥的日子妆前用能减少起皮。几乎不泛白，熏眼感也较轻。",
      "zh-TW": "白樺樹液基底，滋潤貼合，乾燥的日子妝前用能減少起皮。幾乎不泛白，燻眼感也較輕。",
      vi: "Gốc nhựa bạch dương giúp bám ẩm, nên khi dùng dưới lớp trang điểm vào ngày khô, da ít bị bong tróc hơn. Gần như không để lại vệt trắng và ít cay mắt.",
      th: "สูตรน้ำเลี้ยงเบิร์ช ให้ความชุ่มชื้นและติดผิวดี ใช้ก่อนแต่งหน้าในวันที่ผิวแห้งจะช่วยลดการเป็นขุย แทบไม่ทิ้งคราบขาวและไม่ค่อยแสบตา"
    },
    cons: {
      ko: "보습이 많아 덥고 습한 날엔 조금 끈적일 수 있고, 워터프루프가 아니라 야외 활동이 길면 자주 덧발라야 해요.",
      en: "Rich in moisture, it can feel tacky on hot humid days, and without water resistance you need to reapply often during long outdoor days.",
      ja: "保湿寄りなので蒸し暑い日は少しベタつくことがあり、ウォータープルーフではないため長時間の屋外活動ではこまめな塗り直しが必要です。",
      "zh-CN": "保湿偏多，闷热天气会略黏；不防水，长时间户外活动要经常补涂。",
      "zh-TW": "保濕偏多，悶熱天氣會略黏；不防水，長時間戶外活動要經常補擦。",
      vi: "Nhiều dưỡng nên hơi dính vào ngày nóng ẩm; không chống nước nên khi ở ngoài lâu phải thoa lại thường xuyên.",
      th: "ให้ความชุ่มชื้นสูงอาจรู้สึกเหนียวในวันร้อนชื้น และไม่กันน้ำ จึงต้องทาซ้ำบ่อยเมื่ออยู่นอกบ้านนาน ๆ"
    }
  },
  "cos_skin1004-centella-ampoule": {
    pros: {
      ko: "병풀추출물 100% 단일 성분이라 트러블이 올라온 날에도 부담 없이 겹칠 수 있어요. 묽은 제형이라 세럼과 크림 사이 어디에든 끼워 넣기 좋아요.",
      en: "100% centella extract, a single ingredient you can layer even on a breakout day without worry. Its watery texture slots in anywhere between serum and cream.",
      ja: "ツボクサエキス100%の単一成分で、トラブルが出た日でも気兼ねなく重ねられます。さらっとした液状で、セラムとクリームの間のどこにでも使えます。",
      "zh-CN": "100%积雪草提取物单一成分，长痘的日子也能安心叠加。质地稀薄，放在精华和面霜之间任何一步都合适。",
      "zh-TW": "100%積雪草萃取單一成分，長痘的日子也能安心疊擦。質地稀薄，放在精華和乳霜之間任何一步都合適。",
      vi: "Chiết xuất rau má 100%, thành phần đơn nên có thể thoa lớp kể cả ngày da nổi mụn. Kết cấu loãng, dễ chèn vào bất kỳ bước nào giữa serum và kem.",
      th: "สารสกัดใบบัวบก 100% ส่วนผสมเดียว ทาซ้ำได้แม้วันที่ผิวมีสิว โดยไม่ต้องกังวล เนื้อเหลว ใช้แทรกได้ทุกขั้นระหว่างเซรั่มกับครีม"
    },
    cons: {
      ko: "물처럼 묽어 이것만으로는 보습이 거의 되지 않고, 스포이드에서 떨어뜨릴 때 잘 흘러 손으로 받아야 해요.",
      en: "So thin that it barely moisturizes alone, and it drips easily from the dropper — you end up catching it with your hand.",
      ja: "水のようにさらさらで、これだけではほとんど保湿できません。スポイトから垂れやすく、手で受けることになります。",
      "zh-CN": "像水一样稀，单用几乎没有保湿力；滴管容易滴落，需要用手接。",
      "zh-TW": "像水一樣稀，單用幾乎沒有保濕力；滴管容易滴落，需要用手接。",
      vi: "Loãng như nước nên dùng một mình gần như không đủ ẩm; ống nhỏ giọt dễ chảy, phải hứng bằng tay.",
      th: "เหลวเหมือนน้ำ ใช้เดี่ยวแทบไม่ให้ความชุ่มชื้น และหัวหยดไหลง่าย ต้องเอามือรอง"
    }
  },
  "cos_drg-redblemish-cream": {
    pros: {
      ko: "가벼운 젤크림이라 열감 있는 피부에 바르면 금세 시원해지고, 여름철 지성·복합성 피부도 겉돌지 않고 쓸 수 있어요.",
      en: "A light gel cream that cools hot skin on contact and suits oily or combination skin in summer without sitting on top.",
      ja: "軽いジェルクリームで、ほてった肌にのせるとすぐひんやり。夏の脂性・混合肌でもベタつかず使えます。",
      "zh-CN": "清爽凝胶霜，涂在发热的肌肤上很快凉爽，夏天油性、混合性肌肤也不浮油。",
      "zh-TW": "清爽凝膠霜，塗在發熱的肌膚上很快涼爽，夏天油性、混合性肌膚也不浮油。",
      vi: "Kem gel nhẹ, thoa lên da đang nóng sẽ thấy mát ngay, phù hợp da dầu và da hỗn hợp mùa hè mà không bị bóng nhờn.",
      th: "เจลครีมเบา ๆ ทาแล้วรู้สึกเย็นสบายทันที เหมาะกับผิวมันและผิวผสมในหน้าร้อนโดยไม่เหนอะ"
    },
    cons: {
      ko: "겨울철 건성 피부엔 보습이 부족하고, 붉은 기가 진정되는 데는 며칠 꾸준히 발라야 체감돼요.",
      en: "Not moisturizing enough for dry skin in winter, and redness takes several days of steady use before it visibly fades.",
      ja: "冬の乾燥肌には保湿が足りず、赤みが落ち着いたと感じるまでには数日続けて使う必要があります。",
      "zh-CN": "冬天干性肌肤保湿不足；泛红要连续涂几天才会有明显改善。",
      "zh-TW": "冬天乾性肌膚保濕不足；泛紅要連續擦幾天才會有明顯改善。",
      vi: "Không đủ ẩm cho da khô mùa đông, và phải dùng đều vài ngày mới thấy rõ vết đỏ dịu đi.",
      th: "ไม่ชุ่มชื้นพอสำหรับผิวแห้งหน้าหนาว และต้องใช้ต่อเนื่องหลายวันกว่ารอยแดงจะจางลงอย่างเห็นได้ชัด"
    }
  }
};

const LANGS = ["ko", "en", "ja", "zh-CN", "zh-TW", "vi", "th"];
let n = 0;
for (const [id, fields] of Object.entries(NEW)) {
  const it = d.beauty.find(b => b.id === id);
  if (!it) throw new Error("missing " + id);
  for (const key of ["pros", "cons"]) {
    for (const l of LANGS) if (!fields[key][l]) throw new Error(`${id}.${key}.${l} empty`);
    it[key] = Object.fromEntries(LANGS.map(l => [l, fields[key][l]]));
  }
  n++;
}
fs.writeFileSync(P, JSON.stringify(d, null, 1) + "\n");
console.log("updated", n, "items");

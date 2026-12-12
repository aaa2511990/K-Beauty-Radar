"""v10 보강: 사용자가 예시로 든 '닥터지 약산성 레드 블레미쉬 클리어 수딩 폼' 1종 추가 (109종)."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v10_items_a import oy

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "weekly-hot.json")

ITEM = dict(
    id="cos_drg-redblemish-clear-soothing-foam", channel="oliveyoung", category="cleansing",
    brand="Dr.G", legalType="cosmetic",
    krName="닥터지 약산성 레드 블레미쉬 클리어 수딩 폼 150ml+75ml",
    krSpeech="닥터지 약산성 레드 블레미쉬 클리어 수딩 폼 150ml에 75ml 더 주는 기획 있나요?",
    ing=["Centella Asiatica", "Salicylic Acid", "Panthenol"], keyIngredients=["병풀", "살리실산", "판테놀"],
    skinTypes=["trouble", "sensitive"], effects=["soothing", "pore"], ages=["10s", "20s", "30s"],
    rating=dict(score=4.8, reviews=12782, src="oliveyoung"), tags=["mild", "soothing"],
    fixedPrice=None, offers=oy("A000000145728", 15000),
    title={
        "en": "Dr.G Weakly Acidic Red Blemish Clear Soothing Foam 150ml + 75ml",
        "ja": "Dr.G 弱酸性レッドブレミッシュ クリアスージングフォーム 150ml＋75ml",
        "zh-CN": "Dr.G 弱酸性红豆印清透舒缓洁面泡沫 150ml+75ml",
        "zh-TW": "Dr.G 弱酸性紅痘印清透舒緩潔面泡沫 150ml+75ml",
        "vi": "Sữa rửa mặt Dr.G Red Blemish Clear Soothing 150ml + 75ml",
        "th": "โฟมล้างหน้า Dr.G Red Blemish Clear Soothing 150ml + 75ml",
        "ko": "닥터지 약산성 레드 블레미쉬 클리어 수딩 폼 150ml+75ml"},
    desc={
        "en": "A weakly acidic foam for red, easily irritated skin, with centella and a touch of BHA.",
        "ja": "赤みやゆらぎ肌向けの弱酸性フォーム。ツボクサエキスと少量のBHA入り。",
        "zh-CN": "针对泛红易敏肌的弱酸性洁面，含积雪草与少量BHA。",
        "zh-TW": "針對泛紅易敏肌的弱酸性潔面，含積雪草與少量BHA。",
        "vi": "Sữa rửa mặt pH yếu cho da đỏ và dễ kích ứng, có rau má và một ít BHA.",
        "th": "โฟมล้างหน้าสูตรกรดอ่อนสำหรับผิวแดงแพ้ง่าย มีใบบัวบกและ BHA เล็กน้อย",
        "ko": "붉어지기 쉬운 피부를 위한 약산성 폼으로, 병풀과 소량의 BHA가 들어 있습니다."},
    note={
        "en": "Ask for the 150ml+75ml option — the same price as 150ml+150ml only on promotion.",
        "ja": "150ml＋75mlの構成を指定してください。150ml＋150mlは同じ価格でも容量が違います。",
        "zh-CN": "请指定150ml+75ml的套装，与150ml+150ml价格相同但容量不同。",
        "zh-TW": "請指定150ml+75ml的組合，與150ml+150ml價格相同但容量不同。",
        "vi": "Chọn bộ 150ml+75ml — giá ngang bộ 150ml+150ml nhưng dung tích khác.",
        "th": "เลือกแบบ 150ml+75ml ราคาเท่ารุ่น 150ml+150ml แต่ปริมาณต่างกัน",
        "ko": "150ml+75ml 구성을 지정하세요. 150ml+150ml와 값은 비슷해도 용량이 다릅니다."},
    pros={
        "en": "Calms redness after washing instead of leaving skin tight.",
        "ja": "洗った後に赤みが落ち着き、つっぱりません。",
        "zh-CN": "洗后泛红缓和，不紧绷。",
        "zh-TW": "洗後泛紅緩和，不緊繃。",
        "vi": "Làm dịu mẩn đỏ sau khi rửa, da không căng.",
        "th": "ช่วยให้รอยแดงสงบหลังล้างหน้า ผิวไม่ตึง",
        "ko": "세안 후 붉은기가 가라앉고 당기지 않습니다."},
    cons={
        "en": "The small amount of BHA can sting on broken skin.",
        "ja": "少量のBHAが、傷のある部分にしみることがあります。",
        "zh-CN": "少量BHA可能刺激破损肌肤。",
        "zh-TW": "少量BHA可能刺激破損肌膚。",
        "vi": "Một ít BHA có thể châm chích vùng da tổn thương.",
        "th": "BHA ปริมาณเล็กน้อยอาจแสบถ้าผิวมีแผล",
        "ko": "BHA가 조금 들어 있어 상처 난 부위에는 따가울 수 있습니다."},
)


def main():
    data = json.load(open(PATH, encoding="utf-8"))
    ids = [b["id"] for b in data["beauty"]]
    assert ITEM["id"] not in ids
    # 리뷰 수 내림차순 위치(TOP 10 뒤)에 끼워 넣는다
    pos = 10
    for i in range(10, len(data["beauty"])):
        if data["beauty"][i].get("rating", {}).get("reviews", 0) < ITEM["rating"]["reviews"]:
            pos = i
            break
    data["beauty"].insert(pos, ITEM)
    json.dump(data, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("inserted at", pos, "→ total", len(data["beauty"]))


if __name__ == "__main__":
    main()

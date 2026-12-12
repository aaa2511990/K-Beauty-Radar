"""v10: 신규 28종을 data/weekly-hot.json에 넣는다 (TOP 10 뒤에 인기순으로 삽입)."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v10_items_a import ITEMS_A
from v10_items_b import ITEMS_B
from v10_items_c import ITEMS_C

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "weekly-hot.json")

LANGS = ["en", "ja", "zh-CN", "zh-TW", "vi", "th", "ko"]
NEW = ITEMS_A + ITEMS_B + ITEMS_C


def main():
    data = json.load(open(PATH, encoding="utf-8"))
    existing = data["beauty"]
    have = {b["id"] for b in existing}
    for it in NEW:
        assert it["id"] not in have, it["id"]
        for f in ("title", "desc", "note", "pros", "cons"):
            assert set(it[f]) == set(LANGS), (it["id"], f)
    # 인기(리뷰 수) 순으로 TOP 10 뒤에 끼워 넣는다 → 기본 '인기순' 정렬에서 상단에 보인다
    ordered = sorted(NEW, key=lambda x: x["rating"]["reviews"], reverse=True)
    data["beauty"] = existing[:10] + ordered + existing[10:]
    data["updatedAt"] = "2026-12-12"
    json.dump(data, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("beauty:", len(data["beauty"]), "(+%d)" % len(NEW))


if __name__ == "__main__":
    main()

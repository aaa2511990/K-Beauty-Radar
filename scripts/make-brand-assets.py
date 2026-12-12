#!/usr/bin/env python3
"""브랜드 에셋 생성 — 로고(선택된 1번)와 링크 공유용 og-image.

원본: downloads/kbr-logo-1-radar.png (1254×1254, 흰 배경 위 딥 세이지 그린 라운드 스퀘어)
출력: assets/logo.png · logo-192.png · logo-96.png · favicon.png · apple-touch-icon.png · og-image.png

로고의 둥근 모서리 바깥은 알파 0으로 잘라 배경색(아이보리/다크) 어디에나 자연스럽게 얹힌다.
"""
from PIL import Image, ImageDraw, ImageFilter
import os

SRC = os.path.join(os.path.dirname(__file__), "..", "..", "downloads", "kbr-logo-1-radar.png")
OUT = os.path.join(os.path.dirname(__file__), "..", "assets")
FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"

IVORY = (250, 249, 246)
BRAND = (26, 102, 86)
BRAND_DARK = (18, 76, 64)
INK = (31, 36, 33)
MUTED = (94, 100, 96)
ACCENT = (176, 74, 51)


def rounded_mask(size, radius, ss=4):
    w, h = size
    big = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(big).rounded_rectangle(
        (0, 0, w * ss - 1, h * ss - 1), radius=radius * ss, fill=255
    )
    return big.resize((w, h), Image.LANCZOS)


def silhouette(im):
    """아이콘 몸통만 알파로 남긴다. 바깥의 흰 글로우는 잘라낸다."""
    import numpy as np
    a = np.array(im.convert("RGB")).astype(int)
    inside = ((a.sum(axis=2) < 700) * 255).astype("uint8")
    m = Image.fromarray(inside, "L")
    # 몸통 안의 흰 부분(병·링)을 메운다: 바깥에서 홀플러드로 칠한 뒤 남은 0이 구멍
    # (원본은 흰색도 250~255로 미세하게 달라서 thresh를 줘야 바깥 영역이 이어진다)
    filled = m.copy()
    w, h = filled.size
    for xy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        ImageDraw.floodfill(filled, xy, 128, thresh=24)
    arr = np.array(filled)
    holes = (arr == 0)
    inner = np.array(m)
    inner[holes] = 255
    m = Image.fromarray(inner, "L")
    m = m.filter(ImageFilter.MinFilter(3))          # 가장자리의 밝은 테두리 1px 제거
    return m.filter(ImageFilter.GaussianBlur(0.6))  # 계단 현상 방지


def build_logo():
    im = Image.open(SRC).convert("RGB")
    # 아이콘 몸통 경계(측정값): x 73–1181, y 53–1190, 모서리 반경 약 231
    box = (73, 53, 1182, 1191)
    icon = im.crop(box)  # 1109 × 1138
    w, h = icon.size
    # 정사각 캔버스에 가로 중앙 정렬 (세로가 29px 길다). 남는 곳은 아이콘과 같은 초록으로 채워
    # 반투명 가장자리가 검게 번지지 않게 한다.
    side = h
    canvas = Image.new("RGBA", (side, side), (26, 102, 86, 255))
    canvas.paste(icon, ((side - w) // 2, 0))
    alpha = Image.new("L", (side, side), 0)
    alpha.paste(silhouette(icon), ((side - w) // 2, 0))
    canvas.putalpha(alpha)
    return canvas


def main():
    os.makedirs(OUT, exist_ok=True)
    logo = build_logo()

    logo.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, "logo.png"))
    logo.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, "logo-192.png"))
    logo.resize((96, 96), Image.LANCZOS).save(os.path.join(OUT, "logo-96.png"))
    logo.resize((64, 64), Image.LANCZOS).save(os.path.join(OUT, "favicon.png"))
    # iOS 홈 화면 아이콘은 투명 모서리를 좋아하지 않는다 → 아이보리 바탕에 평면으로
    apple = Image.new("RGB", (180, 180), IVORY)
    apple.paste(logo.resize((180, 180), Image.LANCZOS), (0, 0), logo.resize((180, 180), Image.LANCZOS))
    apple.save(os.path.join(OUT, "apple-touch-icon.png"))

    # ---- og:image 1200×630 ----
    W, H = 1200, 630
    og = Image.new("RGB", (W, H), IVORY)
    d = ImageDraw.Draw(og)
    # 은은한 브랜드 톤 원 두 개 (모서리 장식)
    glow = Image.new("RGB", (W, H), IVORY)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((-220, -260, 520, 480), fill=(238, 243, 239))
    gd.ellipse((880, 380, 1500, 1000), fill=(246, 238, 233))
    glow = glow.filter(ImageFilter.GaussianBlur(60))
    og = Image.blend(og, glow, 0.85)
    d = ImageDraw.Draw(og)

    # 로고
    ls = 300
    lg = logo.resize((ls, ls), Image.LANCZOS)
    og.paste(lg, (86, (H - ls) // 2), lg)

    # 텍스트 블록
    x = 440
    from PIL import ImageFont
    f_title = ImageFont.truetype(FONT, 82)
    f_sub = ImageFont.truetype(FONT, 34)
    f_small = ImageFont.truetype(FONT, 26)

    d.text((x, 176), "KBeauty Radar", font=f_title, fill=BRAND_DARK, stroke_width=1, stroke_fill=BRAND_DARK)
    d.rectangle((x + 4, 286, x + 96, 292), fill=ACCENT)
    d.text((x, 318), "약국 · 올영 · 다이소", font=f_sub, fill=INK)
    d.text((x, 368), "배송비 포함 최저가", font=f_sub, fill=INK)
    d.text((x, 418), "& 솔직 리뷰", font=f_sub, fill=INK)
    d.text((x, 500), "K-beauty price & review guide for Korea travellers", font=f_small, fill=MUTED)

    og.save(os.path.join(OUT, "og-image.png"))
    print("written:", sorted(os.listdir(OUT)))


if __name__ == "__main__":
    main()

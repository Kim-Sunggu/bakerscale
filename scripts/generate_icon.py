#!/usr/bin/env python3
"""베이커스케일 아이콘·스토어 그래픽·스플래시 생성기 (Python 3 + Pillow)."""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

CREAM = "#FAF6F0"
TERRACOTTA = "#9C4F2B"
SAGE = "#4A6B53"
BROWN = "#2B2118"

SUPERSAMPLE = 4
MASTER = 1024

# (경로, 글꼴 모음 파일 안의 번호)
FONT_CANDIDATES = [
    ("/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf", 0),
    ("/usr/share/fonts/truetype/nanum/NanumGothic.ttf", 0),
    ("/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc", 1),
    ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 1),
]

LAUNCHER_SIZES = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
FOREGROUND_SIZES = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}

created = []


def find_font():
    for path, index in FONT_CANDIDATES:
        if Path(path).is_file():
            return path, index
    return None


FONT = find_font()


def font(size):
    if FONT:
        return ImageFont.truetype(FONT[0], round(size), index=FONT[1])
    return ImageFont.load_default(round(size))


def save(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path)
    created.append(path)


def draw_kernel(draw, x, y, length, width, degrees, fill):
    """(x, y)를 아래 끝으로 하고 위에서 degrees만큼 기운 밀알."""
    angle = math.radians(degrees)
    steps = 24
    right, left = [], []
    for i in range(steps + 1):
        t = i / steps
        along = t * length
        across = math.sin(math.pi * t**0.8) * width / 2
        for side, points in ((1, right), (-1, left)):
            points.append(
                (
                    x + math.sin(angle) * along + math.cos(angle) * across * side,
                    y - math.cos(angle) * along + math.sin(angle) * across * side,
                )
            )
    draw.polygon(right + left[::-1], fill=fill)


def make_symbol(size):
    """투명 배경 위의 볼 + 밀 이삭 + 100% 배지. 테라코타 바탕에 올려 쓴다."""
    s = size * SUPERSAMPLE
    image = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    # 밀 이삭
    center = s * 0.5
    draw.line([(center, s * 0.52), (center, s * 0.16)], fill=CREAM, width=round(s * 0.022))
    for level in range(4):
        y = s * (0.47 - level * 0.092)
        for side in (-1, 1):
            draw_kernel(draw, center + side * s * 0.012, y, s * 0.155, s * 0.075, side * 38, CREAM)
    draw_kernel(draw, center, s * 0.17, s * 0.16, s * 0.078, 0, CREAM)

    # 볼: 테두리, 몸통, 계량 눈금
    draw.rounded_rectangle(
        [s * 0.06, s * 0.49, s * 0.94, s * 0.565], radius=s * 0.0375, fill=CREAM
    )
    draw.pieslice([s * 0.12, s * 0.14, s * 0.88, s * 0.92], 0, 180, fill=CREAM)
    for i in range(7):
        x = s * (0.29 + i * 0.07)
        length = s * (0.075 if i % 3 == 0 else 0.045)
        draw.line([(x, s * 0.565), (x, s * 0.565 + length)], fill=TERRACOTTA, width=round(s * 0.013))

    # 100% 배지
    badge = [s * 0.24, s * 0.72, s * 0.76, s * 0.95]
    border = s * 0.022
    draw.rounded_rectangle(
        [badge[0] - border, badge[1] - border, badge[2] + border, badge[3] + border],
        radius=s * 0.137,
        fill=TERRACOTTA,
    )
    draw.rounded_rectangle(badge, radius=s * 0.115, fill=SAGE)
    draw.text(
        (center, (badge[1] + badge[3]) / 2),
        "100%",
        font=font(s * 0.155),
        fill=CREAM,
        anchor="mm",
        stroke_width=round(s * 0.004),
        stroke_fill=CREAM,
    )
    return image.resize((size, size), Image.Resampling.LANCZOS)


def paste_center(canvas, layer, center=None):
    x, y = center or (canvas.width / 2, canvas.height / 2)
    position = (round(x - layer.width / 2), round(y - layer.height / 2))
    if canvas.mode == "RGBA":
        canvas.alpha_composite(layer, position)
    else:
        canvas.paste(layer, position, layer)


def make_tile(size):
    """모서리가 둥근 테라코타 사각형에 심볼을 올린 앱 마크(바깥은 투명)."""
    s = size * SUPERSAMPLE
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, s - 1, s - 1], radius=s * 0.22, fill=255)
    mask = mask.resize((size, size), Image.Resampling.LANCZOS)

    tile = Image.new("RGBA", (size, size), TERRACOTTA)
    tile.putalpha(mask)
    paste_center(tile, make_symbol(round(size * 0.76)))
    return tile


def make_square_icon():
    icon = Image.new("RGB", (MASTER, MASTER), CREAM)
    paste_center(icon, make_tile(round(MASTER * 0.88)))
    return icon


def make_round_icon():
    s = MASTER * 2
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, s - 1, s - 1], fill=255)
    icon = Image.new("RGBA", (MASTER, MASTER), TERRACOTTA)
    paste_center(icon, make_symbol(round(MASTER * 0.7)))
    icon.putalpha(mask.resize((MASTER, MASTER), Image.Resampling.LANCZOS))
    return icon


def make_foreground():
    """적응형 아이콘 전경. 어떤 마스크에서도 잘리지 않는 가운데 영역에만 그린다."""
    foreground = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    paste_center(foreground, make_symbol(round(MASTER * 0.54)))
    return foreground


def resized(image, size):
    return image.resize((size, size), Image.Resampling.LANCZOS)


def fit_font(draw, text, max_width, start):
    size = start
    while size > 12 and draw.textlength(text, font=font(size)) > max_width:
        size -= 1
    return font(size)


def make_feature_graphic():
    image = Image.new("RGB", (1024, 500), CREAM)
    draw = ImageDraw.Draw(image)

    # 아래쪽 저울 눈금
    for i, x in enumerate(range(0, 1025, 16)):
        height = 34 if i % 5 == 0 else 18
        draw.line([(x, 500), (x, 500 - height)], fill=TERRACOTTA, width=2)

    paste_center(image, make_tile(270), (207, 238))

    left, width = 384, 584
    title = "BakerScale"
    draw.text(
        (left, 222),
        title,
        font=fit_font(draw, title, width, 104),
        fill=TERRACOTTA,
        anchor="ls",
        stroke_width=2,
        stroke_fill=TERRACOTTA,
    )
    if FONT:
        tagline = "베이커스케일 — 오프라인 베이킹 비율·팬 환산 계산기"
    else:
        tagline = "Offline baker's percentage & pan converter"
        print("주의: 한글 글꼴을 찾지 못해 피처 그래픽 문구를 영문으로 넣었습니다.")
    draw.text((left + 4, 290), tagline, font=fit_font(draw, tagline, width, 34), fill=BROWN, anchor="ls")
    return image


def make_splash(size, tile_master):
    splash = Image.new("RGB", size, CREAM)
    paste_center(splash, resized(tile_master, round(min(size) * 0.36)))
    return splash


def write_android_resources(square, foreground):
    round_icon = make_round_icon()
    for density, size in LAUNCHER_SIZES.items():
        folder = RES / f"mipmap-{density}"
        save(resized(square, size), folder / "ic_launcher.png")
        save(resized(round_icon, size), folder / "ic_launcher_round.png")
        save(resized(foreground, FOREGROUND_SIZES[density]), folder / "ic_launcher_foreground.png")

    background = RES / "values" / "ic_launcher_background.xml"
    background.parent.mkdir(parents=True, exist_ok=True)
    background.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        f'    <color name="ic_launcher_background">{TERRACOTTA}</color>\n'
        "</resources>\n",
        encoding="utf-8",
        newline="\n",
    )
    created.append(background)

    tile_master = make_tile(768)
    for path in sorted(RES.glob("drawable*/splash.png")):
        with Image.open(path) as existing:
            size = existing.size
        save(make_splash(size, tile_master), path)


def main():
    square = make_square_icon()
    foreground = make_foreground()

    save(resized(square, 512), ASSETS / "icon-512.png")
    save(make_feature_graphic(), ASSETS / "feature-graphic-1024x500.png")
    save(resized(foreground, 432), ASSETS / "icon-432-foreground.png")

    if (ROOT / "android").is_dir():
        write_android_resources(square, foreground)
    else:
        print("android/ 폴더가 없어 앱 리소스는 건너뛰었습니다.")

    print(f"생성한 파일 {len(created)}개:")
    for path in created:
        print(f"  {path.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()

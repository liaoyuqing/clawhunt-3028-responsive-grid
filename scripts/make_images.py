"""Regenerate the demo art in public/images.

The art is purely geometric: gradients, diagonal bands and rounded tiles, so it
renders identically on every machine and needs no fonts or network access.
"""

from pathlib import Path

from PIL import Image, ImageDraw

WIDTHS = (480, 960, 1440, 1920)
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "images"


def lerp(start: int, end: int, t: float) -> int:
    return int(round(start + (end - start) * t))


def mix(a: tuple, b: tuple, t: float) -> tuple:
    return (lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t))


def paint(width: int, top: tuple, bottom: tuple, accent: tuple) -> Image.Image:
    height = width * 9 // 16
    image = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(image, "RGBA")

    for y in range(height):
        draw.line([(0, y), (width, y)], fill=mix(top, bottom, y / max(1, height - 1)))

    band = max(24, width // 12)
    for x in range(-height, width + height, band * 4):
        draw.polygon(
            [(x, 0), (x + band, 0), (x + band - height, height), (x - height, height)],
            fill=(255, 255, 255, 16),
        )

    tile = width // 7
    margin = width // 10
    for index in range(3):
        left = margin + index * (tile + width // 40)
        top_y = height - margin - tile
        draw.rounded_rectangle(
            [left, top_y, left + tile, top_y + tile],
            radius=tile // 8,
            fill=mix(accent, (255, 255, 255), 0.15 + index * 0.18) + (170,),
        )

    bar_y = margin
    draw.rounded_rectangle(
        [margin, bar_y, margin + width // 3, bar_y + max(6, height // 40)],
        radius=4,
        fill=(255, 255, 255, 150),
    )
    return image


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    palettes = {
        "hero": ((11, 37, 51), (31, 122, 153), (217, 131, 36)),
        "space": ((18, 69, 95), (11, 37, 51), (122, 178, 196)),
    }
    for name, (top, bottom, accent) in palettes.items():
        for width in WIDTHS:
            image = paint(width, top, bottom, accent)
            target = OUT_DIR / (name + "-" + str(width) + ".webp")
            image.save(target, format="WEBP", quality=82, method=6)
            print(str(target.name), image.size, target.stat().st_size)


if __name__ == "__main__":
    main()

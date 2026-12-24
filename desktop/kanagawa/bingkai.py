#!/usr/bin/env python3
"""Frame every picture in ~/Pictures/Kanagawa/asli on a dark 1920x1080 canvas."""
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

SIZE = (1920, 1080)       # screen resolution
ART_MAX = (1760, 940)     # largest area the picture may use
BACKGROUND = "#1F1F28"    # Kanagawa "sumiInk" dark
BRIGHTNESS = 0.85         # 1.0 = original; lower = calmer behind dark windows

root = Path.home() / "Pictures" / "Kanagawa"
out = root / "wallpaper"
out.mkdir(exist_ok=True)

# Each source picture becomes one wallpaper with the same name; nothing is cropped
for source in sorted((root / "asli").iterdir()):
    if source.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    art = ImageOps.contain(Image.open(source).convert("RGB"), ART_MAX, Image.LANCZOS)
    art = ImageEnhance.Brightness(art).enhance(BRIGHTNESS)
    canvas = Image.new("RGB", SIZE, BACKGROUND)
    canvas.paste(art, ((SIZE[0] - art.width) // 2, (SIZE[1] - art.height) // 2 + 14))
    canvas.save(out / f"{source.stem}.jpg", quality=92)
    print(out / f"{source.stem}.jpg")

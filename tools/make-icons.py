from PIL import Image, ImageDraw, ImageFont
import math, os

OUT_DIR = r"C:\Users\RISHAV GARG\Projects\_hacks\gbgm-hack\tools\ref-decompiled\res\drawable"

def make_float_icon(size=256):
    """Cyber floating icon with GBGM branding"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = size // 2, size // 2
    r = size // 2 - 4

    # Dark filled circle
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(10, 15, 26, 240))

    # Neon green ring (outer)
    for w in range(3):
        rr = r - w
        d.ellipse([cx-rr, cy-rr, cx+rr, cy+rr], outline=(49, 230, 161, 255), width=1)

    # Inner ring
    ri = r - 12
    for w in range(2):
        rr = ri - w
        d.ellipse([cx-rr, cy-rr, cx+rr, cy+rr], outline=(49, 230, 161, 120), width=1)

    # Glow effect - outer ring
    for i in range(8):
        alpha = 30 - i * 3
        rr = r + i + 1
        d.ellipse([cx-rr, cy-rr, cx+rr, cy+rr], outline=(49, 230, 161, max(0, alpha)), width=1)

    # Cross-hair lines
    d.line([cx, cy-ri+10, cx, cy-ri+30], fill=(49, 230, 161, 80), width=1)
    d.line([cx, cy+ri-30, cx, cy+ri-10], fill=(49, 230, 161, 80), width=1)
    d.line([cx-ri+10, cy, cx-ri+30, cy], fill=(49, 230, 161, 80), width=1)
    d.line([cx+ri-30, cy, cx+ri-10, cy], fill=(49, 230, 161, 80), width=1)

    # Circuit pattern dots
    for angle in range(0, 360, 45):
        rad = math.radians(angle)
        px = cx + int((ri - 20) * math.cos(rad))
        py = cy + int((ri - 20) * math.sin(rad))
        d.ellipse([px-2, py-2, px+2, py+2], fill=(49, 230, 161, 60))

    # Text "GBGM"
    try:
        font_big = ImageFont.truetype("arial.ttf", size // 4)
        font_small = ImageFont.truetype("arial.ttf", size // 8)
    except:
        font_big = ImageFont.load_default()
        font_small = ImageFont.load_default()

    text_gbgm = "GBGM"
    bbox = d.textbbox((0, 0), text_gbgm, font=font_big)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((cx - tw // 2, cy - th // 2 - 12), text_gbgm, fill=(49, 230, 161, 255), font=font_big)

    text_hack = "HACK"
    bbox2 = d.textbbox((0, 0), text_hack, font=font_small)
    tw2, th2 = bbox2[2] - bbox2[0], bbox2[3] - bbox2[1]
    d.text((cx - tw2 // 2, cy + th // 2 - 5), text_hack, fill=(255, 200, 87, 230), font=font_small)

    # Shield icon (small triangle)
    shield_y = cy - ri + 25
    pts = [(cx, shield_y - 8), (cx - 6, shield_y + 4), (cx + 6, shield_y + 4)]
    d.polygon(pts, fill=(49, 230, 161, 100), outline=(49, 230, 161, 180))

    img.save(os.path.join(OUT_DIR, "cyber_float_icon.png"))
    print(f"cyber_float_icon.png: {img.size}")

def make_logo(size=128):
    """Small app logo"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = size // 2, size // 2
    r = size // 2 - 2

    # Dark circle
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(10, 15, 26, 240))

    # Green ring
    d.ellipse([cx-r, cy-r, cx+r, cy+r], outline=(49, 230, 161, 255), width=3)

    # Inner ring
    ri = r - 8
    d.ellipse([cx-ri, cy-ri, cx+ri, cy+ri], outline=(49, 230, 161, 80), width=1)

    try:
        font = ImageFont.truetype("arial.ttf", size // 3)
    except:
        font = ImageFont.load_default()

    text = "G"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((cx - tw // 2, cy - th // 2 - 2), text, fill=(49, 230, 161, 255), font=font)

    img.save(os.path.join(OUT_DIR, "ic_maan_win_logo.png"))
    print(f"ic_maan_win_logo.png: {img.size}")

make_float_icon()
make_logo()
print("DONE")

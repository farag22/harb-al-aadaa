#!/usr/bin/env python3
"""تنظيف أصول اللعبة: قص الخلفية الماجنتا، قص الحواف، تصغير، حفظ PNG."""
import sys, os
from PIL import Image, ImageFilter
import numpy as np

def key_magenta(img, tol=110):
    a = np.array(img.convert('RGBA')).astype(np.int16)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    mask = (r > 150) & (b > 150) & (g < tol)
    alpha = np.where(mask, 0, 255).astype(np.uint8)
    near = (r > 120) & (b > 120) & (g < 160) & ~mask
    a2 = a.copy()
    a2[:, :, 1] = np.where(near, np.clip(g + 30, 0, 255), g)
    a2[:, :, 0] = np.where(near, np.clip(r - 25, 0, 255), a2[:, :, 0])
    a2[:, :, 2] = np.where(near, np.clip(b - 25, 0, 255), a2[:, :, 2])
    a2[:, :, 3] = alpha
    return Image.fromarray(a2.astype(np.uint8), 'RGBA')

def trim(img, pad=4):
    bb = img.getbbox()
    if not bb:
        return img
    x0, y0, x1, y1 = bb
    x0 = max(0, x0 - pad); y0 = max(0, y0 - pad)
    x1 = min(img.width, x1 + pad); y1 = min(img.height, y1 + pad)
    return img.crop((x0, y0, x1, y1))

def process(src, dst, max_h=220, max_w=220):
    img = Image.open(src)
    img = key_magenta(img)
    img = trim(img)
    img = img.filter(ImageFilter.SMOOTH)
    w, h = img.size
    scale = min(max_w / w, max_h / h, 1.0)
    img = img.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    img.save(dst, 'PNG', optimize=True)
    return dst, img.size

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    print(process(src, dst))

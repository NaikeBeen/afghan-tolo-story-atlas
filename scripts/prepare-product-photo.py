"""Remove a photo background and composite original packaging onto the local studio.
Usage: python3 scripts/prepare-product-photo.py SOURCE DESTINATION [--crop LEFT TOP RIGHT BOTTOM]
Install the isolated preparation dependencies with: pip install -r scripts/photo-requirements.txt
Runs during photo preparation, never on a page visit. Package labels are not generated.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove
from scipy.ndimage import binary_fill_holes


def prepare(source, destination, crop=None):
    image = Image.open(source).convert('RGBA')
    if crop:
        image = image.crop(tuple(crop))
    session = new_session('u2netp', providers=['CPUExecutionProvider'])
    cutout = remove(image, session=session)
    # Fill internal mask holes so white packaging and printed labels stay opaque.
    mask = Image.fromarray((binary_fill_holes(np.asarray(cutout.getchannel('A')) > 120) * 255).astype('uint8'))
    if crop:
        # A tight package-only crop is also supported for busy pharmacy photos.
        mask = Image.new('L', image.size, 255)
    if not mask.getbbox():
        raise ValueError('No product found; use a tighter package-only crop.')
    image.putalpha(mask)
    image = image.crop(mask.getbbox())
    scale = min(920 / image.width, 450 / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    backdrop = Path(__file__).resolve().parents[1] / 'src/assets/product-studio-backdrop.jpg'
    output = Image.open(backdrop).convert('RGBA').resize((1200, 900))
    x, baseline = (1200 - image.width) // 2, 680
    # Matte editorial set: a soft cast shadow gives depth without mirrored labels.
    cast_shadow = Image.new('RGBA', image.size, (27, 29, 61, 0))
    cast_shadow.putalpha(image.getchannel('A').point(lambda alpha: round(alpha * .15)))
    shadow_layer = Image.new('RGBA', output.size)
    shadow_layer.alpha_composite(cast_shadow, (x + 24, baseline - image.height + 18))
    output = Image.alpha_composite(output, shadow_layer.filter(ImageFilter.GaussianBlur(18)))
    shadow = Image.new('RGBA', output.size)
    ImageDraw.Draw(shadow).ellipse((x - 15, baseline - 13, x + image.width + 20, baseline + 20), fill=(27, 29, 61, 48))
    output = Image.alpha_composite(output, shadow.filter(ImageFilter.GaussianBlur(17)))
    output.alpha_composite(image, (x, baseline - image.height))
    output.convert('RGB').save(destination, quality=93)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    parser.add_argument('destination')
    parser.add_argument('--crop', nargs=4, type=int)
    args = parser.parse_args()
    prepare(args.source, args.destination, args.crop)

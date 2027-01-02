# Draws the icons of the games page from the icons of the first four games. Needs Pillow: python3 scripts/icon.py
from pathlib import Path
from PIL import Image, ImageDraw

PUB = Path(__file__).parent.parent / 'public'
GAMES = ['pug-walks-human', 'no-you-cant', 'wobbly-penguin', 'last-car-running']
S = 1024

def draw(name, size, pad, gap):
    im = Image.new('RGB', (S, S), (27, 35, 64))
    c = (S - 2 * pad - gap) // 2
    mask = Image.new('L', (c * 2, c * 2), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, c * 2 - 1, c * 2 - 1), c * .44, fill=255)
    mask = mask.resize((c, c), Image.LANCZOS)
    for i, g in enumerate(GAMES):
        tile = Image.open(PUB / g / 'icon-512.png').convert('RGB').resize((c, c), Image.LANCZOS)
        im.paste(tile, (pad + i % 2 * (c + gap), pad + i // 2 * (c + gap)), mask)
    im.resize((size, size), Image.LANCZOS).save(PUB / name, optimize=True)

for size in (180, 192, 512):
    draw(f'icon-{size}.png', size, 64, 44)
draw('icon-maskable.png', 512, 176, 32)  # Android may crop it to a circle

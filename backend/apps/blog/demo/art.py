import math
import random
from io import BytesIO
from PIL import Image, ImageDraw
from django.core.files.base import ContentFile

SCALE = 2
WIDTH, HEIGHT = 1600 * SCALE, 1000 * SCALE

PALETTES = {
    "engineering": ["#10233f", "#1f4e8c", "#3f8fd2", "#9ad0f5", "#f4b942"],
    "design": ["#3a0f2e", "#8e1b57", "#e0557f", "#f7b2a7", "#fbe3c8"],
    "food": ["#4a1c0d", "#b4441a", "#ef8a3c", "#f8cf7a", "#f7efd9"],
    "photography": ["#17181c", "#4b4f5c", "#9aa0ae", "#dfe2e8", "#e4572e"],
    "outdoors": ["#0f2f2b", "#1d5c4f", "#4f9d7c", "#b9d8a5", "#f6d186"],
    "learning": ["#1e1646", "#4a35a0", "#8d79e0", "#cdc3f7", "#ffd66b"],
}


def draw_hills(draw, rng, colours):
    dark, deep, middle, light, accent = colours
    draw.rectangle((0, 0, WIDTH, HEIGHT), fill=light)

    x, y, radius = rng.uniform(0.25, 0.75) * WIDTH, 0.36 * HEIGHT, 0.17 * HEIGHT
    draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=accent)

    for level, colour in enumerate((middle, deep, dark)):
        base = HEIGHT * (0.5 + 0.17 * level)
        phase, waves = rng.uniform(0, math.tau), rng.uniform(1.1, 2.1)
        ridge = [
            (px, base + math.sin(phase + px / WIDTH * math.tau * waves) * HEIGHT * 0.075)
            for px in range(0, WIDTH + 20, 20)
        ]
        draw.polygon([(0, HEIGHT), *ridge, (WIDTH, HEIGHT)], fill=colour)


def draw_tiles(draw, rng, colours):
    size = HEIGHT // 5

    for x in range(0, WIDTH, size):
        for y in range(0, HEIGHT, size):
            back, front = rng.sample(colours, 2)
            draw.rectangle((x, y, x + size, y + size), fill=back)
            left, top = x - rng.choice((0, size)), y - rng.choice((0, size))
            box = (left, top, left + size * 2, top + size * 2)

            if rng.random() < 0.2:
                box = (x + size * 0.2, y + size * 0.2, x + size * 0.8, y + size * 0.8)
                draw.ellipse(box, fill=front)
                continue

            start = {(0, 0): 180, (1, 0): 270, (1, 1): 0, (0, 1): 90}
            corner = (int(left != x), int(top != y))
            draw.pieslice(box, start[corner], start[corner] + 90, fill=front)


def draw_arches(draw, rng, colours):
    dark, *bright = colours
    draw.rectangle((0, 0, WIDTH, HEIGHT), fill=dark)
    count = 4
    step = WIDTH / count

    for index in range(count):
        centre = step * (index + 0.5)
        top = HEIGHT * rng.uniform(0.22, 0.5)
        shades = rng.sample(bright, len(bright))

        for ring, colour in enumerate(shades):
            half = step * (0.46 - ring * 0.105)
            start = top + ring * step * 0.105
            draw.rounded_rectangle(
                (centre - half, start, centre + half, HEIGHT + half * 2), radius=half, fill=colour
            )


def draw_orbits(draw, rng, colours):
    dark, deep, middle, light, accent = colours
    draw.rectangle((0, 0, WIDTH, HEIGHT), fill=dark)
    x, y = WIDTH * rng.uniform(0.35, 0.65), HEIGHT * rng.uniform(0.42, 0.6)

    for ring, colour in enumerate((deep, middle, deep, light, dark, accent)):
        radius = HEIGHT * (0.72 - ring * 0.12)
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=colour)

    for ring in range(1, 5):
        angle, distance = rng.uniform(0, math.tau), HEIGHT * (0.72 - ring * 0.12)
        px, py = x + math.cos(angle) * distance, y + math.sin(angle) * distance
        size = HEIGHT * rng.uniform(0.025, 0.05)
        draw.ellipse((px - size, py - size, px + size, py + size), fill=rng.choice((light, accent)))


STYLES = {
    "hills": draw_hills,
    "tiles": draw_tiles,
    "arches": draw_arches,
    "orbits": draw_orbits,
}


def draw_cover(category, style, seed):
    image = Image.new("RGB", (WIDTH, HEIGHT))
    STYLES[style](ImageDraw.Draw(image), random.Random(seed), PALETTES[category])
    image = image.resize((WIDTH // SCALE, HEIGHT // SCALE), Image.Resampling.LANCZOS)

    buffer = BytesIO()
    image.save(buffer, "WEBP", quality=86)

    return ContentFile(buffer.getvalue(), name=f"{seed}.webp")

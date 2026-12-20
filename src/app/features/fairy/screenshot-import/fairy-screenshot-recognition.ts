import { fairyFoods } from '../../../../data/fairy/foods';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import { fairyFoodFamily } from '../../../../domain/fairy/fairy-food-sources';
import { fairyDigitTemplates } from './fairy-digit-templates';

const iconSize = 48;
const iconWidth = 30;
const iconHeight = 26;
// The lower left contains details such as the Weird Egg nest. At the same
// height on the right, the white quantity text can overlap the symbol.
const lowerIconStart = 23;
const lowerIconWidth = 15;
const iconPixels = lowerIconStart * iconWidth + (iconHeight - lowerIconStart) * lowerIconWidth;
const glyphWidth = 12;
const glyphHeight = 18;

// Median color differences measured on the development screenshots.
const qualityColors = [
  { quality: 'bronze', redGreen: 64, greenBlue: 58 },
  { quality: 'silver', redGreen: -7, greenBlue: -10 },
  { quality: 'gold', redGreen: 15, greenBlue: 69 },
] as const;

type Quality = (typeof qualityColors)[number]['quality'];

interface IconTemplate {
  readonly family: string;
  readonly quality?: Quality;
  readonly variants: readonly Uint8ClampedArray[];
}

function context(width: number, height: number): OffscreenCanvasRenderingContext2D {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas is unavailable');
  return context;
}

const icons = new Map(
  fairyFoods.map((food) => {
    const family = fairyFoodFamily(food.id);
    const quality = family === 'chu-jelly' ? food.quality : undefined;
    return [quality ? food.id : family, { family, quality }] as const;
  }),
);

export async function loadScreenshotIcons(assetBase: string): Promise<IconTemplate[]> {
  return Promise.all(
    [...icons].map(async ([id, { family, quality }]) => {
      const response = await fetch(new URL(`${id}.webp`, assetBase));
      if (!response.ok) throw new Error(`Could not load food icon ${id}`);
      const icon = await createImageBitmap(await response.blob());
      try {
        const canvas = context(iconSize, iconSize);
        const variants: Uint8ClampedArray[] = [];
        for (const size of [29, 32, 35]) {
          const offset = Math.floor((iconSize - size) / 2);
          for (const dy of [-2, 0, 2, 4]) {
            for (const dx of [-2, 0, 2]) {
              canvas.clearRect(0, 0, iconSize, iconSize);
              canvas.drawImage(icon, offset + dx, offset + dy, size, size);
              variants.push(canvas.getImageData(9, 10, iconWidth, iconHeight).data);
            }
          }
        }
        return { family, quality, variants };
      } finally {
        icon.close();
      }
    }),
  );
}

function median(values: number[]): number {
  values.sort((a, b) => a - b);
  const center = Math.floor(values.length / 2);
  return (values[center] + values[Math.floor((values.length - 1) / 2)]) / 2;
}

function readQuality(image: ImageData, allowBronze = true) {
  const { width, height, data } = image;
  const red: number[] = [];
  const green: number[] = [];
  const blue: number[] = [];
  for (let row = Math.round(height * 0.18); row < Math.round(height * 0.27); row++) {
    for (let column = Math.round(width * 0.19); column < Math.round(width * 0.81); column++) {
      const index = (row * width + column) * 4;
      red.push(data[index]);
      green.push(data[index + 1]);
      blue.push(data[index + 2]);
    }
  }
  const middleGreen = median(green);
  const redGreen = median(red) - middleGreen;
  const greenBlue = middleGreen - median(blue);
  const ranks = qualityColors
    .filter(({ quality }) => allowBronze || quality !== 'bronze')
    .map((sample) => ({
      quality: sample.quality,
      distance: Math.hypot(redGreen - sample.redGreen, greenBlue - sample.greenBlue),
    }))
    .sort((a, b) => a.distance - b.distance);
  return {
    quality: ranks[0].quality,
    uncertain: ranks[0].distance > 40 || ranks[1].distance - ranks[0].distance < 15,
  };
}

function readFamily(tile: OffscreenCanvas, quality: Quality, templates: readonly IconTemplate[]) {
  const canvas = context(iconSize, iconSize);
  canvas.drawImage(tile, 0, 0, iconSize, iconSize);
  const { data } = canvas.getImageData(0, 0, iconSize, iconSize);
  const backgrounds = Array.from({ length: iconHeight }, (_, row) =>
    [0, 1, 2].map((channel) =>
      median([6, 7, 8, 39, 40, 41].map((x) => data[((row + 10) * iconSize + x) * 4 + channel])),
    ),
  );

  const ranks = templates
    .filter((template) => !template.quality || template.quality === quality)
    .map(({ family, variants }) => {
      const distance = Math.min(
        ...variants.map((variant) => {
          let difference = 0;
          for (let y = 0; y < iconHeight; y++) {
            for (let x = 0; x < (y < lowerIconStart ? iconWidth : lowerIconWidth); x++) {
              const index = (y * iconWidth + x) * 4;
              const imageIndex = ((y + 10) * iconSize + x + 9) * 4;
              const alpha = variant[index + 3] / 255;
              for (let channel = 0; channel < 3; channel++) {
                const rendered =
                  variant[index + channel] * alpha + backgrounds[y][channel] * (1 - alpha);
                difference += Math.abs(rendered - data[imageIndex + channel]);
              }
            }
          }
          return difference / (255 * iconPixels * 3);
        }),
      );
      return { family, distance };
    })
    .sort((a, b) => a.distance - b.distance);
  return {
    family: ranks[0].family,
    uncertain: ranks[0].distance > 0.105 || ranks[1].distance - ranks[0].distance < 0.015,
  };
}

const digitTemplates = Object.entries(fairyDigitTemplates).map(([digit, samples]) => ({
  digit,
  samples: samples.map((sample) => Uint8Array.from(atob(sample), (char) => char.charCodeAt(0))),
}));

interface GlyphBounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export function isTrailingFrameMark(
  previous: GlyphBounds,
  last: GlyphBounds,
  width: number,
  height: number,
): boolean {
  // The beveled frame can produce a white component with a dark outline, just like a digit.
  // Real adjacent digits share a baseline and have a gap between their white shapes.
  const atFrame =
    last.left >= width * 0.85 || (last.left <= previous.right && last.right >= width * 0.94);
  if (!atFrame) return false;
  const alignmentTolerance = Math.max(2, height * 0.04);
  return (
    last.left - previous.right <= Math.max(1, width * 0.025) ||
    Math.abs(last.bottom - previous.bottom) > alignmentTolerance ||
    Math.abs(last.top - previous.top) > alignmentTolerance
  );
}

export function isLeadingNonDigit(
  first: GlyphBounds,
  second: GlyphBounds,
  third: GlyphBounds,
  height: number,
): boolean {
  const tolerance = Math.max(2, height * 0.04);
  // Two aligned digits establish the baseline. Highlights from the food
  // can be mistaken for a leading digit even when they sit above it.
  return (
    Math.abs(second.top - third.top) <= tolerance &&
    Math.abs(second.bottom - third.bottom) <= tolerance &&
    second.left > first.right &&
    second.left - first.right <= third.left - second.right &&
    second.bottom - first.bottom > tolerance
  );
}

function readQuantity(image: ImageData, tileHeight: number) {
  const { width, height, data } = image;
  const leftEdge = Math.round(width * 0.3);
  const topEdge = Math.round(tileHeight * 0.62);
  const mask = new Uint8Array(width * height);
  for (let y = topEdge; y < height; y++) {
    for (let x = leftEdge; x < width; x++) {
      const index = (y * width + x) * 4;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      if (
        Math.min(red, green, blue) <= 155 ||
        Math.max(red, green, blue) - Math.min(red, green, blue) >= 54
      )
        continue;
      for (
        let nearY = Math.max(topEdge, y - 3);
        nearY <= Math.min(height - 1, y + 3) && !mask[index / 4];
        nearY++
      ) {
        for (let nearX = Math.max(leftEdge, x - 3); nearX <= Math.min(width - 1, x + 3); nearX++) {
          const nearIndex = (nearY * width + nearX) * 4;
          if (Math.max(data[nearIndex], data[nearIndex + 1], data[nearIndex + 2]) >= 75) continue;
          mask[index / 4] = 1;
          break;
        }
      }
    }
  }

  const glyphs: (GlyphBounds & { digit: string; uncertain: boolean })[] = [];
  for (let index = topEdge * width; index < mask.length; index++) {
    if (!mask[index]) continue;
    const points = [index];
    mask[index] = 0;
    let left = index % width;
    let right = left;
    let top = Math.floor(index / width);
    let bottom = top;
    for (const point of points) {
      const x = point % width;
      const y = Math.floor(point / width);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      for (let nextY = Math.max(topEdge, y - 1); nextY <= Math.min(height - 1, y + 1); nextY++) {
        for (let nextX = Math.max(leftEdge, x - 1); nextX <= Math.min(width - 1, x + 1); nextX++) {
          const next = nextY * width + nextX;
          if (!mask[next]) continue;
          mask[next] = 0;
          points.push(next);
        }
      }
    }
    const shapeWidth = right - left + 1;
    const shapeHeight = bottom - top + 1;
    if (
      shapeHeight < tileHeight * 0.14 ||
      shapeHeight > tileHeight * 0.28 ||
      bottom < tileHeight * 0.87 ||
      points.length < 12 ||
      (left >= width * 0.87 && shapeWidth < width * 0.08)
    )
      continue;

    const original = context(shapeWidth, shapeHeight);
    original.fillStyle = '#fff';
    for (const point of points) {
      original.fillRect((point % width) - left, Math.floor(point / width) - top, 1, 1);
    }
    const normalized = context(glyphWidth, glyphHeight);
    normalized.drawImage(original.canvas, 0, 0, glyphWidth, glyphHeight);
    const glyph = normalized.getImageData(0, 0, glyphWidth, glyphHeight).data;
    const ranks = digitTemplates
      .map(({ digit, samples }) => ({
        digit,
        distance: Math.min(
          ...samples.map((sample) => {
            let error = 0;
            for (let pixel = 0; pixel < glyphWidth * glyphHeight; pixel++) {
              const expected = (sample[pixel >> 3] >> (7 - (pixel % 8))) & 1;
              error += Math.abs(expected - glyph[pixel * 4 + 3] / 255);
            }
            return error / (glyphWidth * glyphHeight);
          }),
        ),
      }))
      .sort((a, b) => a.distance - b.distance);
    glyphs.push({
      left,
      right,
      top,
      bottom,
      digit: ranks[0].digit,
      uncertain: ranks[0].distance > 0.19 || ranks[1].distance - ranks[0].distance < 0.04,
    });
  }
  glyphs.sort((a, b) => a.left - b.left);
  // The upright and lower bevel can be separate components. Check again
  // after removing the rightmost one, since it can hide another frame mark.
  while (glyphs.length > 1) {
    const last = glyphs[glyphs.length - 1];
    const previous = glyphs[glyphs.length - 2];
    if (!isTrailingFrameMark(previous, last, width, height)) break;
    glyphs.pop();
  }
  if (
    glyphs.length === 3 &&
    glyphs[0].uncertain &&
    isLeadingNonDigit(glyphs[0], glyphs[1], glyphs[2], height)
  ) {
    glyphs.shift();
  }
  if (!glyphs.length || glyphs.length > 3) return { quantity: null, uncertain: true };
  const quantity = Number(glyphs.map(({ digit }) => digit).join(''));
  return { quantity, uncertain: !quantity || glyphs.some((glyph) => glyph.uncertain) };
}

export function readScreenshotTile(
  tile: OffscreenCanvas,
  quantityPixels: ImageData,
  templates: readonly IconTemplate[],
) {
  const context = tile.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  const pixels = context.getImageData(0, 0, tile.width, tile.height);
  const quality = readQuality(pixels);
  const family = readFamily(tile, quality.quality, templates);
  const amount = readQuantity(quantityPixels, tile.height);
  const crystalWithBronze =
    family.family.startsWith('gratitude-crystal-') && quality.quality === 'bronze';
  const tier = crystalWithBronze ? readQuality(pixels, false).quality : quality.quality;
  const id = `${family.family}-${tier}`;
  const foodId: FairyFoodId | null = fairyFoods.find((food) => food.id === id)?.id ?? null;
  return {
    foodId,
    quantity: amount.quantity,
    needsReview:
      !foodId || crystalWithBronze || quality.uncertain || family.uncertain || amount.uncertain,
  };
}

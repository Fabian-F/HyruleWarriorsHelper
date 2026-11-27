export interface TileBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface GridAnchor extends TileBounds {
  readonly score: number;
  readonly pitchX: number;
  readonly pitchY: number;
}

function borderContrast(image: ImageData) {
  const { width, height, data } = image;
  const light = new Uint8Array(width * height);
  const gutter = new Uint8Array(light.length);
  const horizontal = new Uint32Array(light.length);
  const vertical = new Uint32Array(light.length);
  for (let index = 0; index < light.length; index++) {
    const red = data[index * 4];
    const green = data[index * 4 + 1];
    const blue = data[index * 4 + 2];
    light[index] = Math.round(0.299 * red + 0.587 * green + 0.114 * blue);
    gutter[index] = Number(red > 205 && green > 185 && blue > 125 && red - blue > 15);
  }
  for (let y = 0; y < height; y++) {
    const above = Math.max(0, y - 1) * width;
    const below = Math.min(height - 1, y + 1) * width;
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      rowSum += Math.abs(light[above + x] - light[below + x]);
      horizontal[index] = rowSum;
      const left = index - Number(x > 0);
      const right = index + Number(x < width - 1);
      vertical[index] = (y ? vertical[index - width] : 0) + Math.abs(light[right] - light[left]);
    }
  }
  return { horizontal, vertical, gutter };
}

export function findFairyTiles(image: ImageData): TileBounds[] {
  const { width, height } = image;
  const { horizontal, vertical, gutter } = borderContrast(image);
  const scores = new Float32Array(width * height);

  function scoreBorders(tileWidth: number, tileHeight: number): void {
    const xStart = Math.round(tileWidth * 0.23) - 1;
    const xEnd = Math.round(tileWidth * 0.7) - 1;
    const yStart = (Math.round(tileHeight * 0.23) - 1) * width;
    const yEnd = (Math.round(tileHeight * 0.7) - 1) * width;
    const rowOffset = (tileHeight - 1) * width;
    const columnOffset = tileWidth - 1;
    for (let y = 0; y <= height - tileHeight; y++) {
      for (let x = 0; x <= width - tileWidth; x++) {
        const index = y * width + x;
        const bottomIndex = index + rowOffset;
        const rightIndex = index + columnOffset;
        const top = (horizontal[index + xEnd] - horizontal[index + xStart]) / (xEnd - xStart);
        const bottom =
          (horizontal[bottomIndex + xEnd] - horizontal[bottomIndex + xStart]) / (xEnd - xStart);
        const left =
          ((vertical[index + yEnd] - vertical[index + yStart]) * width) / (yEnd - yStart);
        const right =
          ((vertical[rightIndex + yEnd] - vertical[rightIndex + yStart]) * width) / (yEnd - yStart);
        const corners =
          gutter[index] +
          gutter[bottomIndex] +
          gutter[rightIndex] +
          gutter[bottomIndex + columnOffset];
        scores[index] =
          ((top + bottom + left + right - Math.max(top, bottom, left, right)) * (corners + 1)) / 15;
      }
    }
  }

  let anchor: GridAnchor | undefined;
  let best = 180;
  for (
    let tileWidth = Math.max(28, Math.round(width * 0.036));
    tileWidth <= Math.min(100, Math.floor(width / 4));
    tileWidth++
  ) {
    for (const tileHeight of new Set(
      [0.93, 0.97, 1, 1.03].map((ratio) => Math.round(tileWidth * ratio)),
    )) {
      if (tileHeight > height) continue;
      scoreBorders(tileWidth, tileHeight);
      const pitchX = Math.round(tileWidth * 1.1);
      const pitchY = Math.round(tileHeight * 1.09);
      const lastY = height - tileHeight;
      // A real row repeats four borders. Neighboring rows add support when present.
      for (let step = pitchX - 2; step <= pitchX + 2; step++) {
        const lastX = width - tileWidth - 3 * step;
        for (let y = 0; y <= lastY; y++) {
          for (let x = 0; x <= lastX; x++) {
            const index = y * width + x;
            const run =
              scores[index] +
              scores[index + step] +
              scores[index + 2 * step] +
              scores[index + 3 * step];
            if (run < Math.max(100, best * 0.36)) continue;
            for (let rowStep = pitchY - 2; rowStep <= pitchY + 2; rowStep++) {
              let score = run;
              for (let row = 1; row <= 3 && y + row * rowStep <= lastY; row++) {
                const next = index + row * rowStep * width;
                score += (scores[next] + scores[next + step]) * (row === 1 ? 1 : 0.5);
              }
              if (score <= best) continue;
              best = score;
              anchor = {
                x,
                y,
                width: tileWidth,
                height: tileHeight,
                pitchX: step,
                pitchY: rowStep,
                score,
              };
            }
          }
        }
      }
    }
  }
  if (!anchor) return [];

  scoreBorders(anchor.width, anchor.height);
  const candidates: { row: number; column: number; score: number; tile: TileBounds }[] = [];
  for (let row = -5; row <= 5; row++) {
    for (let column = -5; column <= 5; column++) {
      const nearX = anchor.x + column * anchor.pitchX;
      const nearY = anchor.y + row * anchor.pitchY;
      const radius = Math.min(4, 2 + Math.max(Math.abs(row), Math.abs(column)));
      let strength = Math.max(8, (anchor.score / 6) * 0.31);
      let tile: TileBounds | undefined;
      for (
        let y = Math.max(0, nearY - radius);
        y <= Math.min(height - anchor.height, nearY + radius);
        y++
      ) {
        for (
          let x = Math.max(0, nearX - radius);
          x <= Math.min(width - anchor.width, nearX + radius);
          x++
        ) {
          const score = scores[y * width + x];
          if (score <= strength) continue;
          strength = score;
          tile = { x, y, width: anchor.width, height: anchor.height };
        }
      }
      if (tile) candidates.push({ row, column, score: strength, tile });
    }
  }
  let tiles: TileBounds[] = [];
  let bestWindow = 0;
  for (let row = -5; row <= 0; row++) {
    for (let column = -5; column <= 0; column++) {
      const window = candidates.filter(
        (candidate) =>
          candidate.row >= row &&
          candidate.row < row + 6 &&
          candidate.column >= column &&
          candidate.column < column + 6,
      );
      const score = window.reduce((sum, candidate) => sum + candidate.score, 0);
      if (score <= bestWindow) continue;
      bestWindow = score;
      tiles = window.map((candidate) => candidate.tile);
    }
  }
  return tiles.length >= 4 ? tiles : [];
}

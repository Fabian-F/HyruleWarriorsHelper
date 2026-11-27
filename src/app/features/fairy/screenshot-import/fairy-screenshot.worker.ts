import { findFairyTiles } from './fairy-screenshot-grid';
import { loadScreenshotIcons, readScreenshotTile } from './fairy-screenshot-recognition';
import type {
  ScreenshotRequest,
  ScreenshotResponse,
  ScreenshotTile,
} from './fairy-screenshot.model';

const worker = self as unknown as DedicatedWorkerGlobalScope;
const send = (message: ScreenshotResponse) => worker.postMessage(message);

worker.onmessage = async ({ data }: MessageEvent<ScreenshotRequest>) => {
  try {
    const templates = await loadScreenshotIcons(data.assetBase);
    for (const file of data.files) {
      try {
        const image = await createImageBitmap(file);
        const tiles: ScreenshotTile[] = [];
        try {
          const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
          const canvas = new OffscreenCanvas(
            Math.max(1, Math.round(image.width * scale)),
            Math.max(1, Math.round(image.height * scale)),
          );
          const context = canvas.getContext('2d', { willReadFrequently: true });
          if (!context) throw new Error('Canvas is unavailable');
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const bounds = findFairyTiles(context.getImageData(0, 0, canvas.width, canvas.height));
          for (const { x, y, width, height } of bounds) {
            const tile = new OffscreenCanvas(width, height);
            const tileContext = tile.getContext('2d', { willReadFrequently: true });
            if (!tileContext) throw new Error('Canvas is unavailable');
            tileContext.drawImage(canvas, x, y, width, height, 0, 0, width, height);
            // The detected border can land a few pixels above the printed baseline.
            const quantityHeight = Math.min(canvas.height - y, height + Math.ceil(height * 0.05));
            const quantityPixels = context.getImageData(x, y, width, quantityHeight);
            tiles.push({
              ...readScreenshotTile(tile, quantityPixels, templates),
              preview: await tile.convertToBlob(),
            });
          }
        } finally {
          image.close();
        }
        send(
          tiles.length
            ? { kind: 'image', name: file.name, tiles }
            : { kind: 'failed', name: file.name },
        );
      } catch {
        send({ kind: 'failed', name: file.name });
      }
    }
    send({ kind: 'done' });
  } catch {
    send({ kind: 'error' });
  }
};

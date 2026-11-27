import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';

export interface ScreenshotStock {
  readonly foodId: FairyFoodId;
  readonly quantity: number;
}

export interface ScreenshotTile {
  readonly foodId: FairyFoodId | null;
  readonly quantity: number | null;
  readonly needsReview: boolean;
  readonly preview: Blob;
}

export interface ScreenshotRequest {
  readonly files: readonly File[];
  readonly assetBase: string;
}

export type ScreenshotResponse =
  | { readonly kind: 'image'; readonly name: string; readonly tiles: readonly ScreenshotTile[] }
  | { readonly kind: 'failed'; readonly name: string }
  | { readonly kind: 'done' }
  | { readonly kind: 'error' };

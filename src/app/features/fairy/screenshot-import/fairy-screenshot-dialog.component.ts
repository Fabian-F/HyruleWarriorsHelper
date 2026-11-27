import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { fairyFoods } from '../../../../data/fairy/foods';
import {
  FAIRY_FOOD_QUALITIES,
  type FairyFoodQuality,
} from '../../../../domain/fairy/fairy-catalog.model';
import { fairyFoodFamily } from '../../../../domain/fairy/fairy-food-sources';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type {
  ScreenshotRequest,
  ScreenshotResponse,
  ScreenshotStock,
} from './fairy-screenshot.model';

interface ReviewTile {
  readonly key: number;
  readonly name: string;
  readonly preview: string;
  readonly additionalPreviews: readonly { name: string; preview: string }[];
  readonly family: string | null;
  readonly quality: FairyFoodQuality | null;
  readonly quantity: number | null;
  readonly needsReview: boolean;
}

const foodsById = new Map<string, (typeof fairyFoods)[number]>(
  fairyFoods.map((food) => [food.id, food]),
);

function isCrystalFamily(family: string | null): boolean {
  return family?.startsWith('gratitude-crystal-') ?? false;
}

function foodIdFor(row: ReviewTile): FairyFoodId | null {
  if (!row.family || !row.quality) return null;
  return foodsById.get(`${row.family}-${row.quality}`)?.id ?? null;
}

function stockFor(row: ReviewTile): ScreenshotStock | null {
  const foodId = foodIdFor(row);
  const quantity = row.quantity;
  return foodId && quantity !== null && Number.isSafeInteger(quantity) && quantity >= 0
    ? { foodId, quantity }
    : null;
}

function mergeMatchingRows(rows: readonly ReviewTile[]): ReviewTile[] {
  const merged: ReviewTile[] = [];
  const positions = new Map<string, number>();
  for (const row of rows) {
    const stock = stockFor(row);
    const match = stock && `${stock.foodId}:${stock.quantity}`;
    const position = match ? positions.get(match) : undefined;
    if (position === undefined) {
      if (match) positions.set(match, merged.length);
      merged.push(row);
      continue;
    }
    const first = merged[position];
    merged[position] = {
      ...first,
      needsReview: first.needsReview && row.needsReview,
      additionalPreviews: [
        ...first.additionalPreviews,
        { name: row.name, preview: row.preview },
        ...row.additionalPreviews,
      ],
    };
  }
  return merged;
}

@Component({
  selector: 'hwh-fairy-screenshot-dialog',
  imports: [FormsModule, IconComponent, NumberInputComponent],
  templateUrl: './fairy-screenshot-dialog.component.html',
  styleUrl: './fairy-screenshot-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FairyScreenshotDialogComponent {
  readonly disabled = input(false);
  readonly currentQuantities = input<Readonly<Partial<Record<FairyFoodId, number | null>>>>({});
  readonly allowCrystals = input(false);
  readonly enableCrystals = output<void>();
  readonly imported = output<readonly ScreenshotStock[]>();
  readonly families = fairyFoods
    .filter((food) =>
      food.kind === 'food' ? food.quality === 'bronze' : food.quality === 'silver',
    )
    .map((food) => ({
      id: fairyFoodFamily(food.id),
      name: food.kind === 'food' ? food.name : `${food.name} (${food.personalityElement})`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  readonly foodIdFor = foodIdFor;
  readonly files = signal<readonly File[]>([]);
  readonly failed = signal<readonly { key: number; name: string; preview: string | null }[]>([]);
  readonly stage = signal<'select' | 'reading' | 'review'>('select');
  readonly processed = signal(0);
  readonly error = signal('');
  readonly status = signal('');
  private readonly rows = signal<readonly ReviewTile[]>([]);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly previewUrls: string[] = [];
  private worker: Worker | null = null;
  private nextKey = 0;

  readonly crystalsBlocked = computed(
    () => !this.allowCrystals() && this.rows().some((row) => isCrystalFamily(row.family)),
  );

  readonly conflicts = computed(() => {
    const amounts = new Map<FairyFoodId, number>();
    const conflicting = new Set<FairyFoodId>();
    for (const row of this.rows()) {
      const stock = stockFor(row);
      if (!stock) continue;
      const previous = amounts.get(stock.foodId);
      if (previous !== undefined && previous !== stock.quantity) conflicting.add(stock.foodId);
      amounts.set(stock.foodId, stock.quantity);
    }
    return conflicting;
  });

  readonly reviewRows = computed(() =>
    this.rows().filter((row) => {
      const stock = stockFor(row);
      return row.needsReview || !stock || this.conflicts().has(stock.foodId);
    }),
  );

  readonly accepted = computed(() => {
    const accepted = new Map<FairyFoodId, ScreenshotStock>();
    for (const row of this.rows()) {
      const stock = stockFor(row);
      if (!row.needsReview && stock && !this.conflicts().has(stock.foodId)) {
        accepted.set(stock.foodId, stock);
      }
    }
    return [...accepted.values()];
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearResults());
  }

  open(): void {
    this.status.set('');
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.back();
    this.files.set([]);
    this.dialog().nativeElement.close();
  }

  choose(input: HTMLInputElement): void {
    this.files.set(Array.from(input.files ?? []));
    this.error.set('');
  }

  start(): void {
    if (!this.files().length || this.stage() !== 'select') return;
    this.clearResults();
    this.error.set('');
    this.stage.set('reading');

    try {
      const worker = new Worker(new URL('./fairy-screenshot.worker', import.meta.url), {
        type: 'module',
      });
      this.worker = worker;
      const fail = () => {
        if (worker !== this.worker) return;
        this.back();
        this.error.set('Screenshot analysis could not start. Try again or enter stock manually.');
      };
      worker.onerror = fail;
      worker.onmessageerror = fail;
      worker.onmessage = ({ data }: MessageEvent<ScreenshotResponse>) => {
        if (worker !== this.worker) return;
        switch (data.kind) {
          case 'image': {
            const rows = data.tiles.map(({ preview, foodId, ...tile }) => {
              const food = foodId ? foodsById.get(foodId) : undefined;
              return {
                ...tile,
                family: food ? fairyFoodFamily(food.id) : null,
                quality: food?.quality ?? null,
                name: data.name,
                preview: this.createPreview(preview),
                additionalPreviews: [],
                key: this.nextKey++,
              };
            });
            this.rows.update((current) => [...current, ...rows]);
            this.processed.update((count) => count + 1);
            break;
          }
          case 'failed': {
            const file = this.files()[this.processed()];
            const preview = file && this.createPreview(file);
            this.failed.update((current) => [
              ...current,
              { key: this.nextKey++, name: data.name, preview: preview ?? null },
            ]);
            this.processed.update((count) => count + 1);
            break;
          }
          case 'done':
            this.stopWorker();
            this.rows.update(mergeMatchingRows);
            this.stage.set('review');
            this.apply();
            break;
          case 'error':
            fail();
            break;
        }
      };
      const request: ScreenshotRequest = {
        files: this.files(),
        assetBase: new URL('assets/fairy-food/', this.dialog().nativeElement.baseURI).href,
      };
      worker.postMessage(request);
    } catch {
      this.back();
      this.error.set('Screenshot analysis is unavailable in this browser.');
    }
  }

  qualitiesFor(family: string | null): readonly FairyFoodQuality[] {
    return isCrystalFamily(family) ? ['silver', 'gold'] : FAIRY_FOOD_QUALITIES;
  }

  edit(
    row: ReviewTile,
    changes: Partial<Pick<ReviewTile, 'family' | 'quality' | 'quantity'>>,
  ): void {
    this.rows.update((rows) =>
      rows.map((entry) => {
        if (entry.key !== row.key) return entry;
        const edited = { ...entry, ...changes, needsReview: true };
        return isCrystalFamily(edited.family) && edited.quality === 'bronze'
          ? { ...edited, quality: null }
          : edited;
      }),
    );
  }

  canConfirm(row: ReviewTile): boolean {
    return stockFor(row) !== null;
  }

  confirm(row: ReviewTile): void {
    const selected = stockFor(row);
    if (!selected) return;
    this.rows.update((rows) =>
      mergeMatchingRows(
        rows
          .filter((entry) => {
            const stock = stockFor(entry);
            return (
              !stock || stock.foodId !== selected.foodId || stock.quantity === selected.quantity
            );
          })
          .map((entry) => (entry.key === row.key ? { ...entry, needsReview: false } : entry)),
      ),
    );
  }

  skip(row: ReviewTile): void {
    this.rows.update((rows) => rows.filter((entry) => entry.key !== row.key));
  }

  skipImage(key: number): void {
    this.failed.update((images) => images.filter((image) => image.key !== key));
  }

  skipCrystals(): void {
    this.rows.update((rows) => rows.filter((row) => !isCrystalFamily(row.family)));
  }

  apply(): void {
    const stock = this.accepted();
    if (
      this.disabled() ||
      this.stage() !== 'review' ||
      this.crystalsBlocked() ||
      this.failed().length ||
      this.reviewRows().length ||
      !stock.length
    )
      return;
    this.imported.emit(stock);
    this.status.set(
      `Imported ${stock.length} inventory ${stock.length === 1 ? 'amount' : 'amounts'}.`,
    );
    this.close();
  }

  private back(): void {
    this.clearResults();
    this.error.set('');
    this.stage.set('select');
  }

  private createPreview(blob: Blob): string {
    const url = URL.createObjectURL(blob);
    this.previewUrls.push(url);
    return url;
  }

  private clearResults(): void {
    this.stopWorker();
    for (const url of this.previewUrls.splice(0)) URL.revokeObjectURL(url);
    this.rows.set([]);
    this.failed.set([]);
    this.processed.set(0);
    this.nextKey = 0;
  }

  private stopWorker(): void {
    this.worker?.terminate();
    this.worker = null;
  }
}

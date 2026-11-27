import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FairyScreenshotDialogComponent } from './fairy-screenshot-dialog.component';
import type { ScreenshotResponse, ScreenshotTile } from './fairy-screenshot.model';

function setup() {
  let receive: (message: ScreenshotResponse) => void;
  vi.stubGlobal(
    'Worker',
    class {
      onmessage?: (event: MessageEvent<ScreenshotResponse>) => void;
      constructor() {
        receive = (data) => this.onmessage?.(new MessageEvent('message', { data }));
      }
      postMessage() {}
      terminate() {}
    },
  );
  vi.stubGlobal(
    'URL',
    class extends URL {
      static override createObjectURL = vi.fn(() => 'blob:preview');
      static override revokeObjectURL = vi.fn();
    },
  );
  const fixture = TestBed.createComponent(FairyScreenshotDialogComponent);
  fixture.detectChanges();
  const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
  dialog.showModal = vi.fn();
  dialog.close = vi.fn();
  const model = fixture.componentInstance;
  const applied = vi.fn();
  model.imported.subscribe(applied);
  model.open();
  Object.defineProperty(fixture.nativeElement.querySelector('input[type=file]'), 'files', {
    value: [new File(['screenshot'], 'stock.png')],
  });
  const root = fixture.nativeElement as HTMLElement;
  root.querySelector<HTMLInputElement>('input[type=file]')!.dispatchEvent(new Event('change'));
  model.start();
  return {
    fixture,
    model,
    dialog,
    applied,
    send: (...tiles: Omit<ScreenshotTile, 'preview'>[]) => {
      receive({
        kind: 'image',
        name: 'stock.png',
        tiles: tiles.map((tile) => ({ ...tile, preview: new Blob() })),
      });
      receive({ kind: 'done' });
    },
  };
}

describe('Fairy screenshot import dialog', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('applies matching entries once and closes without a review step', () => {
    const { send, dialog, applied } = setup();
    const carrot = { foodId: 'carrot-gold', quantity: 7, needsReview: false } as const;
    send(carrot, carrot);
    expect(applied).toHaveBeenCalledExactlyOnceWith([{ foodId: 'carrot-gold', quantity: 7 }]);
    expect(dialog.close).toHaveBeenCalledOnce();
  });

  it('uses a definite match without asking to review its uncertain duplicate', () => {
    const { send, applied } = setup();
    send(
      { foodId: 'carrot-gold', quantity: 7, needsReview: true },
      { foodId: 'carrot-gold', quantity: 7, needsReview: false },
    );
    expect(applied).toHaveBeenCalledExactlyOnceWith([{ foodId: 'carrot-gold', quantity: 7 }]);
  });

  it('shows matching uncertain tiles as a single entry with both previews', () => {
    const { model, send, applied } = setup();
    const tile = { foodId: 'carrot-gold', quantity: 7, needsReview: true } as const;
    send(tile, tile);
    expect(model.reviewRows()).toHaveLength(1);
    expect(model.reviewRows()[0].additionalPreviews).toHaveLength(1);
    expect(applied).not.toHaveBeenCalled();
    model.skip(model.reviewRows()[0]);
    expect(model.reviewRows()).toHaveLength(0);
    expect(model.accepted()).toHaveLength(0);
  });

  it('waits for crystal permission and allows the user to enable it in the dialog', () => {
    const { fixture, model, send, applied } = setup();
    const enabled = vi.fn(() => fixture.componentRef.setInput('allowCrystals', true));
    model.enableCrystals.subscribe(enabled);
    send({ foodId: 'gratitude-crystal-fire-gold', quantity: 3, needsReview: false });
    fixture.detectChanges();
    expect(model.crystalsBlocked()).toBe(true);
    expect(applied).not.toHaveBeenCalled();
    const buttons = fixture.nativeElement.querySelectorAll(
      '.crystal-notice button',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    fixture.detectChanges();
    expect(enabled).toHaveBeenCalledOnce();
    expect(model.crystalsBlocked()).toBe(false);
    model.apply();
    expect(applied).toHaveBeenCalledExactlyOnceWith([
      { foodId: 'gratitude-crystal-fire-gold', quantity: 3 },
    ]);
  });

  it('can skip crystals and import other detected food', () => {
    const { model, send, applied } = setup();
    send(
      { foodId: 'gratitude-crystal-water-silver', quantity: 4, needsReview: false },
      { foodId: 'carrot-gold', quantity: 7, needsReview: false },
    );
    model.skipCrystals();
    model.apply();
    expect(applied).toHaveBeenCalledExactlyOnceWith([{ foodId: 'carrot-gold', quantity: 7 }]);
  });

  it('keeps the dialog open until conflicts and uncertain entries are resolved', () => {
    const { model, send, applied } = setup();
    send(
      { foodId: 'carrot-gold', quantity: 7, needsReview: false },
      { foodId: 'carrot-gold', quantity: 10, needsReview: false },
      { foodId: null, quantity: null, needsReview: true },
    );
    expect(model.reviewRows()).toHaveLength(3);
    expect(applied).not.toHaveBeenCalled();
    model.confirm(model.reviewRows()[1]);
    model.edit(model.reviewRows()[0], { family: 'pumpkin', quantity: 2 });
    expect(model.canConfirm(model.reviewRows()[0])).toBe(false);
    model.edit(model.reviewRows()[0], { quality: 'bronze' });
    model.confirm(model.reviewRows()[0]);
    model.apply();
    expect(applied).toHaveBeenCalledExactlyOnceWith([
      { foodId: 'carrot-gold', quantity: 10 },
      { foodId: 'pumpkin-bronze', quantity: 2 },
    ]);
  });
});

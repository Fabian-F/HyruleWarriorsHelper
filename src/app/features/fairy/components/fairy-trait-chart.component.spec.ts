import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { FairyTraitChartComponent } from './fairy-trait-chart.component';
import { FAIRY_TRAITS } from '../../../../domain/fairy/fairy-personality';

function setup() {
  const fixture = TestBed.createComponent(FairyTraitChartComponent);
  fixture.componentRef.setInput(
    'traits',
    FAIRY_TRAITS.slice(0, 5).map((trait) => ({ trait, value: 100 })),
  );
  fixture.componentRef.setInput('order', FAIRY_TRAITS);
  fixture.detectChanges();
  return fixture;
}
it('fills exact values and leaves the polygon absent for unknown values and bounds', () => {
  const fixture = setup();
  expect(fixture.nativeElement.querySelector('polygon.shape')).not.toBeNull();
  fixture.componentRef.setInput(
    'traits',
    FAIRY_TRAITS.slice(0, 5).map((trait, index) => ({
      trait,
      value: index === 0 ? null : 100,
      ...(index === 0 ? { minimum: 50 } : {}),
    })),
  );
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('polygon.shape')).toBeNull();
  expect(fixture.nativeElement.querySelector('circle.bound')).not.toBeNull();
  expect(fixture.nativeElement.textContent).toContain('>= 50');
});
it('moves traits in the list and swaps chart labels without changing values', () => {
  const fixture = setup();
  const c = fixture.componentInstance;
  const emit = vi.spyOn(c.orderChange, 'emit');
  fixture.nativeElement.querySelector('button[aria-label="Move aspiring clockwise"]').click();
  expect(emit).toHaveBeenLastCalledWith(['dizzy', 'aspiring', 'eager', 'friendly', 'relaxed']);
  const transfer = { setData: vi.fn(), setDragImage: vi.fn() };
  c.startDrag({ dataTransfer: transfer } as unknown as DragEvent, 1);
  c.previewList({ preventDefault: vi.fn() } as unknown as DragEvent, 4);
  fixture.detectChanges();
  const rows = fixture.nativeElement.querySelectorAll('.trait-row');
  expect(transfer.setDragImage).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), 0, 0);
  expect(rows[1].style.transform).toBe('translateY(300%)');
  for (const index of [2, 3, 4]) {
    expect(rows[index].style.transform).toBe('translateY(-100%)');
  }
  expect(emit).toHaveBeenCalledTimes(1);
  c.drop({ preventDefault: vi.fn() } as unknown as DragEvent, 4);
  expect(emit).toHaveBeenLastCalledWith(['aspiring', 'eager', 'friendly', 'relaxed', 'dizzy']);
  const svg = fixture.nativeElement.querySelector('svg');
  vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 480,
    bottom: 480,
    width: 480,
    height: 480,
  } as DOMRect);
  c.startPointer(
    {
      button: 0,
      preventDefault: vi.fn(),
      currentTarget: svg,
      pointerId: 1,
    } as unknown as PointerEvent,
    0,
  );
  const target = c.point(2, 255, 198);
  const pointer = {
    currentTarget: svg,
    clientX: target.x,
    clientY: target.y,
  } as unknown as PointerEvent;
  c.previewChart(pointer);
  fixture.detectChanges();
  expect(svg.querySelectorAll('.swap-preview')).toHaveLength(2);
  expect(emit).toHaveBeenCalledTimes(2);
  c.chartDrop(pointer);
  expect(emit).toHaveBeenLastCalledWith(['eager', 'dizzy', 'aspiring', 'friendly', 'relaxed']);
  expect(c.traits().every((entry) => entry.value === 100)).toBe(true);
});

it('animates the dragged row to its final position when dropped before the preview settles', () => {
  const fixture = setup();
  const c = fixture.componentInstance;
  c.orderChange.subscribe((order) => fixture.componentRef.setInput('order', order));
  const list = fixture.nativeElement.querySelector('ol') as HTMLOListElement;
  const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
  const labels = Array.from(svg.querySelectorAll<SVGGElement>('.axis-label'));
  const draggedLabel = labels[1];
  expect(draggedLabel.style.transform).toBe(c.labelTransform(1));
  const row = list.children[1].querySelector<HTMLElement>('.trait-row')!;
  const animate = vi.fn();
  Object.defineProperty(row, 'animate', { value: animate });
  vi.spyOn(row, 'getBoundingClientRect')
    .mockReturnValueOnce({ top: 80 } as DOMRect)
    .mockReturnValue({ top: 240 } as DOMRect);

  c.startDrag({ dataTransfer: null } as DragEvent, 1);
  c.drop({ currentTarget: list.children[4], preventDefault: vi.fn() } as unknown as DragEvent, 4);
  fixture.detectChanges();

  expect(list.children[4].querySelector('.trait-row')).toBe(row);
  expect(Array.from(svg.querySelectorAll('.axis-label'))).toEqual(labels);
  expect(svg.querySelectorAll('.axis-label')[1]).toBe(draggedLabel);
  expect(draggedLabel.style.transform).toBe(c.labelTransform(4));
  expect(animate).toHaveBeenCalledWith(
    expect.objectContaining({ transform: ['translateY(-160px)', 'translateY(0)'] }),
    expect.objectContaining({ duration: 160 }),
  );
});

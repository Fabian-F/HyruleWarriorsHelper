import { IconComponent } from '../../../shared/components/icon/icon.component';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';
import {
  fairyChartPoint,
  moveFairyTrait,
  orderFairyTraits,
} from '../../../../domain/fairy/fairy-chart';
import type { ActiveFairyTrait, FairyTrait } from '../../../../domain/fairy/fairy-personality';

@Component({
  selector: 'hwh-fairy-trait-chart',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chart-layout">
      <figure>
        <svg
          viewBox="0 0 480 480"
          role="img"
          aria-label="Personality chart. Fixed scale 0 to 255, clockwise from the top."
          (pointermove)="previewChart($event)"
          (lostpointercapture)="cancelDrag()"
          (pointerup)="chartDrop($event)"
          (pointercancel)="cancelDrag()"
        >
          @for (level of [51, 102, 153, 204, 255]; track level) {
            <polygon class="grid" [attr.points]="ring(level)" />
          }
          @for (entry of chartEntries(); track entry.trait) {
            @let i = axes().indexOf(entry);
            @let position = chartPosition(i);
            <line
              class="axis"
              x1="240"
              y1="240"
              [attr.x2]="point(i, 255).x"
              [attr.y2]="point(i, 255).y"
            />
            @if (entry.value !== null && entry.value >= 0 && entry.value <= 255) {
              <circle
                class="value"
                [attr.cx]="point(position, entry.value).x"
                [attr.cy]="point(position, entry.value).y"
                r="4"
              />
            } @else if (entry.minimum !== undefined) {
              <circle
                class="bound"
                [attr.cx]="point(position, entry.minimum).x"
                [attr.cy]="point(position, entry.minimum).y"
                r="6"
              />
            }
            <g
              class="axis-label"
              [class.swap-preview]="position !== i"
              [style.transform]="labelTransform(position)"
              (pointerdown)="startPointer($event, i)"
            >
              <rect x="-58" y="-22" width="116" height="50" rx="8" />
              <text y="-2" text-anchor="middle">{{ entry.trait }}</text>
              <text class="label-value" y="18" text-anchor="middle">
                {{ valueLabel(entry) }}
              </text>
            </g>
          }
          @if (filled()) {
            <polygon class="shape" [attr.points]="filled()" />
          }
        </svg>
        @if (!filled()) {
          <figcaption>
            No filled area until all five values are known. Hollow points mark lower bounds; unknown
            values are not plotted.
          </figcaption>
        }
      </figure>
      <div>
        <h3>Trait display order</h3>
        <p>
          Drag a chart label onto another to swap their positions. Drag a row or use the arrow
          buttons to move a trait in the list.
        </p>
        <ol [class.reordering]="dragSource() === 'list'" (dragleave)="leaveList($event)">
          @for (entry of axes(); track entry.trait; let i = $index) {
            <li
              draggable="true"
              [attr.data-trait-index]="i"
              (dragstart)="startDrag($event, i)"
              (dragover)="previewList($event, i)"
              (drop)="drop($event, i)"
              (dragend)="cancelDrag()"
            >
              <div
                class="trait-row"
                [class.dragging]="dragSource() === 'list' && dragged() === i"
                [style.transform]="listTransform(i)"
              >
                <strong>{{ entry.trait }}</strong>
                <span class="reading">{{ valueLabel(entry) }}</span>
                <button
                  type="button"
                  [disabled]="i === 0"
                  [attr.aria-label]="'Move ' + entry.trait + ' counterclockwise'"
                  (click)="move(i, i - 1)"
                >
                  <hwh-icon name="arrow" class="up-arrow" />
                </button>
                <button
                  type="button"
                  [disabled]="i === axes().length - 1"
                  [attr.aria-label]="'Move ' + entry.trait + ' clockwise'"
                  (click)="move(i, i + 1)"
                >
                  <hwh-icon name="arrow" class="down-arrow" />
                </button>
              </div>
            </li>
          } @empty {
            <li>Select five active traits in the state editor to display the chart.</li>
          }
        </ol>
        <p class="status" role="status">{{ announcement() }}</p>
      </div>
    </div>
  `,
  styleUrl: './fairy-trait-chart.component.scss',
})
export class FairyTraitChartComponent {
  private readonly injector = inject(Injector);
  readonly traits = input.required<readonly ActiveFairyTrait[]>();
  readonly order = input.required<readonly FairyTrait[]>();
  readonly orderChange = output<readonly FairyTrait[]>();
  readonly axes = computed(() => orderFairyTraits(this.order(), this.traits()));
  // Keep SVG nodes mounted in a stable order so their transform transitions can run.
  readonly chartEntries = computed(() => orderFairyTraits([], this.traits()));
  readonly dragged = signal<number | null>(null);
  readonly dragSource = signal<'list' | 'chart' | null>(null);
  readonly previewTarget = signal<number | null>(null);
  readonly listPreview = computed(() => {
    const order = this.axes().map((entry) => entry.trait);
    const from = this.dragged();
    const to = this.previewTarget();
    return this.dragSource() === 'list' && from !== null && to !== null
      ? moveFairyTrait(order, from, to)
      : order;
  });
  readonly announcement = signal('');
  readonly point = fairyChartPoint;
  readonly filled = computed(() => {
    const axes = this.axes();
    return axes.length === 5 &&
      axes.every(
        (entry) =>
          entry.value !== null &&
          Number.isInteger(entry.value) &&
          entry.value >= 0 &&
          entry.value <= 255,
      )
      ? axes
          .map((_, i) => {
            const entry = axes[this.chartPosition(i)];
            const p = this.point(i, entry.value!);
            return `${p.x},${p.y}`;
          })
          .join(' ')
      : null;
  });
  ring(value: number): string {
    return [0, 1, 2, 3, 4]
      .map((i) => {
        const p = this.point(i, value);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  }
  valueLabel(entry: ActiveFairyTrait): string {
    return entry.minimum !== undefined
      ? `>= ${entry.minimum}`
      : entry.value === null
        ? 'Unknown'
        : `${entry.value}`;
  }
  move(from: number, to: number): void {
    const order = this.axes().map((entry) => entry.trait);
    const next = moveFairyTrait(order, from, to);
    if (next === order || from === to) return;
    this.orderChange.emit(next);
    this.announcement.set(`${order[from]} moved to position ${to + 1}.`);
  }
  chartPosition(index: number): number {
    const from = this.dragged();
    const to = this.previewTarget();
    if (this.dragSource() !== 'chart' || from === null || to === null) return index;
    if (index === from) return to;
    return index === to ? from : index;
  }
  labelTransform(index: number): string {
    const { x, y } = this.point(index, 255, 198);
    return `translate(${x}px, ${y}px)`;
  }
  listTransform(index: number): string {
    const position = this.listPreview().indexOf(this.axes()[index].trait);
    return `translateY(${(position - index) * 100}%)`;
  }
  previewList(event: DragEvent, index: number): void {
    if (this.dragSource() !== 'list') return;
    event.preventDefault();
    this.previewTarget.set(index);
  }
  leaveList(event: DragEvent): void {
    const list = event.currentTarget as HTMLElement;
    const { left, right, top, bottom } = list.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    ) {
      this.previewTarget.set(null);
    }
  }
  startDrag(event: DragEvent, index: number): void {
    this.dragged.set(index);
    this.dragSource.set('list');
    const transfer = event.dataTransfer;
    if (transfer) {
      transfer.setData('text/plain', this.axes()[index].trait);
      transfer.effectAllowed = 'move';

      // Keep the browser's drag image from covering the animated row.
      const dragImage = document.createElement('canvas');
      dragImage.width = 1;
      dragImage.height = 1;
      transfer.setDragImage(dragImage, 0, 0);
    }
  }
  drop(event: DragEvent, index: number): void {
    event.preventDefault();
    const from = this.dragged();
    if (this.dragSource() === 'list' && from !== null && from !== index) {
      const list = (event.currentTarget as HTMLElement | null)?.parentElement;
      if (list) this.animateListDrop(list, from);
      this.move(from, index);
    }
    this.cancelDrag();
  }
  private animateListDrop(list: HTMLElement, from: number): void {
    if (list.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      return;

    const rows = Array.from(list.querySelectorAll<HTMLElement>('.trait-row'), (row) => ({
      row,
      top: row.getBoundingClientRect().top,
    }));

    afterNextRender(
      {
        earlyRead: () => rows.map(({ row, top }) => top - row.getBoundingClientRect().top),
        write: (offsets) => {
          rows.forEach(({ row }, index) => {
            const offset = offsets[index];
            if (offset !== 0) {
              row.animate?.(
                {
                  transform: [`translateY(${offset}px)`, 'translateY(0)'],
                  zIndex: index === from ? 1 : 0,
                  backgroundColor: 'var(--surface-base)',
                },
                { duration: 160, easing: 'ease-out' },
              );
            }
          });
        },
      },
      { injector: this.injector },
    );
  }
  startPointer(event: PointerEvent, index: number): void {
    if (event.button !== 0) return;
    event.preventDefault();
    this.dragged.set(index);
    this.dragSource.set('chart');
    const svg = (event.currentTarget as Element).closest('svg');
    svg?.setPointerCapture?.(event.pointerId);
  }
  previewChart(event: PointerEvent): void {
    if (this.dragSource() === 'chart') this.previewTarget.set(this.chartTarget(event));
  }
  private chartTarget(event: PointerEvent): number | null {
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    if (
      this.dragSource() === 'chart' &&
      rect.width > 0 &&
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    ) {
      const x = ((event.clientX - rect.left) * 480) / rect.width;
      const y = ((event.clientY - rect.top) * 480) / rect.height;
      const targets = this.axes().map((_, i) => {
        const p = this.point(i, 255, 198);
        return Math.hypot(p.x - x, p.y - y);
      });
      const index = targets.indexOf(Math.min(...targets));
      return index === -1 ? null : index;
    }
    return null;
  }
  chartDrop(event: PointerEvent): void {
    if (this.dragSource() !== 'chart') return;
    const from = this.dragged();
    const to = this.chartTarget(event);
    if (from !== null && to !== null && from !== to) {
      const order = this.axes().map((entry) => entry.trait);
      const trait = order[from];
      order[from] = order[to];
      order[to] = trait;
      this.orderChange.emit(order);
      this.announcement.set(`${trait} moved to position ${to + 1}.`);
    }
    this.cancelDrag();
  }
  cancelDrag(): void {
    this.dragged.set(null);
    this.dragSource.set(null);
    this.previewTarget.set(null);
  }
}

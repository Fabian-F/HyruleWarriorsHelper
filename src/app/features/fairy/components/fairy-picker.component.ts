import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { FormsModule } from '@angular/forms';
import { fairyPresets } from '../../../../data/fairy/presets';
import { mapMetadata } from '../../../../data/maps/map-metadata';
import { TileNotationService } from '../../../core/tile-notation.service';
import { ElementTagComponent } from '../../../shared/components/element-tag/element-tag.component';

@Component({
  selector: 'hwh-fairy-picker',
  imports: [FormsModule, ElementTagComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="choose" aria-haspopup="dialog" (click)="open(picker)">
      Choose fairy
    </button>
    <dialog
      #picker
      aria-labelledby="fairy-picker-heading"
      (pointerdown)="backdropPressed = isOutside($event, picker)"
      (pointercancel)="backdropPressed = false"
      (click)="cancelOutside($event, picker)"
      (close)="pending.set(null); backdropPressed = false"
    >
      <header>
        <h2 id="fairy-picker-heading">Choose a fairy preset</h2>
        <button type="button" aria-label="Close fairy selection" (click)="picker.close()">
          <hwh-icon name="close" />
        </button>
      </header>
      <p>Highlight a preset, then confirm. Your current values stay unchanged until you confirm.</p>
      <label class="search"
        >Find a map or tile
        <input
          type="search"
          autofocus
          [ngModel]="query()"
          (ngModelChange)="query.set($event)"
          placeholder="Map name or tile"
        />
      </label>
      <div class="options">
        @for (group of groups(); track group.id) {
          <fieldset>
            <legend>{{ group.name }}</legend>
            <div class="tiles">
              @for (preset of group.presets; track preset.id) {
                <label class="option" [class.selected]="pending() === preset.id">
                  <input
                    type="radio"
                    name="fairy-preset"
                    [value]="preset.id"
                    [ngModel]="pending()"
                    (ngModelChange)="pending.set($event)"
                  />
                  <strong>{{ notation.format(preset.tileId) }}</strong>
                </label>
              }
            </div>
          </fieldset>
        } @empty {
          <p>No matching map presets.</p>
        }
      </div>
      <footer>
        <div class="selection" aria-live="polite">
          @if (chosenPreset(); as preset) {
            <strong class="selection-title"
              >{{ mapName(preset.mapId) }} - {{ notation.format(preset.tileId) }}</strong
            >
            <div class="selection-details">
              @if (preset.state.baseElement; as element) {
                <hwh-element-tag [element]="element" />
              }
              <small [title]="preset.keep">{{ preset.keep }}</small>
            </div>
          } @else {
            <strong>Select a preset</strong>
          }
        </div>
        <div class="actions">
          <button type="button" (click)="picker.close()">Cancel</button>
          <button
            type="button"
            class="primary"
            [disabled]="pending() === null"
            (click)="confirm(picker)"
          >
            Use selected fairy
          </button>
        </div>
      </footer>
    </dialog>
  `,
  styleUrl: './fairy-picker.component.scss',
})
export class FairyPickerComponent {
  protected backdropPressed = false;
  readonly notation = inject(TileNotationService);
  readonly selected = input('');
  readonly selectedFairy = output<string>();
  readonly query = signal('');
  readonly pending = signal<string | null>(null);
  readonly groups = computed(() => {
    const query = this.query().trim().toLowerCase();
    return mapMetadata
      .map((map) => ({
        id: map.id,
        name: map.name,
        presets: fairyPresets.filter(
          (preset) =>
            preset.mapId === map.id &&
            `${map.name} ${this.notation.format(preset.tileId)}`.toLowerCase().includes(query),
        ),
      }))
      .filter((group) => group.presets.length);
  });
  readonly chosenPreset = computed(() =>
    fairyPresets.find((preset) => preset.id === this.pending()),
  );
  mapName(id: string): string {
    return mapMetadata.find((map) => map.id === id)?.name ?? id;
  }
  open(dialog: HTMLDialogElement): void {
    this.backdropPressed = false;
    this.pending.set(
      fairyPresets.some((preset) => preset.id === this.selected()) ? this.selected() : null,
    );
    this.query.set('');
    dialog.showModal();
  }
  protected isOutside(event: MouseEvent, dialog: HTMLDialogElement): boolean {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }
  protected cancelOutside(event: MouseEvent, dialog: HTMLDialogElement): void {
    const cancel = this.backdropPressed && this.isOutside(event, dialog);
    this.backdropPressed = false;
    if (cancel) dialog.close();
  }
  confirm(dialog: HTMLDialogElement): void {
    const id = this.pending();
    if (!id || !this.chosenPreset()) return;
    dialog.close();
    this.selectedFairy.emit(id);
  }
}

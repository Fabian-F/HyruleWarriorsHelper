import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'hwh-number-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInputComponent),
      multi: true,
    },
  ],
  template: `
    <input
      #field
      type="number"
      [value]="value() ?? ''"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [disabled]="isDisabled()"
      [placeholder]="placeholder()"
      [attr.aria-label]="ariaLabel() || null"
      (input)="read(field)"
      (blur)="touch()"
    />
    <button
      type="button"
      [disabled]="isDisabled() || atLimit(-1)"
      [attr.aria-label]="'Decrease ' + (ariaLabel() || 'value')"
      (click)="adjust(field, -1, $event)"
    >
      -
    </button>
    <button
      type="button"
      [disabled]="isDisabled() || atLimit(1)"
      [attr.aria-label]="'Increase ' + (ariaLabel() || 'value')"
      (click)="adjust(field, 1, $event)"
    >
      +
    </button>
  `,
  styleUrl: './number-input.component.scss',
})
export class NumberInputComponent implements ControlValueAccessor {
  readonly min = input<number | string | null>(null);
  readonly max = input<number | string | null>(null);
  readonly step = input<number | string>(1);
  readonly placeholder = input('');
  readonly ariaLabel = input('');
  readonly value = signal<number | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};
  writeValue(value: number | null): void {
    this.value.set(value ?? null);
  }
  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
  touch(): void {
    this.onTouched();
  }
  read(field: HTMLInputElement): void {
    const value = Number.isFinite(field.valueAsNumber) ? field.valueAsNumber : null;
    this.value.set(value);
    this.onChange(value);
  }
  atLimit(direction: number): boolean {
    const limit = direction < 0 ? this.min() : this.max();
    const value = this.value();
    return (
      limit !== null &&
      value !== null &&
      (direction < 0 ? value <= Number(limit) : value >= Number(limit))
    );
  }
  adjust(field: HTMLInputElement, direction: number, event: Event): void {
    event.preventDefault();
    if (this.isDisabled() || this.atLimit(direction)) return;
    if (direction > 0) field.stepUp();
    else field.stepDown();
    this.read(field);
    this.touch();
  }
}

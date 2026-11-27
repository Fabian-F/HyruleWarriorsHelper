import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { expect, it } from 'vitest';
import { NumberInputComponent } from './number-input.component';

@Component({
  imports: [FormsModule, NumberInputComponent],
  template: `<label
    >Amount<hwh-number-input
      [(ngModel)]="value"
      [min]="min"
      [max]="max"
      [step]="step"
      [disabled]="disabled()"
      ariaLabel="Amount"
  /></label>`,
})
class Host {
  value: number | null = null;
  min = 1;
  max = 5;
  step = 2;
  disabled = signal(false);
}
async function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const buttons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
  return { fixture, host: fixture.componentInstance, input, buttons };
}
it('steps from an empty value and respects step size and both limits', async () => {
  const { fixture, host, input, buttons } = await setup();
  buttons[1].click();
  fixture.detectChanges();
  expect(host.value).toBe(1);
  expect(buttons[0].disabled).toBe(true);
  buttons[1].click();
  fixture.detectChanges();
  expect(host.value).toBe(3);
  buttons[1].click();
  fixture.detectChanges();
  expect(host.value).toBe(5);
  expect(input.value).toBe('5');
  expect(buttons[1].disabled).toBe(true);
  buttons[0].click();
  fixture.detectChanges();
  expect(host.value).toBe(3);
});
it('retains manual input, empty values and native number keyboard semantics', async () => {
  const { fixture, host, input } = await setup();
  input.value = '3';
  input.dispatchEvent(new Event('input'));
  expect(host.value).toBe(3);
  input.value = '';
  input.dispatchEvent(new Event('input'));
  expect(host.value).toBeNull();
  expect(input.type).toBe('number');
  expect(input.getAttribute('aria-label')).toBe('Amount');
  host.value = 5;
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(input.value).toBe('5');
});
it('disables the input and both buttons through Angular forms', async () => {
  const { fixture, host, input, buttons } = await setup();
  host.disabled.set(true);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(input.disabled).toBe(true);
  expect(buttons.every((button) => button.disabled)).toBe(true);
  buttons[1].click();
  expect(host.value).toBeNull();
});

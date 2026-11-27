import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { FairySchoolComponent } from './fairy-school.component';

function setup() {
  const fixture = TestBed.createComponent(FairySchoolComponent);
  fixture.componentRef.setInput('activeTraits', [
    { trait: 'friendly', value: 5 },
    { trait: 'eager', value: 10 },
    { trait: 'valiant', value: null },
  ]);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance };
}
it('previews multiple active readings without changing current values and applies them together', () => {
  const { fixture, component } = setup();
  const emit = vi.spyOn(component.valuesRead, 'emit');
  expect(fixture.nativeElement.querySelectorAll('thead th')).toHaveLength(2);
  component.chooseSkill('heart-bonds');
  component.setRemaining('friendly', 20);
  component.setRemaining('eager', 0);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelectorAll('thead th')).toHaveLength(6);
  expect(component.current('friendly')?.value).toBe(5);
  expect(component.preview()).toEqual([
    { trait: 'friendly', value: 30 },
    { trait: 'eager', value: null, minimum: 75 },
  ]);
  expect(emit).not.toHaveBeenCalled();
  fixture.nativeElement.querySelector('button.apply').click();
  expect(emit).toHaveBeenCalledExactlyOnceWith([
    { trait: 'friendly', value: 30 },
    { trait: 'eager', value: null, minimum: 75 },
  ]);
  expect(component.skillId()).toBe('');
  expect(component.remaining()).toEqual({});
});
it('skips inactive, invalid and empty readings and clears previews for another fairy or skill', () => {
  const { fixture, component } = setup();
  const emit = vi.spyOn(component.valuesRead, 'emit');
  component.chooseSkill('heart-bonds');
  component.setRemaining('friendly', -1);
  component.setRemaining('relaxed', 10);
  component.apply();
  expect(emit).not.toHaveBeenCalled();
  component.setRemaining('friendly', 50.5);
  expect(component.preview()).toEqual([]);
  component.chooseSkill('weapon-master-plus');
  expect(component.remaining()).toEqual({});
  component.setRemaining('friendly', 0);
  expect(component.preview()).toEqual([{ trait: 'friendly', value: 255 }]);
  fixture.componentRef.setInput('context', 'another-fairy');
  fixture.detectChanges();
  expect(component.skillId()).toBe('');
  expect(component.preview()).toEqual([]);
  expect(component.remaining()).toEqual({});
});
it('keeps unknown slider values unknown until edited and reflects external exact values', () => {
  const { fixture, component } = setup();
  fixture.componentRef.setInput('mode', 'manual');
  fixture.detectChanges();
  const emit = vi.spyOn(component.valuesRead, 'emit');
  const slider = fixture.nativeElement.querySelector(
    'input[aria-label="Adjust valiant"]',
  ) as HTMLInputElement;
  expect(slider.getAttribute('aria-valuetext')).toBe('?');
  expect(component.current('valiant')?.value).toBeNull();
  expect(emit).not.toHaveBeenCalled();
  slider.value = '120';
  slider.dispatchEvent(new Event('input'));
  expect(emit).toHaveBeenLastCalledWith([{ trait: 'valiant', value: 120 }]);
  fixture.componentRef.setInput('activeTraits', [{ trait: 'valiant', value: 80 }]);
  fixture.detectChanges();
  expect(slider.value).toBe('80');
  const number = fixture.nativeElement.querySelector(
    'input[aria-label="Current valiant"]',
  ) as HTMLInputElement;
  number.value = '';
  number.dispatchEvent(new Event('input'));
  expect(emit).toHaveBeenLastCalledWith([{ trait: 'valiant', value: null }]);
  const inactive = fixture.nativeElement.querySelector(
    'input[aria-label="Adjust friendly"]',
  ) as HTMLInputElement;
  expect(inactive.disabled).toBe(true);
  expect(fixture.nativeElement.querySelector('select')).toBeNull();
});

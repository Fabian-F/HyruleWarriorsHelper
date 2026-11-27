import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it, vi } from 'vitest';
import { FairyPickerComponent } from './fairy-picker.component';

function setup() {
  TestBed.configureTestingModule({
    imports: [FairyPickerComponent],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(FairyPickerComponent);
  fixture.detectChanges();
  const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
  dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
  dialog.close = vi.fn(() => {
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
  });
  return { fixture, dialog, picker: fixture.componentInstance };
}
it('groups tiles by map and only applies the highlighted choice on confirmation', () => {
  const { fixture, dialog, picker } = setup();
  const emit = vi.spyOn(picker.selectedFairy, 'emit');
  picker.open(dialog);
  expect(picker.pending()).toBeNull();
  picker.pending.set('adventure-l8-darkness');
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('label.selected strong').textContent.trim()).toBe(
    'L8',
  );
  expect(picker.groups()[0].name).toBe('Adventure Map');
  expect(emit).not.toHaveBeenCalled();
  dialog.close();
  expect(emit).not.toHaveBeenCalled();
  expect(picker.pending()).toBeNull();
  picker.open(dialog);
  expect(picker.pending()).toBeNull();
  picker.pending.set('adventure-l8-darkness');
  picker.confirm(dialog);
  expect(emit).toHaveBeenCalledExactlyOnceWith('adventure-l8-darkness');
});
it('honors notation in search and tile labels, and preserves a hidden pending choice', async () => {
  const { fixture, picker, dialog } = setup();
  picker.open(dialog);
  picker.pending.set('adventure-l8-darkness');
  await picker.notation.setPreference('row-column');
  picker.query.set('Adventure Map H12');
  fixture.detectChanges();
  expect(
    picker
      .groups()
      .flatMap((group) => group.presets)
      .map((preset) => preset.id),
  ).toEqual(['adventure-l8-darkness']);
  expect(fixture.nativeElement.querySelector('.tiles strong').textContent.trim()).toBe('H12');
  picker.query.set('No match');
  expect(picker.groups()).toEqual([]);
  picker.confirm(dialog);
  expect(dialog.close).toHaveBeenCalled();
  await picker.notation.setPreference(undefined);
});
it('offers only presets and requires a valid selection for a custom current fairy', () => {
  const { fixture, picker, dialog } = setup();
  const emit = vi.spyOn(picker.selectedFairy, 'emit');
  fixture.componentRef.setInput('selected', 'blank');
  picker.open(dialog);
  fixture.detectChanges();
  expect(picker.pending()).toBeNull();
  expect(fixture.nativeElement.querySelector('.primary').disabled).toBe(true);
  expect(fixture.nativeElement.textContent).not.toContain('Blank fairy');
  expect(fixture.nativeElement.textContent).not.toContain('Existing fairy');
  picker.confirm(dialog);
  expect(emit).not.toHaveBeenCalled();
  picker.pending.set('blank');
  picker.confirm(dialog);
  expect(emit).not.toHaveBeenCalled();
});
it('cancels backdrop clicks without applying the preset and keeps inside clicks open', () => {
  const { picker, dialog } = setup();
  const emit = vi.spyOn(picker.selectedFairy, 'emit');
  vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 100,
    right: 500,
    bottom: 600,
  } as DOMRect);
  picker.open(dialog);
  picker.pending.set('adventure-l8-darkness');
  const click = (downX: number, upX: number) => {
    dialog.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: downX, clientY: 200, bubbles: true }),
    );
    dialog.dispatchEvent(new MouseEvent('click', { clientX: upX, clientY: 200, bubbles: true }));
  };
  click(150, 150);
  expect(dialog.close).not.toHaveBeenCalled();
  click(150, 50);
  expect(dialog.close).not.toHaveBeenCalled();
  click(50, 50);
  expect(dialog.close).toHaveBeenCalledOnce();
  expect(picker.pending()).toBeNull();
  expect(emit).not.toHaveBeenCalled();
});

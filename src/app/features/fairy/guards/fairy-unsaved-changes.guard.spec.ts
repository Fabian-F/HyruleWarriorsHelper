import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, expect, it, vi } from 'vitest';
import { FairyPageComponent } from '../pages/fairy-page.component';
import { fairyUnsavedChangesGuard } from './fairy-unsaved-changes.guard';

@Component({ template: '' })
class OtherPage {}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('blocks cancelled navigation, leaves confirmed navigation, and does not prompt after saving', async () => {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (key: string) => entries.delete(key),
  });
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        {
          path: 'my-fairy',
          component: FairyPageComponent,
          canDeactivate: [fairyUnsavedChangesGuard],
        },
        { path: 'away', component: OtherPage },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl('/my-fairy', FairyPageComponent);
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  page.targetLevel.set(50);
  const router = TestBed.inject(Router);
  expect(await router.navigateByUrl('/away')).toBe(false);
  expect(router.url).toBe('/my-fairy');
  expect(confirm).toHaveBeenCalledOnce();
  page.saveDraft();
  expect(await router.navigateByUrl('/away')).toBe(true);
  expect(confirm).toHaveBeenCalledOnce();
  const restored = await harness.navigateByUrl('/my-fairy', FairyPageComponent);
  expect(restored.hasUnsavedChanges()).toBe(false);
  restored.targetLevel.set(70);
  confirm.mockReturnValue(true);
  expect(await router.navigateByUrl('/away')).toBe(true);
  expect(confirm).toHaveBeenCalledTimes(2);
});

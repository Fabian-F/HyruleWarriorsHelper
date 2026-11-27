import type { CanDeactivateFn } from '@angular/router';
import type { FairyPageComponent } from '../pages/fairy-page.component';

export const fairyUnsavedChangesGuard: CanDeactivateFn<FairyPageComponent> = (component) =>
  component.confirmLeave();

import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairySimulationStep } from './fairy-simulation';

export interface FairyPlanSection {
  readonly start: number;
  readonly end: number; // Exclusive action index; persisted progress remains an action prefix.
  readonly before: FairySimulationStep['before'];
  readonly last: FairySimulationStep;
  readonly foods: readonly { readonly foodId: FairyFoodId; readonly quantity: number }[];
}
/** Presentation only. Consecutive foods may be counted, never reordered or fed as a game batch. */
export function groupFairyPlanSteps(
  steps: readonly FairySimulationStep[],
): readonly FairyPlanSection[] {
  const sections: FairyPlanSection[] = [];
  let start = 0;
  function flush(end: number): void {
    if (end <= start) return;
    const foods: { foodId: FairyFoodId; quantity: number }[] = [];
    for (const step of steps.slice(start, end)) {
      if (step.action.type !== 'feed') continue;
      const previous = foods.at(-1);
      if (previous?.foodId === step.action.foodId) previous.quantity++;
      else foods.push({ foodId: step.action.foodId, quantity: 1 });
    }
    sections.push({ start, end, before: steps[start].before, last: steps[end - 1], foods });
    start = end;
  }
  steps.forEach((step, index) => {
    if (step.action.type === 'refresh') flush(index);
    if (
      step.action.type === 'refresh' ||
      step.skillUnlocks.length ||
      step.magicDecisions.length ||
      step.state.level === 99
    )
      flush(index + 1);
  });
  flush(steps.length);
  return sections;
}

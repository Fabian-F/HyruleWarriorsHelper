import { fairyPresets } from '../../../data/fairy/presets';
import type { FairyFoodId } from '../fairy-catalog-ids';
import type { FairyPlanAction, FairyReplayRequest } from '../fairy-simulation';

/** Replay fixture using a reconstructed crystal-training route for Loyla. */
export function loylaCrystalRoute(): FairyReplayRequest {
  const preset = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
  if (!preset) throw new Error('Missing Loyla preset');
  const actions: FairyPlanAction[] = [];
  const feed = (foodId: FairyFoodId, count: number) => {
    for (let n = 0; n < count; n++) actions.push({ type: 'feed', foodId });
  };
  for (const [remove, add] of [
    ['resolute', 'eager'],
    ['smiley', 'relaxed'],
    ['sparkly', 'shrewd'],
  ] as const) {
    feed('gratitude-crystal-darkness-gold', 33);
    actions.push({ type: 'refresh', swap: { remove, add } });
  }
  feed('gratitude-crystal-darkness-gold', 33);
  actions.push({ type: 'refresh' });
  feed('meat-gold', 17);
  return {
    initialState: structuredClone(preset.state),
    actions,
    resources: {
      mode: 'inventory',
      allowedFoods: ['gratitude-crystal-darkness-gold', 'meat-gold'],
      allowGratitudeCrystals: true,
      inventory: [
        { foodId: 'gratitude-crystal-darkness-gold', quantity: 132 },
        { foodId: 'meat-gold', quantity: 17 },
      ],
    },
  };
}

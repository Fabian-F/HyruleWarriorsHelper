import { fairyFoods } from '../../../data/fairy/foods';
import { fairyPresets } from '../../../data/fairy/presets';
import { fairySkills } from '../../../data/fairy/skills';
import {
  createFairyAutomaticPlan,
  type FairyAutomaticPlan,
  type FairyPlanningProfile,
} from '../fairy-planning-profile';
import { evaluateFairyGoals, type FairyTrainingGoals } from '../fairy-goals';
import type { FairyFoodId } from '../fairy-catalog-ids';
import type { FairySearchRequest } from '../fairy-planner';
import {
  simulateFairyActions,
  type FairyPlanAction,
  type FairySimulationInput,
} from '../fairy-simulation';

interface FairyPracticalCase {
  readonly id: string;
  readonly plan: FairyAutomaticPlan;
  readonly stockOnlyWitness?: readonly FairyPlanAction[];
}

const ordinary: FairyPlanningProfile = { food: 'ordinary' };
function presetState(presetId: string): FairySimulationInput {
  const preset = fairyPresets.find((entry) => entry.id === presetId);
  if (!preset) throw new Error(`Missing preset ${presetId}`);
  return preset.state;
}
function scenario(
  id: string,
  presetId: string,
  goals: FairyTrainingGoals,
  profile: FairyPlanningProfile = ordinary,
  unlockedFoodFamilies?: readonly string[],
): FairyPracticalCase {
  return {
    id,
    plan: createFairyAutomaticPlan(
      { initialState: presetState(presetId), goals, unlockedFoodFamilies },
      profile,
      fairyFoods,
    ),
  };
}

const catalog = { foods: fairyFoods, skills: fairySkills };
const feed = (foodId: FairyFoodId): FairyPlanAction => ({ type: 'feed', foodId });
const servings = (foodId: FairyFoodId, quantity: number) =>
  Array.from({ length: quantity }, () => feed(foodId));

function trainedA3(foodId: FairyFoodId, quantity: number): FairySimulationInput {
  const replay = simulateFairyActions(
    {
      initialState: presetState('adventure-a3-fire'),
      actions: servings(foodId, quantity),
      resources: { mode: 'unlimited', allowedFoods: [foodId], allowGratitudeCrystals: false },
    },
    catalog,
  );
  if (replay.status !== 'simulated') throw new Error(`Invalid training fixture: ${foodId}`);
  return replay.finalState;
}

function stockScenario(
  id: string,
  initialState: FairySimulationInput,
  goals: FairyTrainingGoals,
  inventory: NonNullable<FairyPlanningProfile['inventory']>,
  stockOnlyWitness: readonly FairyPlanAction[],
  allowFarming = false,
): FairyPracticalCase {
  return {
    id,
    plan: createFairyAutomaticPlan(
      { initialState, goals },
      { food: 'inventory', inventory, allowFarming, maximumRefreshes: 1 },
      fairyFoods,
    ),
    stockOnlyWitness,
  };
}

/** Independently check feasibility. Witness actions are never sent to the search. */
export function verifyFairyStockWitness(
  request: FairySearchRequest,
  actions: readonly FairyPlanAction[],
) {
  const resources = request.resources;
  if (resources.mode !== 'inventory') throw new Error('A witness requires a finite inventory');
  const replay = simulateFairyActions(
    { ...request, resources: { ...resources, allowFarming: false }, actions },
    catalog,
  );
  if (
    replay.status !== 'simulated' ||
    actions.length > request.limits.maxActions ||
    replay.cost.additionalRefreshes > request.limits.maxAdditionalRefreshes ||
    evaluateFairyGoals(replay.finalState, request.goals, catalog).status !== 'satisfied'
  )
    throw new Error('Invalid stock-only witness');
  return replay.cost;
}

const doubleBombos: FairyTrainingGoals = {
  skills: [],
  magic: ['bombos', 'bombos'],
  minimumLevel: 50,
};
const readyToRefresh = trainedA3('weird-egg-gold', 31);
const resetStock = [
  { foodId: 'weird-egg-bronze', quantity: 1 },
  { foodId: 'weird-egg-silver', quantity: 2 },
  { foodId: 'ember-seeds-bronze', quantity: 11 },
  { foodId: 'meat-silver', quantity: 16 },
  { foodId: 'ember-seeds-gold', quantity: 2 },
] as const;
const resetWitness: readonly FairyPlanAction[] = [
  ...servings('weird-egg-silver', 2),
  feed('weird-egg-bronze'),
  { type: 'refresh' },
  ...servings('ember-seeds-gold', 2),
  ...servings('meat-silver', 16),
  ...servings('ember-seeds-bronze', 11),
];

/** Real catalog/start states and public automatic profiles, no imported training routes. */
export const fairyPracticalCases: readonly FairyPracticalCase[] = [
  ...fairyPresets.map((preset) =>
    scenario(
      `all-skills-crystals/${preset.id}`,
      preset.id,
      { skills: 'all' },
      { ...ordinary, food: 'include-crystals' },
    ),
  ),
  ...['adventure-a3-fire', 'grand-travels-i7-water', 'koholint-island-g6-light'].map((id) =>
    scenario(`all-skills-ordinary/${id}`, id, { skills: 'all' }),
  ),
  scenario('small-goal/fire-dream-sphere', 'adventure-a3-fire', { skills: ['dream-sphere'] }),
  scenario(
    'farming/fire-dream-sphere-food-families',
    'adventure-a3-fire',
    { skills: ['dream-sphere'] },
    { food: 'inventory', allowFarming: true, inventory: [], maximumRefreshes: 1 },
  ),
  scenario(
    'farming/fire-dream-sphere-unlocked-families',
    'adventure-a3-fire',
    { skills: ['dream-sphere'] },
    { food: 'inventory', allowFarming: true, inventory: [], maximumRefreshes: 1 },
    ['bee-larvae', 'elixir-soup'],
  ),
  scenario('small-goal/neris-two-skills', 'koholint-island-g6-light', {
    skills: ['dream-sphere', 'heart-bonds'],
  }),
  scenario('level/fire-50', 'adventure-a3-fire', { skills: [], minimumLevel: 50 }),
  scenario('magic/fire-double-bombos-50', 'adventure-a3-fire', {
    skills: [],
    magic: ['bombos', 'bombos'],
    minimumLevel: 50,
  }),
  scenario('magic/fire-skill-and-bombos', 'adventure-a3-fire', {
    skills: ['dream-sphere'],
    magic: ['bombos', 'bombos'],
    minimumLevel: 50,
  }),
  scenario(
    'inventory/fire-bombos-and-known-skill',
    'adventure-a3-fire',
    {
      skills: ['heart-bonds'],
      magic: ['bombos', 'bombos'],
      minimumLevel: 50,
    },
    { ...ordinary, food: 'inventory', inventory: [{ foodId: 'meat-gold', quantity: 40 }] },
  ),
  scenario(
    'inventory/fire-dream-sphere-mixed-food',
    'adventure-a3-fire',
    { skills: ['dream-sphere'] },
    {
      food: 'inventory',
      maximumRefreshes: 1,
      inventory: [
        { foodId: 'all-purpose-bait-bronze', quantity: 1 },
        { foodId: 'bee-larvae-bronze', quantity: 13 },
        { foodId: 'bee-larvae-gold', quantity: 20 },
        { foodId: 'bee-larvae-silver', quantity: 13 },
        { foodId: 'elixir-soup-gold', quantity: 4 },
        { foodId: 'ember-seeds-gold', quantity: 1 },
      ],
    },
  ),
  scenario(
    'inventory/untrainable-skill',
    'adventure-a3-fire',
    { skills: ['dream-sphere'], magic: ['bombos', 'bombos'], minimumLevel: 50 },
    { ...ordinary, food: 'inventory', inventory: [{ foodId: 'meat-gold', quantity: 40 }] },
  ),
  scenario(
    'inventory/insufficient-level',
    'adventure-a3-fire',
    { skills: [], minimumLevel: 50 },
    { ...ordinary, food: 'inventory', inventory: [{ foodId: 'meat-gold', quantity: 1 }] },
  ),
  stockScenario(
    'ordinary-stock/fire-level-25-double-bombos',
    trainedA3('ember-seeds-gold', 8),
    doubleBombos,
    [
      { foodId: 'ember-seeds-bronze', quantity: 7 },
      { foodId: 'meat-silver', quantity: 6 },
      { foodId: 'ember-seeds-gold', quantity: 2 },
    ],
    [
      ...servings('ember-seeds-gold', 2),
      ...servings('meat-silver', 6),
      ...servings('ember-seeds-bronze', 7),
    ],
  ),
  stockScenario(
    'ordinary-stock/fire-level-94-reset-magic',
    readyToRefresh,
    doubleBombos,
    resetStock,
    resetWitness,
  ),
  stockScenario(
    'ordinary-stock/fire-level-94-reset-magic-with-farming',
    readyToRefresh,
    doubleBombos,
    resetStock,
    resetWitness,
    true,
  ),
  stockScenario(
    'ordinary-stock/fire-dream-sphere-five-gold',
    presetState('adventure-a3-fire'),
    { skills: ['dream-sphere'] },
    [
      { foodId: 'all-purpose-bait-bronze', quantity: 1 },
      { foodId: 'bee-larvae-bronze', quantity: 33 },
      { foodId: 'bee-larvae-silver', quantity: 33 },
      { foodId: 'elixir-soup-gold', quantity: 4 },
      { foodId: 'ember-seeds-gold', quantity: 1 },
    ],
    [
      ...Array.from({ length: 33 }, () => [
        feed('bee-larvae-silver'),
        feed('bee-larvae-bronze'),
      ]).flat(),
      { type: 'refresh', swap: { remove: 'eager', add: 'smiley' } },
      ...servings('elixir-soup-gold', 4),
      feed('ember-seeds-gold'),
      feed('all-purpose-bait-bronze'),
    ],
  ),
  scenario(
    'constraint/no-refreshes-all-skills',
    'adventure-a3-fire',
    { skills: 'all' },
    { ...ordinary, maximumRefreshes: 0 },
  ),
];

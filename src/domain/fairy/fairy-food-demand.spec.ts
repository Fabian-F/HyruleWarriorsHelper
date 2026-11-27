import { expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { generateFairyTrainingPlan } from './fairy-planner';
import { createFairyAutomaticPlan } from './fairy-planning-profile';
import { validateFairyActionPlan } from './fairy-simulation';

it('plans all Loyla skills from the whole ordinary food catalog without crystals', () => {
  const preset = fairyPresets.find((entry) => entry.id === 'adventure-l8-darkness');
  if (!preset) throw new Error('Missing Loyla');
  const catalog = { foods: fairyFoods, skills: fairySkills };
  const request = createFairyAutomaticPlan(
    { initialState: structuredClone(preset.state), goals: { skills: 'all' } },
    { food: 'ordinary' },
    fairyFoods,
  ).requests[0];
  const before = structuredClone(request);
  const generator = generateFairyTrainingPlan(request, catalog);
  let next = generator.next();
  while (!next.done) next = generator.next();
  const result = next.value;
  expect(result.status).toBe('found');
  if (result.status !== 'found') throw new Error(JSON.stringify(result));
  expect(result.optimality).toBe('not-proven');
  expect(result.compaction?.removedFoodSwitches).toBeGreaterThan(0);
  expect(result.foodSwitches).toBeLessThanOrEqual(133);
  expect(result.goals.status).toBe('satisfied');
  expect(result.replay.finalState.knownSkills).toHaveLength(39);
  expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(22);
  expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(894);
  expect(result.actions.length).toBeLessThanOrEqual(request.limits.maxActions);
  expect(
    result.replay.foodNeeded.every((entry) =>
      fairyFoods.some((food) => food.id === entry.foodId && food.kind === 'food'),
    ),
  ).toBe(true);
  expect(result.replay.foodNeeded.reduce((sum, entry) => sum + entry.quantity, 0)).toBe(
    result.replay.cost.foodPieces,
  );
  expect(
    validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog).status,
  ).toBe('valid');
  const reversed = generateFairyTrainingPlan(
    {
      ...request,
      resources: {
        ...request.resources,
        allowedFoods: [...request.resources.allowedFoods].reverse(),
      },
    },
    {
      foods: [...fairyFoods].reverse(),
      skills: [...fairySkills]
        .reverse()
        .map((skill) => ({ ...skill, requirements: [...skill.requirements].reverse() })),
    },
  );
  let alternate = reversed.next();
  while (!alternate.done) alternate = reversed.next();
  expect(alternate.value).toEqual(result);
  expect(request).toEqual(before);
}, 120_000);

import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import type { Element } from '../element.model';
import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFoodDefinition } from './fairy-catalog.model';
import {
  feedFairyTraining,
  getEffectiveFoodEffects,
  type FairyTrainingInput,
  type FeedFairyTrainingResult,
} from './fairy-feeding';

const catalog = { foods: fairyFoods, skills: fairySkills };
function food(id: FairyFoodId): FairyFoodDefinition {
  const definition = fairyFoods.find((entry) => entry.id === id);
  if (!definition) throw new Error(`Missing food: ${id}`);
  return definition;
}
function input(): FairyTrainingInput {
  return {
    level: 1,
    baseElement: 'water',
    knownSkills: [],
    activeTraits: [
      { trait: 'valiant', value: 48 },
      { trait: 'smiley', value: 50 },
      { trait: 'friendly', value: 0 },
      { trait: 'dizzy', value: 10 },
      { trait: 'resolute', value: 0 },
    ],
    baseValues: {
      aspiring: null,
      dizzy: null,
      eager: null,
      friendly: null,
      relaxed: null,
      resolute: null,
      shrewd: null,
      smiley: null,
      sparkly: null,
      valiant: null,
    },
  };
}
function simulated(result: FeedFairyTrainingResult) {
  expect(result.status).toBe('simulated');
  if (result.status !== 'simulated') throw new Error(JSON.stringify(result));
  return result;
}
function value(state: FairyTrainingInput, trait: string) {
  return state.activeTraits.find((entry) => entry.trait === trait)?.value;
}

describe('effective food effects', () => {
  it('uses all six documented matching-element bonuses and preserves neutral effects', () => {
    const bronze = getEffectiveFoodEffects(food('weird-egg-bronze'), 'light');
    expect(bronze).toMatchObject({ sparkly: 3, friendly: 2, aspiring: 0 });
    const gold = getEffectiveFoodEffects(food('weird-egg-gold'), 'light');
    expect(gold).toMatchObject({
      sparkly: 12,
      resolute: 6,
      valiant: 6,
      relaxed: -2,
      dizzy: 1,
      shrewd: 1,
      friendly: 3,
      aspiring: 0,
    });
    expect(getEffectiveFoodEffects(food('weird-egg-gold'), 'water')).toEqual(
      food('weird-egg-gold').effects,
    );
  });

  it('uses affinity rather than magic contribution for Scent Seeds and Mystery Seeds', () => {
    expect(getEffectiveFoodEffects(food('scent-seeds-bronze'), 'darkness').friendly).toBe(3);
    expect(getEffectiveFoodEffects(food('scent-seeds-bronze'), 'light').friendly).toBe(2);
    expect(getEffectiveFoodEffects(food('mystery-seeds-gold'), 'light').friendly).toBe(12);
    expect(getEffectiveFoodEffects(food('mystery-seeds-gold'), 'darkness').friendly).toBe(10);
  });

  it.each(['fire', 'water', 'lightning', 'light', 'darkness'] as const)(
    'applies silver/gold crystal bonuses for %s without a neutral-effect assumption',
    (element) => {
      const silver = food(`gratitude-crystal-${element}-silver`);
      const gold = food(`gratitude-crystal-${element}-gold`);
      expect(new Set(Object.values(getEffectiveFoodEffects(silver, element)))).toEqual(
        new Set([6]),
      );
      expect(new Set(Object.values(getEffectiveFoodEffects(gold, element)))).toEqual(new Set([12]));
      const other: Element = element === 'fire' ? 'water' : 'fire';
      expect(new Set(Object.values(getEffectiveFoodEffects(silver, other)))).toEqual(new Set([5]));
      expect(new Set(Object.values(getEffectiveFoodEffects(gold, other)))).toEqual(new Set([10]));
    },
  );
});

describe('single-item training simulation', () => {
  it.each([
    ['weird-egg-bronze', 2, 50],
    ['weird-egg-silver', 3, 50],
    ['weird-egg-gold', 4, 53],
  ] as const)('feeds %s with its full quality-specific effect', (id, level, valiant) => {
    const result = simulated(feedFairyTraining(input(), id, catalog));
    expect(result.state.level).toBe(level);
    expect(value(result.state, 'valiant')).toBe(valiant);
    expect(result.state.baseValues).toEqual(input().baseValues);
  });

  it('clamps positive and negative effects and never changes bases or activates traits', () => {
    const state: FairyTrainingInput = {
      ...input(),
      activeTraits: [
        { trait: 'sparkly', value: 250 },
        { trait: 'relaxed', value: 1 },
        { trait: 'friendly', value: 254 },
        { trait: 'dizzy', value: 0 },
        { trait: 'resolute', value: 0 },
      ],
      baseValues: { ...input().baseValues, aspiring: 200, relaxed: 40 },
    };
    const result = simulated(feedFairyTraining(state, 'weird-egg-gold', catalog));
    expect(result.state.activeTraits).toEqual([
      { trait: 'dizzy', value: 0 },
      { trait: 'friendly', value: 255 },
      { trait: 'relaxed', value: 0 },
      { trait: 'resolute', value: 5 },
      { trait: 'sparkly', value: 255 },
    ]);
    expect(result.state.baseValues).toEqual(state.baseValues);
    expect(result.state.baseValues.aspiring).toBe(200);
  });

  it('keeps active traits unchanged when matching food has a neutral effect', () => {
    const matching: FairyTrainingInput = { ...input(), baseElement: 'light' };
    const result = simulated(feedFairyTraining(matching, 'weird-egg-bronze', catalog));
    expect(value(result.state, 'smiley')).toBe(value(matching, 'smiley'));
  });

  it.each([
    [24, 'weird-egg-bronze', 25, [25]],
    [24, 'weird-egg-gold', 27, [25]],
    [49, 'weird-egg-bronze', 50, [50]],
    [49, 'weird-egg-silver', 51, [50]],
    [25, 'weird-egg-gold', 28, []],
    [50, 'weird-egg-gold', 53, []],
  ] as const)(
    'reports pending magic decisions at %s with %s',
    (level, id, finalLevel, thresholds) => {
      const result = simulated(feedFairyTraining({ ...input(), level }, id, catalog));
      expect(result.state.level).toBe(finalLevel);
      expect(result.crossedMagicLevels).toEqual(thresholds);
    },
  );

  it.each([96, 97, 98])('applies full gold effects when starting at level %s', (level) => {
    const result = simulated(feedFairyTraining({ ...input(), level }, 'weird-egg-gold', catalog));
    expect(result.state.level).toBe(99);
    expect(value(result.state, 'valiant')).toBe(53);
    expect(result.skillUnlocks).toContainEqual({
      skillId: 'dream-sphere',
      when: 'after-feeding',
      level: 99,
    });
  });

  it('stops all personality changes at level 99, including negative effects', () => {
    const start = simulated(
      feedFairyTraining({ ...input(), level: 98 }, 'weird-egg-gold', catalog),
    );
    const result = simulated(
      feedFairyTraining({ ...start.state, baseElement: null }, 'meat-gold', catalog),
    );
    expect(result.state.level).toBe(99);
    expect(result.state.activeTraits).toEqual(start.state.activeTraits);
    expect(result.state.knownSkills).toEqual(start.state.knownSkills);
    expect(result.skillUnlocks).toEqual([]);
    expect(result.crossedMagicLevels).toEqual([]);
  });

  it('unlocks skills at the actual step and preserves them after later negative food effects', () => {
    const first = simulated(feedFairyTraining(input(), 'weird-egg-bronze', catalog));
    expect(first.skillUnlocks).toEqual([
      { skillId: 'dream-sphere', when: 'after-feeding', level: 2 },
    ]);
    const second = simulated(feedFairyTraining(first.state, 'meat-gold', catalog));
    expect(value(second.state, 'smiley')).toBe(48);
    expect(second.state.knownSkills).toContain('dream-sphere');
    expect(second.skillUnlocks).toEqual([]);
    const reversed = simulated(feedFairyTraining(input(), 'meat-gold', catalog));
    const reversedSecond = simulated(
      feedFairyTraining(reversed.state, 'weird-egg-bronze', catalog),
    );
    expect(reversedSecond.state.knownSkills).not.toContain('dream-sphere');
  });

  it('normalizes already satisfied skills before a negative effect can erase eligibility', () => {
    const state: FairyTrainingInput = {
      ...input(),
      activeTraits: input().activeTraits.map((entry) =>
        entry.trait === 'valiant' ? { ...entry, value: 50 } : entry,
      ),
    };
    const result = simulated(feedFairyTraining(state, 'meat-gold', catalog));
    expect(result.skillUnlocks).toContainEqual({
      skillId: 'dream-sphere',
      when: 'before-feeding',
      level: 1,
    });
    expect(value(result.state, 'smiley')).toBe(48);
    expect(result.state.knownSkills).toContain('dream-sphere');
  });

  it('rejects incomplete or invalid required input while preserving unknown bases', () => {
    expect(feedFairyTraining({ ...input(), level: null }, 'meat-gold', catalog).status).toBe(
      'incomplete',
    );
    expect(feedFairyTraining({ ...input(), baseElement: null }, 'meat-gold', catalog).status).toBe(
      'incomplete',
    );
    expect(feedFairyTraining({ ...input(), knownSkills: null }, 'meat-gold', catalog).status).toBe(
      'incomplete',
    );
    expect(
      feedFairyTraining(
        {
          ...input(),
          activeTraits: input().activeTraits.map((entry) =>
            entry.trait === 'valiant' ? { ...entry, value: null } : entry,
          ),
        },
        'meat-gold',
        catalog,
      ).status,
    ).toBe('incomplete');
    expect(feedFairyTraining({ ...input(), level: 100 }, 'meat-gold', catalog).status).toBe(
      'invalid',
    );
    expect(
      feedFairyTraining(
        { ...input(), baseValues: { ...input().baseValues, aspiring: -1 } },
        'meat-gold',
        catalog,
      ).status,
    ).toBe('invalid');
    expect(feedFairyTraining(input(), 'meat-gold', { ...catalog, foods: [] }).status).toBe(
      'invalid',
    );
    expect(
      feedFairyTraining({ ...input(), knownSkills: ['dream-sphere'] }, 'meat-gold', {
        ...catalog,
        skills: [],
      }).status,
    ).toBe('invalid');
    const result = simulated(feedFairyTraining(input(), 'meat-gold', catalog));
    expect(Object.values(result.state.baseValues).every((value) => value === null)).toBe(true);
  });

  it('is immutable and canonical across trait, known-skill and catalog ordering', () => {
    const state: FairyTrainingInput = { ...input(), knownSkills: ['magic-bonds', 'heart-bonds'] };
    const snapshot = structuredClone(state);
    const foodSnapshot = structuredClone(fairyFoods);
    const result = feedFairyTraining(state, 'weird-egg-bronze', catalog);
    expect(
      feedFairyTraining(
        {
          ...state,
          activeTraits: [...state.activeTraits].reverse(),
          knownSkills: ['heart-bonds', 'magic-bonds', 'heart-bonds'],
        },
        'weird-egg-bronze',
        { foods: [...fairyFoods].reverse(), skills: [...fairySkills].reverse() },
      ),
    ).toEqual(result);
    expect(state).toEqual(snapshot);
    expect(fairyFoods).toEqual(foodSnapshot);
  });
});

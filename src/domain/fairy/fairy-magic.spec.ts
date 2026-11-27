import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import type { FairyFoodId } from './fairy-catalog-ids';
import {
  createRefreshedFairyMagic,
  feedFairyWithMagic,
  validateFairyMagic,
  type FairyElementPoints,
  type FairyMagicTrainingInput,
  type FeedFairyWithMagicResult,
} from './fairy-magic';

const catalog = { foods: fairyFoods, skills: fairySkills };
function points(overrides: Partial<FairyElementPoints> = {}): FairyElementPoints {
  return { fire: 0, water: 0, lightning: 0, light: 0, darkness: 0, ...overrides };
}
function input(level = 1, elementPoints = points()): FairyMagicTrainingInput {
  return {
    level,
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
    magic: {
      effects: [level >= 25 ? 'bombos' : null, level >= 50 ? 'ether' : null],
      progress: level >= 50 ? { kind: 'complete' } : { kind: 'developing', points: elementPoints },
    },
  };
}
function simulated(result: FeedFairyWithMagicResult) {
  expect(result.status).toBe('simulated');
  if (result.status !== 'simulated') throw new Error(JSON.stringify(result));
  return result;
}
function incomplete(result: FeedFairyWithMagicResult, field: string) {
  expect(result.status).toBe('incomplete');
  if (result.status === 'incomplete') {
    expect(result.issues).toContainEqual({ kind: 'unverified', field });
  }
}

describe('Fairy Magic input validation', () => {
  it('distinguishes unknown counters from a known zero state', () => {
    expect(validateFairyMagic(createRefreshedFairyMagic(), 1)).toEqual([]);
    expect(
      validateFairyMagic(
        { effects: [null, null], progress: { kind: 'developing', points: null } },
        1,
      ),
    ).toContainEqual({ kind: 'unknown', field: 'magic.progress.points' });
    expect(
      validateFairyMagic({ effects: [null, null], progress: { kind: 'complete' } }, 1),
    ).toContainEqual({ kind: 'invalid', field: 'magic.progress' });
  });

  it('rejects early effects and distinguishes unknown already learned effects', () => {
    expect(validateFairyMagic(input(25).magic, 24)).toContainEqual({
      kind: 'invalid',
      field: 'magic.effects.0',
    });
    expect(validateFairyMagic(input().magic, 25)).toContainEqual({
      kind: 'unknown',
      field: 'magic.effects.0',
    });
    expect(validateFairyMagic(input(50).magic, 49)).toContainEqual({
      kind: 'invalid',
      field: 'magic.effects.1',
    });
    expect(validateFairyMagic(input(49).magic, 50)).toContainEqual({
      kind: 'unknown',
      field: 'magic.effects.1',
    });
  });

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid counter %s',
    (fire) => {
      expect(validateFairyMagic(input(1, points({ fire })).magic, 1)).toContainEqual({
        kind: 'invalid',
        field: 'magic.progress.points',
      });
    },
  );
});

describe('feeding with magic', () => {
  it('reconstructs Laugh_Lover’s Great Sea example: 14 bronze Weird Eggs', () => {
    let state = {
      ...input(1, points({ fire: 20, lightning: 15, darkness: 15 })),
      baseElement: 'fire' as const,
    };
    for (let n = 0; n < 14; n++) {
      const result = simulated(feedFairyWithMagic(state, 'weird-egg-bronze', catalog));
      // The fixture combines Great Sea element counters with synthetic traits.
      expect(result.magicDecisions).toEqual([]);
      state = { ...result.state, baseElement: 'fire' };
    }
    expect(state.level).toBe(15);
    expect(state.magic.progress).toEqual({
      kind: 'developing',
      points: { fire: 20, water: 0, lightning: 15, light: 14, darkness: 15 },
    });
  });

  it.each([
    ['scent-seeds-bronze', { light: 1 }],
    ['scent-seeds-silver', { light: 2 }],
    ['scent-seeds-gold', { light: 3 }],
    ['mystery-seeds-gold', { darkness: 3 }],
    ['gratitude-crystal-fire-gold', { fire: 3 }],
  ] as const)('uses raw magic contribution for %s regardless of affinity', (foodId, increment) => {
    const result = simulated(feedFairyWithMagic(input(), foodId, catalog));
    expect(result.state.magic.progress).toEqual({ kind: 'developing', points: points(increment) });
  });

  it('preserves unknown history instead of substituting new food for missing points', () => {
    const state: FairyMagicTrainingInput = {
      ...input(24),
      magic: {
        effects: [null, null],
        progress: { kind: 'developing', points: null },
      },
    };
    expect(feedFairyWithMagic(state, 'meat-bronze', catalog).status).toBe('incomplete');
  });

  it('carries element points across level 25', () => {
    const state = input(24, points({ fire: 20 }));
    const result = simulated(
      feedFairyWithMagic(state, 'meat-bronze', catalog),
    );
    expect(result.state.magic.effects).toEqual(['bombos', null]);
    expect(result.state.magic.progress).toEqual({
      kind: 'developing',
      points: points({ fire: 21 }),
    });
    expect(result.magicDecisions).toEqual([{ threshold: 25, level: 25, effect: 'bombos' }]);
  });

  it.each([
    ['meat-bronze', { fire: 20 }, 'bombos'],
    ['bottled-water-silver', { water: 20 }, 'ether'],
    ['deku-nut-gold', { lightning: 20 }, 'quake'],
    ['scent-seeds-gold', { light: 20 }, 'shine'],
    ['mystery-seeds-bronze', { darkness: 20 }, 'shade'],
  ] as const)(
    'learns the stable highest effect at level 50 with %s',
    (foodId, counters, effect) => {
      const state: FairyMagicTrainingInput = {
        ...input(49, points(counters)),
        baseElement: foodId === 'bottled-water-silver' ? 'fire' : 'water',
      };
      const result = simulated(feedFairyWithMagic(state, foodId, catalog));
      expect(result.state.magic.effects).toEqual(['bombos', effect]);
      expect(result.state.magic.progress).toEqual({ kind: 'complete' });
      expect(result.magicDecisions[0]?.threshold).toBe(50);
    },
  );

  it.each([
    [23, 'weird-egg-gold', 26],
    [24, 'weird-egg-silver', 26],
  ] as const)(
    'learns the first effect when skipping level 25 from %s',
    (level, foodId, finalLevel) => {
      const result = simulated(
        feedFairyWithMagic(input(level, points({ light: 20 })), foodId, catalog),
      );
      expect(result.magicDecisions).toEqual([
        { threshold: 25, level: finalLevel, effect: 'shine' },
      ]);
      expect(result.state.magic.effects).toEqual(['shine', null]);
    },
  );

  it('includes the threshold food when deciding the magic effect', () => {
    const state = input(49, points({ fire: 4, light: 2 }));
    const result = simulated(
      feedFairyWithMagic(state, 'weird-egg-gold', catalog),
    );
    expect(result.magicDecisions).toEqual([{ threshold: 50, level: 52, effect: 'shine' }]);
    expect(result.state.magic.effects).toEqual(['bombos', 'shine']);
  });

  it('rejects a tie introduced by the threshold food', () => {
    const state = input(49, points({ fire: 2 }));
    incomplete(feedFairyWithMagic(state, 'weird-egg-silver', catalog), 'magic.tie');
  });

  it('rejects a tie that persists through the threshold feeding', () => {
    const state = input(49, points({ fire: 10, water: 10 }));
    incomplete(feedFairyWithMagic(state, 'weird-egg-bronze', catalog), 'magic.tie');
  });

  it('keeps the level-25 effect while reaching Double Bombos at level 50', () => {
    let state = input();
    for (let n = 0; n < 49; n++) {
      const result = simulated(
        feedFairyWithMagic(state, 'meat-bronze', catalog),
      );
      state = result.state;
    }
    expect(state.level).toBe(50);
    expect(state.baseElement).toBe('water');
    expect(state.magic).toEqual({ effects: ['bombos', 'bombos'], progress: { kind: 'complete' } });
  });

  it('does not recompute magic or need counters after level 50, including at 99', () => {
    for (const level of [50, 98, 99]) {
      const state = input(level);
      const result = simulated(feedFairyWithMagic(state, 'meat-gold', catalog));
      expect(result.state.magic).toEqual(state.magic);
      expect(result.magicDecisions).toEqual([]);
    }
  });

  it('returns no changed state when magic or trait simulation fails', () => {
    const state = input(24, points({ fire: 2 }));
    const snapshot = structuredClone(state);
    const result = feedFairyWithMagic(state, 'weird-egg-silver', catalog);
    expect(result.status).toBe('incomplete');
    expect(result).not.toHaveProperty('state');
    expect(state).toEqual(snapshot);
    expect(feedFairyWithMagic({ ...state, knownSkills: null }, 'meat-bronze', catalog).status).toBe(
      'incomplete',
    );
    expect(feedFairyWithMagic({ ...state, level: 100 }, 'meat-bronze', catalog).status).toBe(
      'invalid',
    );
  });

  it('rejects unsafe integer addition rather than rounding a magic counter', () => {
    const state = input(1, points({ fire: Number.MAX_SAFE_INTEGER }));
    expect(feedFairyWithMagic(state, 'meat-gold', catalog).status).toBe('invalid');
  });

  it('keeps skill events and canonical output across reordered input and catalog data', () => {
    const state = input(49, points({ light: 20 }));
    const snapshot = structuredClone(state);
    const result = simulated(feedFairyWithMagic(state, 'weird-egg-bronze', catalog));
    expect(result.skillUnlocks).toContainEqual({
      skillId: 'dream-sphere',
      when: 'after-feeding',
      level: 50,
    });
    expect(result.magicDecisions).toEqual([{ threshold: 50, level: 50, effect: 'shine' }]);
    expect(
      feedFairyWithMagic(
        {
          ...state,
          activeTraits: [...state.activeTraits].reverse(),
          magic: {
            ...state.magic,
            progress: {
              kind: 'developing',
              points: {
                darkness: 0,
                light: 20,
                lightning: 0,
                water: 0,
                fire: 0,
              },
            },
          },
        },
        'weird-egg-bronze',
        { foods: [...fairyFoods].reverse(), skills: [...fairySkills].reverse() },
      ),
    ).toEqual(result);
    expect(state).toEqual(snapshot);
  });

  it('provides a fresh magic state for a refresh without changing the old one', () => {
    const state = input(99);
    const refreshed = createRefreshedFairyMagic();
    expect(refreshed).toEqual({
      effects: [null, null],
      progress: { kind: 'developing', points: points() },
    });
    expect(state.magic.effects).toEqual(['bombos', 'ether']);
    expect(refreshed).not.toBe(createRefreshedFairyMagic());
  });
});

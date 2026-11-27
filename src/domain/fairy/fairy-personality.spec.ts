import { describe, expect, it } from 'vitest';
import {
  refreshFairyPersonality,
  validateFairyPersonality,
  type FairyPersonalityInput,
} from './fairy-personality';

function reference(): FairyPersonalityInput {
  return {
    level: 99,
    activeTraits: [
      { trait: 'smiley', value: 125 },
      { trait: 'sparkly', value: 119 },
      { trait: 'valiant', value: 18 },
      { trait: 'friendly', value: 92 },
      { trait: 'shrewd', value: 180 },
    ],
    baseValues: {
      aspiring: 0,
      dizzy: 0,
      eager: 0,
      friendly: 40,
      relaxed: 0,
      resolute: 0,
      shrewd: 40,
      smiley: 60,
      sparkly: 60,
      valiant: 40,
    },
  };
}

describe('refreshFairyPersonality', () => {
  it('reproduces Tables’ DE example including the removed trait bonus', () => {
    const result = refreshFairyPersonality(reference(), { remove: 'valiant', add: 'relaxed' });
    expect(result.status).toBe('valid');
    if (result.status !== 'valid') throw new Error('Expected valid reference');
    expect(result.personality.activeTraits).toEqual([
      { trait: 'friendly', value: 49 },
      { trait: 'relaxed', value: 0 },
      { trait: 'shrewd', value: 58 },
      { trait: 'smiley', value: 72 },
      { trait: 'sparkly', value: 71 },
    ]);
    expect(result.personality.baseValues.valiant).toBe(41);
    expect(result.personality.level).toBe(1);
    const returned = refreshFairyPersonality(
      { ...result.personality, level: 99 },
      { remove: 'relaxed', add: 'valiant' },
    );
    expect(returned.status).toBe('valid');
    if (returned.status === 'valid') {
      expect(returned.personality.activeTraits).toContainEqual({ trait: 'valiant', value: 41 });
    }
  });

  it('reproduces markuskunn’s first observed refresh without swapping', () => {
    const input: FairyPersonalityInput = {
      level: 99,
      activeTraits: [
        { trait: 'relaxed', value: 20 },
        { trait: 'aspiring', value: 40 },
        { trait: 'resolute', value: 0 },
        { trait: 'smiley', value: 30 },
        { trait: 'dizzy', value: 206 },
      ],
      baseValues: {
        ...reference().baseValues,
        friendly: 0,
        shrewd: 0,
        sparkly: 0,
        valiant: 0,
        relaxed: 20,
        aspiring: 40,
        resolute: 40,
        smiley: 20,
        dizzy: 20,
      },
    };
    const result = refreshFairyPersonality(input);
    expect(result.status).toBe('valid');
    if (result.status === 'valid') {
      expect(result.personality.activeTraits).toEqual([
        { trait: 'aspiring', value: 44 },
        { trait: 'dizzy', value: 40 },
        { trait: 'relaxed', value: 22 },
        { trait: 'resolute', value: 40 },
        { trait: 'smiley', value: 23 },
      ]);
    }
  });

  it('rounds down, caps at 255 and leaves inactive bases unchanged', () => {
    const input = reference();
    const result = refreshFairyPersonality({
      ...input,
      baseValues: { ...input.baseValues, smiley: 250, dizzy: 37 },
      activeTraits: input.activeTraits.map((entry) =>
        entry.trait === 'friendly' ? { ...entry, value: 199 } : entry,
      ),
    });
    expect(result.status).toBe('valid');
    if (result.status === 'valid') {
      expect(result.personality.baseValues.smiley).toBe(255);
      expect(result.personality.baseValues.friendly).toBe(59);
      expect(result.personality.baseValues.dizzy).toBe(37);
    }
  });

  it('preserves input and canonicalizes all 120 active trait permutations', () => {
    const input = reference();
    const snapshot = structuredClone(input);
    const expected = refreshFairyPersonality(input);
    function permutations<T>(items: readonly T[]): T[][] {
      return items.length === 0
        ? [[]]
        : items.flatMap((item, index) =>
            permutations(items.filter((_, i) => i !== index)).map((rest) => [item, ...rest]),
          );
    }
    const orders = permutations(input.activeTraits);
    expect(orders).toHaveLength(120);
    for (const activeTraits of orders) {
      expect(refreshFairyPersonality({ ...input, activeTraits })).toEqual(expected);
    }
    expect(input).toEqual(snapshot);
  });

  it('keeps unknown bases distinct from zero', () => {
    const input = reference();
    expect(
      refreshFairyPersonality({ ...input, baseValues: { ...input.baseValues, dizzy: null } })
        .status,
    ).toBe('incomplete');
    expect(refreshFairyPersonality({ ...input, level: null }).status).toBe('incomplete');
  });

  it('rejects duplicate traits, illegal values, levels and swaps', () => {
    const input = reference();
    expect(refreshFairyPersonality({ ...input, level: 98 }).status).toBe('invalid');
    expect(refreshFairyPersonality(input, { remove: 'valiant', add: 'smiley' }).status).toBe(
      'invalid',
    );
    expect(refreshFairyPersonality(input, { remove: 'dizzy', add: 'relaxed' }).status).toBe(
      'invalid',
    );
    expect(
      refreshFairyPersonality({ ...input, activeTraits: Array(5).fill(input.activeTraits[0]) })
        .status,
    ).toBe('invalid');
    for (const value of [-1, 256, 0.5, NaN, Infinity]) {
      expect(
        validateFairyPersonality({ ...input, baseValues: { ...input.baseValues, dizzy: value } }),
      ).toContainEqual({ kind: 'invalid', field: 'baseValues.dizzy' });
    }
  });
});

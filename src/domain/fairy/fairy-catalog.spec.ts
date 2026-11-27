import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { validateFairyCatalog } from '../../../scripts/validation/validate-fairy';
import type { FairyFoodDefinition, FairySkillDefinition } from './fairy-catalog.model';
import { getNewlyUnlockedFairySkills } from './fairy-skills';
import type { ActiveFairyTrait } from './fairy-personality';

function food(id: FairyFoodDefinition['id']): FairyFoodDefinition {
  const entry = fairyFoods.find((entry) => entry.id === id);
  if (!entry) throw new Error(`Missing food ${id}`);
  return entry;
}

function skill(id: FairySkillDefinition['id']): FairySkillDefinition {
  const entry = fairySkills.find((entry) => entry.id === id);
  if (!entry) throw new Error(`Missing skill ${id}`);
  return entry;
}

describe('spreadsheet Fairy catalog', () => {
  it('applies the documented preview and source-supported food corrections', () => {
    expect(food('pumpkin-silver').effects).toMatchObject({ friendly: 5 });
    expect(food('life-tree-fruit-silver').effects).toMatchObject({
      friendly: 5,
      resolute: 5,
      sparkly: 2,
      aspiring: -2,
      // Relaxed has no separate in-game preview.
      relaxed: 0,
    });
    expect(food('life-tree-fruit-silver').source).toEqual({
      sheet: 'Fairy Food Stats',
      row: 58,
    });
  });

  it('validates all 127 food variants and 39 skills', () => {
    expect(fairyFoods).toHaveLength(127);
    expect(fairySkills).toHaveLength(39);
    expect(validateFairyCatalog(fairyFoods, fairySkills)).toEqual([]);
    expect(fairyFoods.filter((entry) => entry.kind === 'gratitude-crystal')).toHaveLength(10);
  });

  it('retains source values and distinguishes seed affinity from magic contribution', () => {
    expect(food('scent-seeds-bronze')).toMatchObject({
      personalityElement: 'darkness',
      magicContribution: { light: 1, darkness: 0 },
      source: { sheet: 'Fairy Food Stats', row: 78 },
    });
    expect(food('mystery-seeds-gold')).toMatchObject({
      personalityElement: 'light',
      magicContribution: { light: 0, darkness: 3 },
    });
    expect(food('pumpkin-soup-gold').name).toBe('Delicious Pumpkin Soup');
    expect(food('weird-egg-bronze').effects).toMatchObject({
      sparkly: 2,
      friendly: -1,
      aspiring: 0,
    });
    expect(food('gratitude-crystal-water-silver').effects).toEqual({
      aspiring: 5,
      dizzy: 5,
      eager: 5,
      friendly: 5,
      relaxed: 5,
      resolute: 5,
      shrewd: 5,
      smiley: 5,
      sparkly: 5,
      valiant: 5,
    });
  });

  it('includes Food Master and corrects Weapon Master+ compared to V1', () => {
    expect(skill('food-master').requirements).toEqual([
      { trait: 'aspiring', minimum: 200 },
      { trait: 'eager', minimum: 225 },
      { trait: 'relaxed', minimum: 225 },
      { trait: 'resolute', minimum: 200 },
    ]);
    expect(skill('weapon-master-plus').requirements).toContainEqual({
      trait: 'friendly',
      minimum: 255,
    });
    expect(skill('extreme-crush-plus').requirements).toContainEqual({
      trait: 'smiley',
      minimum: 255,
    });
  });

  it('detects duplicate IDs, missing variants and corrupt numeric data', () => {
    const original = food('weird-egg-bronze');
    expect(validateFairyCatalog([...fairyFoods, original], fairySkills).length).toBeGreaterThan(0);
    expect(
      validateFairyCatalog(
        fairyFoods.filter((entry) => entry.id !== original.id),
        fairySkills,
      ),
    ).toContainEqual({
      severity: 'error',
      area: 'fairy',
      message: 'Incomplete food family: weird-egg',
    });
    const broken: FairyFoodDefinition = {
      ...original,
      levelGain: 3,
      magicContribution: { ...original.magicContribution, fire: -1 },
    };
    const issues = validateFairyCatalog(
      fairyFoods.map((entry) => (entry.id === original.id ? broken : entry)),
      fairySkills,
    );
    expect(issues.some((issue) => issue.message.startsWith('Invalid quality/level gain'))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.message.startsWith('Invalid magic contribution'))).toBe(
      true,
    );
    const target = skill('food-master');
    expect(
      validateFairyCatalog(
        fairyFoods,
        fairySkills.map((entry) =>
          entry.id === target.id
            ? { ...entry, requirements: [{ trait: 'eager', minimum: 256 }] }
            : entry,
        ),
      ).some((issue) => issue.message === 'Invalid skill requirements: food-master'),
    ).toBe(true);
  });
});

describe('permanent skill unlock detection', () => {
  const active: readonly ActiveFairyTrait[] = [
    { trait: 'aspiring', value: 200 },
    { trait: 'eager', value: 225 },
    { trait: 'relaxed', value: 225 },
    { trait: 'resolute', value: 200 },
    { trait: 'friendly', value: 0 },
  ];

  it('requires every active threshold at the same time', () => {
    expect(getNewlyUnlockedFairySkills(active, [], [skill('food-master')])).toEqual([
      'food-master',
    ]);
    for (const value of [224, null]) {
      expect(
        getNewlyUnlockedFairySkills(
          active.map((entry) => (entry.trait === 'eager' ? { ...entry, value } : entry)),
          [],
          [skill('food-master')],
        ),
      ).toEqual([]);
    }
    expect(
      getNewlyUnlockedFairySkills(
        active.filter((entry) => entry.trait !== 'eager'),
        [],
        [skill('food-master')],
      ),
    ).toEqual([]);
  });

  it('does not relearn known skills and resolves ordering deterministically', () => {
    const known = ['food-master'] as const;
    expect(getNewlyUnlockedFairySkills(active, known, [skill('food-master')])).toEqual([]);
    expect(known).toEqual(['food-master']);
    const inputSnapshot = structuredClone(active);
    const expected = getNewlyUnlockedFairySkills(active, [], fairySkills);
    expect(
      getNewlyUnlockedFairySkills([...active].reverse(), [], [...fairySkills].reverse()),
    ).toEqual(expected);
    expect(active).toEqual(inputSnapshot);
    expect(expected).toContain('food-master');
  });
});

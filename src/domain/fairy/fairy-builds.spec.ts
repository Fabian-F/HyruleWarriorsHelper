import { describe, expect, it } from 'vitest';
import { fairyBuilds } from '../../data/fairy/builds';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { fairyFoods } from '../../data/fairy/foods';
import { validateFairyBuilds } from '../../../scripts/validation/validate-fairy';
import { resolveFairyBuild } from './fairy-builds';
import { evaluateFairyGoals } from './fairy-goals';

describe('suggested Fairy builds', () => {
  it('validates skill references, equipped limits and explanations', () => {
    expect(fairyBuilds.length).toBeGreaterThan(0);
    expect(validateFairyBuilds(fairyBuilds, fairySkills)).toEqual([]);
    const base = fairyBuilds[0];
    expect(validateFairyBuilds([{ ...base, skills: [] }], fairySkills)).not.toEqual([]);
    expect(
      validateFairyBuilds([{ ...base, skills: [...base.skills, ...base.skills] }], fairySkills),
    ).not.toEqual([]);
    expect(validateFairyBuilds(fairyBuilds, [])).not.toEqual([]);
    expect(validateFairyBuilds([base, base], fairySkills)).not.toEqual([]);
    expect(validateFairyBuilds([{ ...base, guidance: '' }], fairySkills)).not.toEqual([]);
  });

  it('resolves independent editable goals without modifying the suggestion', () => {
    const preset = fairyBuilds[0];
    const before = structuredClone(preset);
    const first = resolveFairyBuild(preset);
    const second = resolveFairyBuild(preset);
    expect(first).toEqual({
      skills: ['magic-fountain-plus'],
      buildSkills: ['magic-fountain-plus'],
      magic: ['bombos', 'bombos'],
    });
    expect(first.skills).not.toBe(second.skills);
    expect(first.buildSkills).not.toBe(first.skills);
    expect(first.magic).not.toBe(preset.magic);
    expect(preset).toEqual(before);
  });

  it('requires final magic as well as the learned build skill', () => {
    const state = {
      ...fairyPresets[0].state,
      level: 50,
      knownSkills: ['magic-fountain-plus'] as const,
      magic: { effects: ['bombos', 'bombos'] as const, progress: { kind: 'complete' as const } },
    };
    const catalog = { foods: fairyFoods, skills: fairySkills };
    const goals = resolveFairyBuild(fairyBuilds[0]);
    expect(evaluateFairyGoals(state, goals, catalog).status).toBe('satisfied');
    expect(
      evaluateFairyGoals(
        { ...state, magic: { ...state.magic, effects: ['bombos', 'shade'] } },
        goals,
        catalog,
      ).status,
    ).toBe('unmet');
    expect(evaluateFairyGoals({ ...state, knownSkills: [] }, goals, catalog).status).toBe('unmet');
  });
});

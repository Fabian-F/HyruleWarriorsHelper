import { describe, expect, it } from 'vitest';
import reference from './testing/pastebin/refresh-paths.json';
import { FAIRY_TRAITS } from './fairy-personality';
import { fairySkills } from '../../data/fairy/skills';
import { fairyFoods } from '../../data/fairy/foods';
import { fairyPresets } from '../../data/fairy/presets';
import { getNewlyUnlockedFairySkills } from './fairy-skills';
import {
  simulateFairyActions,
  validateFairyActionPlan,
  type FairyPlanAction,
} from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';

const catalog = { foods: fairyFoods, skills: fairySkills };
const active = (mask: number) => FAIRY_TRAITS.filter((_, index) => mask & (1 << index));
const maskFor = (traits: readonly string[]) =>
  traits.reduce((mask, trait) => mask | (1 << FAIRY_TRAITS.findIndex((id) => id === trait)), 0);
const eligibility = new Map<number, ReturnType<typeof getNewlyUnlockedFairySkills>>();
function eligible(mask: number) {
  let skills = eligibility.get(mask);
  if (!skills) {
    skills = getNewlyUnlockedFairySkills(
      active(mask).map((trait) => ({ trait, value: 255 })),
      [],
      fairySkills,
    );
    eligibility.set(mask, skills);
  }
  return skills;
}

describe('VhxNkbAQ community refresh paths', () => {
  it('pins all nine source tables and 3248 complete paths from eight starting groups', () => {
    expect(reference.traits).toEqual(FAIRY_TRAITS);
    expect(reference.sources.map((source) => source.pathCount)).toEqual([
      8, 612, 4, 474, 486, 472, 16, 612, 564,
    ]);
    expect(reference.groups.reduce((sum, group) => sum + group.paths.length, 0)).toBe(3248);
    expect(reference.notableSkills).toHaveLength(10);
    expect(
      reference.notableSkills.every((id) => fairySkills.some((skill) => skill.id === id)),
    ).toBe(true);
  });

  for (const group of reference.groups) {
    it(`${group.id}: checks every published swap, announced skill and all-39-skill trait coverage`, () => {
      const preset = fairyPresets.find((preset) => preset.id === group.presetId);
      if (!preset) throw new Error(`Missing ${group.presetId}`);
      const start = maskFor(preset.state.activeTraits.map((entry) => entry.trait));
      for (const path of group.paths) {
        const context = `${group.id} path ${path.id}`;
        expect(path.phases.length, context).toBe(group.refreshes + 1);
        expect(path.phases[0][0], context).toBe(start);
        const covered = new Set<string>();
        const announced = new Set<string>();
        path.phases.forEach(([mask, remove, add, skillMask], index) => {
          const phase = `${context}, phase ${index}`;
          expect(active(mask).length, phase).toBe(5);
          const available = eligible(mask);
          for (const skill of available) covered.add(skill);
          reference.notableSkills.forEach((id, bit) => {
            if (!(skillMask & (1 << bit))) return;
            expect(
              available.some((skill) => skill === id),
              `${phase}: ${id} requirements`,
            ).toBe(true);
            expect(announced.has(id), `${phase}: ${id} repeated`).toBe(false);
            announced.add(id);
          });
          if (index === group.refreshes) expect([remove, add], phase).toEqual([-1, -1]);
          else {
            expect(Boolean(mask & (1 << remove)), phase).toBe(true);
            expect(Boolean(mask & (1 << add)), phase).toBe(false);
            expect(path.phases[index + 1][0], phase).toBe(mask ^ (1 << remove) ^ (1 << add));
          }
        });
        expect([...announced].sort(), context).toEqual([...reference.notableSkills].sort());
        // Crucially uses the current complete catalog, not the author's ten notable skills only.
        expect([...covered].sort(), context).toEqual(fairySkills.map((skill) => skill.id).sort());
      }
    });

    it(`${group.id}: executes the first exact swap path with explicitly supplied gold crystals`, () => {
      const preset = fairyPresets.find((preset) => preset.id === group.presetId);
      if (!preset) throw new Error(`Missing ${group.presetId}`);
      const crystal = fairyFoods.find(
        (food) =>
          food.kind === 'gratitude-crystal' &&
          food.quality === 'gold' &&
          food.personalityElement === preset.state.baseElement,
      );
      if (!crystal) throw new Error('Missing matching crystal');
      const path = group.paths[0];
      const actions: FairyPlanAction[] = [];
      for (const [, remove, add] of path.phases) {
        for (let n = 0; n < 33; n++) actions.push({ type: 'feed', foodId: crystal.id });
        if (remove >= 0)
          actions.push({
            type: 'refresh',
            swap: { remove: FAIRY_TRAITS[remove], add: FAIRY_TRAITS[add] },
          });
      }
      const quantity = 33 * path.phases.length;
      const request = {
        initialState: structuredClone(preset.state),
        actions,
        resources: {
          mode: 'inventory' as const,
          allowedFoods: [crystal.id],
          allowGratitudeCrystals: true,
          inventory: [{ foodId: crystal.id, quantity }],
        },
      };
      const result = simulateFairyActions(request, catalog);
      expect(result.status).toBe('simulated');
      if (result.status !== 'simulated') throw new Error(JSON.stringify(result));
      expect(result.cost).toEqual({ additionalRefreshes: group.refreshes, foodPieces: quantity });
      expect(result.finalState.level).toBe(99);
      expect(result.finalState.knownSkills).toEqual(fairySkills.map((skill) => skill.id).sort());
      expect(result.remainingInventory).toEqual([{ foodId: crystal.id, quantity: 0 }]);
      const phaseEnds = [
        ...result.steps.filter((step) => step.action.type === 'refresh').map((step) => step.before),
        result.finalState,
      ];
      path.phases.forEach(([mask, , , skillMask], index) => {
        expect(maskFor(phaseEnds[index].activeTraits.map((entry) => entry.trait))).toBe(mask);
        reference.notableSkills.forEach((id, bit) => {
          if (skillMask & (1 << bit)) expect(phaseEnds[index].knownSkills).toContain(id);
        });
      });
      expect(evaluateFairyGoals(result.finalState, { skills: 'all' }, catalog).status).toBe(
        'satisfied',
      );
      expect(validateFairyActionPlan(request, result, catalog).status).toBe('valid');
    });
  }
});

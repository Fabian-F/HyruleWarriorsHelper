import type { FairySkillId } from './fairy-catalog-ids';
import type { FairyFeedingCatalog, FairyFeedingIssue } from './fairy-feeding';
import { FAIRY_MAGIC_BY_ELEMENT, validateFairyMagic, type FairyMagicEffect } from './fairy-magic';
import type { FairySimulationInput } from './fairy-simulation';

export interface FairyTrainingGoals {
  readonly skills: readonly FairySkillId[] | 'all';
  /** Equipped build, distinct from permanently learning any number of skills. */
  readonly buildSkills?: readonly FairySkillId[];
  /** Unordered pair; duplicates such as Double Bombos are meaningful. */
  readonly magic?: readonly [FairyMagicEffect, FairyMagicEffect];
  readonly minimumLevel?: number;
}
export interface FairyGoalEvaluation {
  readonly status: 'satisfied' | 'unmet' | 'incomplete' | 'invalid';
  readonly requiredSkills: readonly FairySkillId[];
  readonly missingSkills: readonly FairySkillId[] | null;
  readonly requiredSkillSlots: number;
  readonly availableSkillSlots: number | null;
  readonly magicSatisfied: boolean | null;
  readonly minimumLevelSatisfied: boolean | null;
  readonly buildSlotsSatisfied: boolean | null;
  readonly issues: readonly FairyFeedingIssue[];
}

export function getFairySkillSlotCount(level: number | null): number | null {
  if (level === null || !Number.isInteger(level) || level < 1 || level > 99) return null;
  return 1 + Number(level >= 10) + Number(level >= 40) + Number(level >= 70);
}

export function evaluateFairyGoals(
  state: FairySimulationInput,
  goals: FairyTrainingGoals,
  catalog: FairyFeedingCatalog,
): FairyGoalEvaluation {
  const issues: FairyFeedingIssue[] = [];
  const ids = new Set(catalog.skills.map((skill) => skill.id));
  const build = [...new Set(goals.buildSkills ?? [])].sort();
  const required = [
    ...new Set([...(goals.skills === 'all' ? [...ids] : goals.skills), ...build]),
  ].sort();
  if (required.some((id) => !ids.has(id))) issues.push({ kind: 'invalid', field: 'goals.skills' });
  if (build.length > 4) issues.push({ kind: 'invalid', field: 'goals.buildSkills' });
  if (
    goals.minimumLevel !== undefined &&
    (!Number.isInteger(goals.minimumLevel) || goals.minimumLevel < 1 || goals.minimumLevel > 99)
  ) {
    issues.push({ kind: 'invalid', field: 'goals.minimumLevel' });
  }
  if (
    goals.magic &&
    (goals.magic.length !== 2 ||
      goals.magic.some(
        (effect) => !Object.values(FAIRY_MAGIC_BY_ELEMENT).some((value) => value === effect),
      ))
  ) {
    issues.push({ kind: 'invalid', field: 'goals.magic' });
  }
  if (state.level !== null && getFairySkillSlotCount(state.level) === null)
    issues.push({ kind: 'invalid', field: 'level' });
  if (state.knownSkills?.some((id) => !ids.has(id)))
    issues.push({ kind: 'invalid', field: 'knownSkills' });
  issues.push(
    ...validateFairyMagic(state.magic, state.level).filter((issue) => issue.kind === 'invalid'),
  );
  const missing =
    required.length === 0
      ? []
      : state.knownSkills === null
        ? null
        : required.filter((id) => !state.knownSkills?.includes(id));
  const slots = getFairySkillSlotCount(state.level);
  const slotsSatisfied = build.length === 0 ? true : slots === null ? null : slots >= build.length;
  const levelSatisfied =
    goals.minimumLevel === undefined
      ? true
      : state.level === null
        ? null
        : state.level >= goals.minimumLevel;
  let magicSatisfied: boolean | null = true;
  if (goals.magic) {
    const known = state.magic.effects.filter((effect) => effect !== null);
    const target = [...goals.magic];
    const conflicting = known.some((effect) => {
      const index = target.indexOf(effect);
      if (index < 0) return true;
      target.splice(index, 1);
      return false;
    });
    if (conflicting) magicSatisfied = false;
    else if (known.length === 2) magicSatisfied = true;
    else
      magicSatisfied = state.magic.effects.some(
        (effect, index) =>
          effect === null && (state.level === null || state.level >= (index === 0 ? 25 : 50)),
      )
        ? null
        : false;
  }
  if (missing === null) issues.push({ kind: 'unknown', field: 'knownSkills' });
  if (slotsSatisfied === null || levelSatisfied === null)
    issues.push({ kind: 'unknown', field: 'level' });
  if (magicSatisfied === null) issues.push({ kind: 'unknown', field: 'magic.effects' });
  return {
    status: issues.some((issue) => issue.kind === 'invalid')
      ? 'invalid'
      : issues.length
        ? 'incomplete'
        : missing?.length || !slotsSatisfied || !levelSatisfied || !magicSatisfied
          ? 'unmet'
          : 'satisfied',
    requiredSkills: required,
    missingSkills: missing,
    requiredSkillSlots: build.length,
    availableSkillSlots: slots,
    magicSatisfied,
    minimumLevelSatisfied: levelSatisfied,
    buildSlotsSatisfied: slotsSatisfied,
    issues,
  };
}

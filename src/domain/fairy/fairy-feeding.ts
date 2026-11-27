import { isElement, type Element } from '../element.model';
import type { FairyFoodId, FairySkillId } from './fairy-catalog-ids';
import type {
  FairyFoodDefinition,
  FairyFoodEffect,
  FairySkillDefinition,
} from './fairy-catalog.model';
import {
  FAIRY_TRAITS,
  validateFairyPersonality,
  type ActiveFairyTrait,
  type FairyPersonalityInput,
  type FairyPersonalityIssue,
  type FairyTrait,
} from './fairy-personality';
import { getNewlyUnlockedFairySkills } from './fairy-skills';

/** Deliberately only level, personality and permanent skills; not a complete FairyState. */
export interface FairyTrainingInput extends FairyPersonalityInput {
  readonly baseElement: Element | null;
  readonly knownSkills: readonly FairySkillId[] | null;
}

export interface FairyFeedingCatalog {
  readonly foods: readonly FairyFoodDefinition[];
  readonly skills: readonly FairySkillDefinition[];
}

const MATCHING_ELEMENT_EFFECTS = {
  '-5': -2,
  '-2': 1,
  '-1': 2,
  '0': 0,
  '2': 3,
  '5': 6,
  '10': 12,
} as const satisfies Readonly<Record<FairyFoodEffect, number>>;

export function getEffectiveFoodEffects(
  food: FairyFoodDefinition,
  baseElement: Element,
): Readonly<Record<FairyTrait, number>> {
  const effective = (trait: FairyTrait): number => {
    const effect = food.effects[trait];
    if (food.personalityElement !== baseElement) return effect;
    return MATCHING_ELEMENT_EFFECTS[effect];
  };
  return {
    aspiring: effective('aspiring'),
    dizzy: effective('dizzy'),
    eager: effective('eager'),
    friendly: effective('friendly'),
    relaxed: effective('relaxed'),
    resolute: effective('resolute'),
    shrewd: effective('shrewd'),
    smiley: effective('smiley'),
    sparkly: effective('sparkly'),
    valiant: effective('valiant'),
  };
}

export interface FairySkillUnlock {
  readonly skillId: FairySkillId;
  /** Existing eligible skills are normalized before food can lower their values. */
  readonly when: 'before-feeding' | 'after-feeding';
  readonly level: number;
}

export type FairyFeedingIssue =
  FairyPersonalityIssue | { readonly kind: 'unverified'; readonly field: string };

export type FeedFairyTrainingResult =
  | { readonly status: 'invalid' | 'incomplete'; readonly issues: readonly FairyFeedingIssue[] }
  | {
      readonly status: 'simulated';
      readonly state: FairyTrainingInput;
      readonly foodId: FairyFoodId;
      readonly skillUnlocks: readonly FairySkillUnlock[];
      /** Pending decisions for the future magic simulator; no effect is guessed. */
      readonly crossedMagicLevels: readonly (25 | 50)[];
    };

/** Required state for feeding; unknown stored bases remain permissible. */
export function validateFairyTraining(
  input: FairyTrainingInput,
  catalog: FairyFeedingCatalog,
): readonly FairyFeedingIssue[] {
  const issues: FairyFeedingIssue[] = validateFairyPersonality(input).filter(
    (issue) => !(issue.kind === 'unknown' && issue.field.startsWith('baseValues.')),
  );
  if (input.baseElement === null) {
    if (input.level !== 99) issues.push({ kind: 'unknown', field: 'baseElement' });
  } else if (!isElement(input.baseElement)) {
    issues.push({ kind: 'invalid', field: 'baseElement' });
  }
  const catalogSkillIds = new Set(catalog.skills.map((skill) => skill.id));
  if (input.knownSkills === null) issues.push({ kind: 'unknown', field: 'knownSkills' });
  else if (input.knownSkills.some((id) => !catalogSkillIds.has(id))) {
    issues.push({ kind: 'invalid', field: 'knownSkills' });
  }
  return issues;
}

/**
 * Feed exactly one item using validated static catalog data. No batch feeding,
 * magic resolution, trust, inventory or refresh is implied by a simulated result.
 * Unknown bases do not prevent feeding; known malformed bases still fail validation.
 */
export function feedFairyTraining(
  input: FairyTrainingInput,
  foodId: FairyFoodId,
  catalog: FairyFeedingCatalog,
): FeedFairyTrainingResult {
  const issues = [...validateFairyTraining(input, catalog)];
  const food = catalog.foods.find((entry) => entry.id === foodId);
  if (!food) issues.push({ kind: 'invalid', field: 'foodId' });
  if (issues.length) return failure(issues);
  if (!food || input.level === null || input.knownSkills === null) {
    return failure([{ kind: 'unknown', field: 'state' }]);
  }

  const effects = input.level < 99 && input.baseElement !== null
    ? getEffectiveFoodEffects(food, input.baseElement)
    : null;

  const startLevel = input.level;
  const level = Math.min(99, startLevel + food.levelGain);
  const activeTraits: ActiveFairyTrait[] = [];
  // Canonical output, independent of input trait ordering. Bases are never altered by food.
  for (const trait of FAIRY_TRAITS) {
    const entry = input.activeTraits.find((entry) => entry.trait === trait);
    if (!entry) continue;
    if (entry.value === null) return failure([{ kind: 'unknown', field: `activeTraits.${trait}` }]);
    const effect = effects ? effects[trait] : 0;
    activeTraits.push({ trait, value: Math.max(0, Math.min(255, entry.value + effect)) });
  }

  const before = getNewlyUnlockedFairySkills(input.activeTraits, input.knownSkills, catalog.skills);
  const previouslyKnown = [...new Set([...input.knownSkills, ...before])].sort();
  const after = getNewlyUnlockedFairySkills(activeTraits, previouslyKnown, catalog.skills);
  return {
    status: 'simulated',
    foodId,
    state: {
      level,
      activeTraits,
      baseValues: { ...input.baseValues },
      baseElement: input.baseElement,
      knownSkills: [...new Set([...previouslyKnown, ...after])].sort(),
    },
    skillUnlocks: [
      ...before.map((skillId): FairySkillUnlock => ({
        skillId,
        when: 'before-feeding',
        level: startLevel,
      })),
      ...after.map((skillId): FairySkillUnlock => ({ skillId, when: 'after-feeding', level })),
    ],
    crossedMagicLevels: ([25, 50] as const).filter(
      (threshold) => startLevel < threshold && level >= threshold,
    ),
  };
}

function failure(issues: readonly FairyFeedingIssue[]): FeedFairyTrainingResult {
  return {
    status: issues.some((issue) => issue.kind === 'invalid') ? 'invalid' : 'incomplete',
    issues,
  };
}

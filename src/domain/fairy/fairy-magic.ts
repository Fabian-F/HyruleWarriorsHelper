import { ELEMENTS, type Element } from '../element.model';
import type { FairyFoodId } from './fairy-catalog-ids';
import {
  feedFairyTraining,
  type FairyTrainingInput,
  type FairyFeedingCatalog,
  type FairyFeedingIssue,
  type FairySkillUnlock,
} from './fairy-feeding';

export const FAIRY_MAGIC_BY_ELEMENT = {
  fire: 'bombos',
  water: 'ether',
  lightning: 'quake',
  light: 'shine',
  darkness: 'shade',
} as const satisfies Readonly<Record<Element, string>>;
export type FairyMagicEffect = (typeof FAIRY_MAGIC_BY_ELEMENT)[Element];
export type FairyElementPoints = Readonly<Record<Element, number>>;

export interface FairyMagicInput {
  /** Slots correspond to levels 25 and 50. null at a passed threshold means unknown. */
  readonly effects: readonly [FairyMagicEffect | null, FairyMagicEffect | null];
  /** Only retain counters while another magic decision is pending. Never percentages. */
  readonly progress:
    | { readonly kind: 'developing'; readonly points: FairyElementPoints | null }
    | { readonly kind: 'complete' };
}

export interface FairyMagicTrainingInput extends FairyTrainingInput {
  readonly magic: FairyMagicInput;
}

export interface FairyMagicDecision {
  readonly threshold: 25 | 50;
  /** A gold/silver food can take the actual level past the threshold. */
  readonly level: number;
  readonly effect: FairyMagicEffect;
}

export type FeedFairyWithMagicResult =
  | { readonly status: 'invalid' | 'incomplete'; readonly issues: readonly FairyFeedingIssue[] }
  | {
      readonly status: 'simulated';
      readonly state: FairyMagicTrainingInput;
      readonly foodId: FairyFoodId;
      readonly skillUnlocks: readonly FairySkillUnlock[];
      readonly magicDecisions: readonly FairyMagicDecision[];
    };

export function validateFairyMagic(
  magic: FairyMagicInput,
  level: number | null,
): readonly FairyFeedingIssue[] {
  const issues: FairyFeedingIssue[] = [];
  if (level === null) return [{ kind: 'unknown', field: 'level' }];
  if (!Number.isInteger(level) || level < 1 || level > 99) {
    return [{ kind: 'invalid', field: 'level' }];
  }
  if (magic.effects.length !== 2) issues.push({ kind: 'invalid', field: 'magic.effects' });
  for (const [index, threshold] of ([25, 50] as const).entries()) {
    const effect = magic.effects[index];
    if (
      effect !== null &&
      !Object.values(FAIRY_MAGIC_BY_ELEMENT).some((value) => value === effect)
    ) {
      issues.push({ kind: 'invalid', field: `magic.effects.${index}` });
    } else if (level < threshold && effect !== null) {
      issues.push({ kind: 'invalid', field: `magic.effects.${index}` });
    } else if (level >= threshold && effect === null) {
      issues.push({ kind: 'unknown', field: `magic.effects.${index}` });
    }
  }
  if (
    (level < 50 && magic.progress.kind !== 'developing') ||
    (level >= 50 && magic.progress.kind !== 'complete')
  ) {
    issues.push({ kind: 'invalid', field: 'magic.progress' });
  }
  if (magic.progress.kind === 'developing') {
    const points = magic.progress.points;
    if (points === null) issues.push({ kind: 'unknown', field: 'magic.progress.points' });
    else if (
      Object.keys(points).length !== ELEMENTS.length ||
      ELEMENTS.some((element) => !Number.isSafeInteger(points[element]) || points[element] < 0)
    ) {
      issues.push({ kind: 'invalid', field: 'magic.progress.points' });
    }
  }
  return issues;
}

/** Magic portion of a refresh only. The caller must enforce level 99 and refresh other state. */
export function createRefreshedFairyMagic(): FairyMagicInput {
  return {
    effects: [null, null],
    progress: {
      kind: 'developing',
      points: { fire: 0, water: 0, lightning: 0, light: 0, darkness: 0 },
    },
  };
}

/** Atomic single feeding: delegates traits/level/skills to the existing simulator. Trust is not modeled. */
export function feedFairyWithMagic(
  input: FairyMagicTrainingInput,
  foodId: FairyFoodId,
  catalog: FairyFeedingCatalog,
): FeedFairyWithMagicResult {
  const training = feedFairyTraining(input, foodId, catalog);
  const issues = [
    ...validateFairyMagic(input.magic, input.level),
    ...(training.status === 'simulated' ? [] : training.issues),
  ];
  if (issues.length) return failure(issues);
  if (training.status !== 'simulated') return training;
  const startLevel = input.level;
  const level = training.state.level;
  if (startLevel === null || level === null) return failure([{ kind: 'unknown', field: 'level' }]);
  const food = catalog.foods.find((entry) => entry.id === foodId);
  if (!food) return failure([{ kind: 'invalid', field: 'foodId' }]);

  if (input.magic.progress.kind === 'complete') {
    return {
      status: 'simulated',
      foodId,
      skillUnlocks: training.skillUnlocks,
      state: {
        ...training.state,
        magic: { effects: [...input.magic.effects], progress: { kind: 'complete' } },
      },
      magicDecisions: [],
    };
  }
  const points = input.magic.progress.points;
  if (points === null) return failure([{ kind: 'unknown', field: 'magic.progress.points' }]);
  const updated: FairyElementPoints = {
    fire: points.fire + food.magicContribution.fire,
    water: points.water + food.magicContribution.water,
    lightning: points.lightning + food.magicContribution.lightning,
    light: points.light + food.magicContribution.light,
    darkness: points.darkness + food.magicContribution.darkness,
  };
  if (ELEMENTS.some((element) => !Number.isSafeInteger(updated[element]))) {
    return failure([{ kind: 'invalid', field: 'magic.progress.points' }]);
  }
  const effects: [FairyMagicEffect | null, FairyMagicEffect | null] = [...input.magic.effects];
  const decisions: FairyMagicDecision[] = [];
  for (const threshold of training.crossedMagicLevels) {
    const leadingElements = leaders(updated);
    if (leadingElements.length !== 1) {
      return failure([{ kind: 'unverified', field: 'magic.tie' }]);
    }
    const effect = FAIRY_MAGIC_BY_ELEMENT[leadingElements[0]];
    effects[threshold === 25 ? 0 : 1] = effect;
    decisions.push({ threshold, level, effect });
  }
  return {
    status: 'simulated',
    foodId,
    state: {
      ...training.state,
      magic: {
        effects,
        progress: level >= 50 ? { kind: 'complete' } : { kind: 'developing', points: updated },
      },
    },
    skillUnlocks: training.skillUnlocks,
    magicDecisions: decisions,
  };
}

function leaders(points: FairyElementPoints): readonly Element[] {
  const maximum = Math.max(...ELEMENTS.map((element) => points[element]));
  return ELEMENTS.filter((element) => points[element] === maximum);
}

function failure(issues: readonly FairyFeedingIssue[]): FeedFairyWithMagicResult {
  return {
    status: issues.some((issue) => issue.kind === 'invalid') ? 'invalid' : 'incomplete',
    issues,
  };
}

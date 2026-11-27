/** Canonical Definitive Edition trait IDs; V1 aliases are intentionally not retained. */
export const FAIRY_TRAITS = [
  'aspiring',
  'dizzy',
  'eager',
  'friendly',
  'relaxed',
  'resolute',
  'shrewd',
  'smiley',
  'sparkly',
  'valiant',
] as const;
export type FairyTrait = (typeof FAIRY_TRAITS)[number];

export interface ActiveFairyTrait {
  readonly trait: FairyTrait;
  /** null means unknown, never an implicit zero. */
  readonly value: number | null;
  /** School shows zero remaining: display-only bound; value stays unknown to simulation. */
  readonly minimum?: number;
}

/** Personality-only input. Magic, trust and learned skills are outside this calculation. */
export interface FairyPersonalityInput {
  readonly level: number | null;
  readonly activeTraits: readonly ActiveFairyTrait[];
  readonly baseValues: Readonly<Record<FairyTrait, number | null>>;
}

export interface FairyPersonalityIssue {
  readonly kind: 'invalid' | 'unknown';
  readonly field: string;
}

function isTrait(value: string): value is FairyTrait {
  return FAIRY_TRAITS.some((trait) => trait === value);
}

function isIntegerInRange(value: number, maximum: number, minimum = 0): boolean {
  return Number.isInteger(value) && value >= minimum && value <= maximum;
}

export function validateFairyPersonality(
  input: FairyPersonalityInput,
): readonly FairyPersonalityIssue[] {
  const issues: FairyPersonalityIssue[] = [];
  if (input.level === null) issues.push({ kind: 'unknown', field: 'level' });
  else if (!isIntegerInRange(input.level, 99, 1)) {
    issues.push({ kind: 'invalid', field: 'level' });
  }
  if (
    input.activeTraits.length !== 5 ||
    new Set(input.activeTraits.map((entry) => entry.trait)).size !== 5
  ) {
    issues.push({ kind: 'invalid', field: 'activeTraits' });
  }
  for (const entry of input.activeTraits) {
    if (!isTrait(entry.trait)) issues.push({ kind: 'invalid', field: 'activeTraits' });
    if (
      entry.minimum !== undefined &&
      (entry.value !== null || !isIntegerInRange(entry.minimum, 254, 1))
    ) {
      issues.push({ kind: 'invalid', field: `activeTraits.${entry.trait}.minimum` });
    }
    if (entry.value === null) {
      issues.push({ kind: 'unknown', field: `activeTraits.${entry.trait}` });
    } else if (!isIntegerInRange(entry.value, 255)) {
      issues.push({ kind: 'invalid', field: `activeTraits.${entry.trait}` });
    }
  }
  for (const trait of FAIRY_TRAITS) {
    const value = input.baseValues[trait];
    if (value === null) issues.push({ kind: 'unknown', field: `baseValues.${trait}` });
    else if (!isIntegerInRange(value, 255)) {
      issues.push({ kind: 'invalid', field: `baseValues.${trait}` });
    }
  }
  return issues;
}

export interface FairyTraitSwap {
  readonly remove: FairyTrait;
  readonly add: FairyTrait;
}

export type RefreshPersonalityResult =
  | { readonly status: 'invalid' | 'incomplete'; readonly issues: readonly FairyPersonalityIssue[] }
  | { readonly status: 'valid'; readonly personality: FairyPersonalityInput };

/** Only the personality part of a refresh, not a complete fairy state transition. */
export function refreshFairyPersonality(
  input: FairyPersonalityInput,
  swap?: FairyTraitSwap,
): RefreshPersonalityResult {
  const issues = [...validateFairyPersonality(input)];
  if (input.level !== null && input.level !== 99) {
    issues.push({ kind: 'invalid', field: 'refresh.level' });
  }
  if (
    swap &&
    (!isTrait(swap.add) ||
      !isTrait(swap.remove) ||
      !input.activeTraits.some((entry) => entry.trait === swap.remove) ||
      input.activeTraits.some((entry) => entry.trait === swap.add))
  ) {
    issues.push({ kind: 'invalid', field: 'refresh.swap' });
  }
  if (issues.length) {
    return {
      status: issues.some((issue) => issue.kind === 'invalid') ? 'invalid' : 'incomplete',
      issues,
    };
  }

  const baseValues = { ...input.baseValues };
  for (const entry of input.activeTraits) {
    const base = baseValues[entry.trait];
    // Explicit narrowing also keeps missing information out of exact calculations.
    if (base === null || entry.value === null) {
      return { status: 'incomplete', issues: [{ kind: 'unknown', field: entry.trait }] };
    }
    baseValues[entry.trait] = Math.min(255, base + Math.floor(entry.value / 10));
  }
  const active = new Set(input.activeTraits.map((entry) => entry.trait));
  if (swap) {
    active.delete(swap.remove);
    active.add(swap.add);
  }
  return {
    status: 'valid',
    personality: {
      level: 1,
      baseValues,
      activeTraits: FAIRY_TRAITS.filter((trait) => active.has(trait)).map((trait) => ({
        trait,
        value: baseValues[trait],
      })),
    },
  };
}

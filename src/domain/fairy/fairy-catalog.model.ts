import type { Element } from '../element.model';
import type { FairyTrait } from './fairy-personality';
import type { FairyFoodId, FairySkillId } from './fairy-catalog-ids';

export const FAIRY_FOOD_QUALITIES = ['bronze', 'silver', 'gold'] as const;
export type FairyFoodQuality = (typeof FAIRY_FOOD_QUALITIES)[number];
export const FAIRY_FOOD_CATEGORIES = ['feast', 'drink', 'plant', 'fish', 'weird'] as const;
export type FairyFoodCategory = (typeof FAIRY_FOOD_CATEGORIES)[number];
export type FairyFoodEffect = -5 | -2 | -1 | 0 | 2 | 5 | 10;

export interface FairySourceRow {
  readonly sheet: 'Fairy Food Stats' | 'Fairy Skills';
  /** One-based spreadsheet row, retained in the CSV snapshot. */
  readonly row: number;
}

export interface FairyFoodDefinition {
  readonly id: FairyFoodId;
  readonly name: string;
  readonly kind: 'food' | 'gratitude-crystal';
  readonly quality: FairyFoodQuality;
  readonly category: FairyFoodCategory;
  readonly levelGain: 1 | 2 | 3;
  readonly personalityElement: Element;
  /** Raw element contribution from the source; magic decision rules remain separate. */
  readonly magicContribution: Readonly<Record<Element, number>>;
  readonly effects: Readonly<Record<FairyTrait, FairyFoodEffect>>;
  readonly source: FairySourceRow;
}

export interface FairySkillRequirement {
  readonly trait: FairyTrait;
  readonly minimum: number;
}

export interface FairySkillDefinition {
  readonly id: FairySkillId;
  readonly name: string;
  readonly description: string;
  /** Source wording, not executable duration/charge or trust formulas. */
  readonly usage: string;
  readonly requirements: readonly FairySkillRequirement[];
  readonly source: FairySourceRow;
}

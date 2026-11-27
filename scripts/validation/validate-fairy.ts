import { validateFairyFoodSources } from './validate-fairy-food-sources';
import { fairyBuilds } from '../../src/data/fairy/builds';
import type { FairyBuildDefinition } from '../../src/domain/fairy/fairy-builds';
import { fairyPresets } from '../../src/data/fairy/presets';
import type { FairyPresetDefinition } from '../../src/domain/fairy/fairy-presets';
import { simulateFairyActions } from '../../src/domain/fairy/fairy-simulation';
import { loadMap } from '../../src/domain/maps/map-loader';
import { getFairyRewardKind } from '../../src/domain/maps/fairy-reward';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import { ELEMENTS } from '../../src/domain/element.model';
import {
  FAIRY_FOOD_CATEGORIES,
  FAIRY_FOOD_QUALITIES,
  type FairyFoodDefinition,
  type FairySkillDefinition,
} from '../../src/domain/fairy/fairy-catalog.model';
import { FAIRY_TRAITS } from '../../src/domain/fairy/fairy-personality';
import type { ValidationIssue } from './validation';

interface FairyValidationIssue extends ValidationIssue {
  readonly area: 'fairy';
}

export function validateFairyCatalog(
  foods: readonly FairyFoodDefinition[],
  skills: readonly FairySkillDefinition[],
): FairyValidationIssue[] {
  const issues: FairyValidationIssue[] = [];
  const report = (message: string) => issues.push({ severity: 'error', area: 'fairy', message });
  const sourceRows = new Set<string>();
  const checkIdentity = (entries: readonly (FairyFoodDefinition | FairySkillDefinition)[]) => {
    const ids = new Set<string>();
    for (const entry of entries) {
      if (ids.has(entry.id)) report(`Duplicate ID: ${entry.id}`);
      ids.add(entry.id);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id) || !entry.name.trim()) {
        report(`Invalid identity: ${entry.id}`);
      }
      const key = `${entry.source.sheet}/${entry.source.row}`;
      if (sourceRows.has(key) || !Number.isSafeInteger(entry.source.row) || entry.source.row < 1) {
        report(`Invalid or duplicate source: ${entry.id}`);
      }
      sourceRows.add(key);
    }
  };
  checkIdentity(foods);
  checkIdentity(skills);
  if (!foods.length || !skills.length) report('Empty Fairy catalog');
  const levels = { bronze: 1, silver: 2, gold: 3 };
  const allowedEffects = new Set([-5, -2, -1, 0, 2, 5, 10]);
  const families = new Map<string, Set<string>>();
  for (const food of foods) {
    if (!food.id.endsWith(`-${food.quality}`)) report(`ID/quality mismatch: ${food.id}`);
    const family = food.id.replace(/-(bronze|silver|gold)$/, '');
    const qualities = families.get(family) ?? new Set<string>();
    qualities.add(food.quality);
    families.set(family, qualities);
    if (!FAIRY_FOOD_QUALITIES.includes(food.quality) || food.levelGain !== levels[food.quality]) {
      report(`Invalid quality/level gain: ${food.id}`);
    }
    if (
      !FAIRY_FOOD_CATEGORIES.includes(food.category) ||
      !ELEMENTS.includes(food.personalityElement)
    ) {
      report(`Invalid category/element: ${food.id}`);
    }
    if (food.source.sheet !== 'Fairy Food Stats') report(`Wrong source sheet: ${food.id}`);
    if (
      Object.keys(food.effects).length !== FAIRY_TRAITS.length ||
      FAIRY_TRAITS.some((trait) => !allowedEffects.has(food.effects[trait]))
    ) {
      report(`Invalid or missing personality effects: ${food.id}`);
    }
    const contributions = ELEMENTS.map((element) => food.magicContribution[element]);
    if (
      Object.keys(food.magicContribution).length !== ELEMENTS.length ||
      contributions.some((value) => !Number.isInteger(value) || value < 0) ||
      contributions.filter((value) => value > 0).length !== 1 ||
      contributions.reduce((sum, value) => sum + value, 0) !== food.levelGain
    ) {
      report(`Invalid magic contribution: ${food.id}`);
    }
    if (food.kind !== 'food' && food.kind !== 'gratitude-crystal')
      report(`Invalid food kind: ${food.id}`);
    if (
      food.kind === 'gratitude-crystal' &&
      (food.quality === 'bronze' ||
        food.category !== 'feast' ||
        FAIRY_TRAITS.some(
          (trait) => food.effects[trait] !== (food.quality === 'silver' ? 5 : 10),
        ) ||
        food.magicContribution[food.personalityElement] !== food.levelGain)
    ) {
      report(`Invalid Gratitude Crystal: ${food.id}`);
    }
  }
  for (const [family, qualities] of families) {
    const expected = family.startsWith('gratitude-crystal-')
      ? ['silver', 'gold']
      : FAIRY_FOOD_QUALITIES;
    if (qualities.size !== expected.length || expected.some((quality) => !qualities.has(quality))) {
      report(`Incomplete food family: ${family}`);
    }
  }
  for (const element of ELEMENTS) {
    if (!families.has(`gratitude-crystal-${element}`))
      report(`Missing crystal element: ${element}`);
  }
  for (const skill of skills) {
    if (!skill.description.trim() || !skill.usage.trim())
      report(`Missing skill metadata: ${skill.id}`);
    if (skill.source.sheet !== 'Fairy Skills') report(`Wrong source sheet: ${skill.id}`);
    const traits = skill.requirements.map((entry) => entry.trait);
    if (
      !traits.length ||
      traits.length > 5 ||
      new Set(traits).size !== traits.length ||
      skill.requirements.some(
        (entry) =>
          !FAIRY_TRAITS.includes(entry.trait) ||
          !Number.isInteger(entry.minimum) ||
          entry.minimum < 1 ||
          entry.minimum > 255,
      )
    ) {
      report(`Invalid skill requirements: ${skill.id}`);
    }
  }
  return issues;
}

export async function validateFairyPresets(
  presets: readonly FairyPresetDefinition[],
): Promise<FairyValidationIssue[]> {
  const issues: FairyValidationIssue[] = [];
  const ids = new Set<string>();
  for (const preset of presets) {
    const report = (message: string) =>
      issues.push({ severity: 'error', area: 'fairy', message: `${preset.id}: ${message}` });
    if (ids.has(preset.id)) report('Duplicate preset ID');
    ids.add(preset.id);
    if (
      preset.state.level !== 1 ||
      preset.state.refreshCount !== 0 ||
      preset.verification !== 'community-documented'
    )
      report('Invalid fresh-fairy identity');
    const active = new Set(preset.state.activeTraits.map((entry) => entry.trait));
    if (
      FAIRY_TRAITS.some(
        (trait) =>
          preset.state.baseValues[trait] !==
          (active.has(trait)
            ? preset.state.activeTraits.find((entry) => entry.trait === trait)?.value
            : 0),
      )
    )
      report('Invalid fresh bases');
    const replay = simulateFairyActions(
      {
        initialState: preset.state,
        actions: [],
        resources: {
          mode: 'unlimited',
          allowedFoods: [],
          allowGratitudeCrystals: false,
        },
      },
      { foods: fairyFoods, skills: fairySkills },
    );
    if (replay.status !== 'simulated') report('Incomplete or invalid start state');
    const map = await loadMap(preset.mapId);
    const tile = map.tiles.find((tile) => tile.id === preset.tileId);
    if (
      !tile?.rewards?.treasure?.some(
        (reward) => reward.type === 'fairy' && getFairyRewardKind(reward.content) === 'fairy',
      )
    )
      report('No fairy reward at preset location');
  }
  return issues;
}
export function validateFairyBuilds(
  builds: readonly FairyBuildDefinition[],
  skills: readonly FairySkillDefinition[],
): FairyValidationIssue[] {
  const issues: FairyValidationIssue[] = [];
  const ids = new Set<string>();
  for (const build of builds) {
    const report = (message: string) =>
      issues.push({ severity: 'error', area: 'fairy', message: `Build ${build.id}: ${message}` });
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(build.id) || ids.has(build.id))
      report('Invalid or duplicate ID');
    ids.add(build.id);
    if (
      ![build.name, build.description, build.guidance, build.source.title].every(
        (text) => text.trim().length,
      )
    )
      report('Missing explanation or source title');
    if (!/^https:\/\//.test(build.source.url)) report('Missing HTTPS source');
    if (
      !build.skills.length ||
      build.skills.length > 4 ||
      new Set(build.skills).size !== build.skills.length ||
      build.skills.some((id) => !skills.some((skill) => skill.id === id))
    )
      report('Expected one to four unique known skills');
    if (
      build.magic &&
      (build.magic.length !== 2 ||
        build.magic.some(
          (effect) => !['bombos', 'ether', 'quake', 'shine', 'shade'].includes(effect),
        ))
    )
      report('Invalid target magic');
  }
  return issues;
}
export async function validateFairy(): Promise<FairyValidationIssue[]> {
  return [
    ...validateFairyCatalog(fairyFoods, fairySkills),
    ...validateFairyBuilds(fairyBuilds, fairySkills),
    ...(await validateFairyPresets(fairyPresets)),
    ...(await validateFairyFoodSources()),
  ];
}

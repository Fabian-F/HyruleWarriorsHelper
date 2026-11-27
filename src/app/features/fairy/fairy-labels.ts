import { fairyFoods } from '../../../data/fairy/foods';
import { fairySkills } from '../../../data/fairy/skills';
import type { FairyFoodId, FairySkillId } from '../../../domain/fairy/fairy-catalog-ids';
import type { FairyFeedingIssue } from '../../../domain/fairy/fairy-feeding';

export function skillName(id: FairySkillId): string {
  return fairySkills.find((skill) => skill.id === id)?.name ?? id;
}
export function foodName(id: FairyFoodId): string {
  const food = fairyFoods.find((food) => food.id === id);
  if (!food) return id;
  return `${food.name}${food.kind === 'gratitude-crystal' ? ` - ${food.personalityElement}` : ''} - ${food.quality}`;
}
export function describeFairyIssue(issue: FairyFeedingIssue): string {
  if (issue.kind === 'unverified' && issue.field === 'magic.tie')
    return 'The search skipped a feeding because the highest element points would be tied at level 25 or 50.';
  if (issue.kind === 'unverified') return 'This transition could not be calculated.';
  const fields: Readonly<Record<string, string>> = {
    level: 'current level',
    baseElement: 'base element',
    activeTraits: 'exactly five different active traits',
    knownSkills: 'known skill history',
    refreshCount: 'refresh count',
    'magic.effects.0': 'the effect learned at level 25',
    'magic.effects.1': 'the effect learned at level 50',
    'magic.effects': 'learned magic effects',
    'magic.progress': 'magic development stage',
    'magic.progress.points': 'exact element points',
    'goals.buildSkills': 'a build of at most four different skills',
    'goals.minimumLevel': 'a target level from 1 to 99',
    'refreshCount.limit': 'refresh counter behavior at its maximum',
  };
  const label =
    fields[issue.field] ??
    issue.field
      .replace('baseValues.', 'stored base: ')
      .replace('activeTraits.', 'current value: ')
      .replace('limits.', 'search limit: ')
      .replace('resources.inventory.', 'inventory: ');
  return `${issue.kind === 'unknown' ? 'Missing information' : 'Check input'}: ${label}.`;
}

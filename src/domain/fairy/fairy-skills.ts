import type { FairySkillId } from './fairy-catalog-ids';
import type { FairySkillDefinition } from './fairy-catalog.model';
import type { ActiveFairyTrait } from './fairy-personality';

/** Call after a validated state change. Unknown/inactive traits cannot satisfy requirements. */
export function getNewlyUnlockedFairySkills(
  activeTraits: readonly ActiveFairyTrait[],
  knownSkills: readonly FairySkillId[],
  catalog: readonly FairySkillDefinition[],
): readonly FairySkillId[] {
  const active = new Map(activeTraits.map((entry) => [entry.trait, entry.value]));
  const known = new Set(knownSkills);
  return catalog
    .filter(
      (skill) =>
        !known.has(skill.id) &&
        skill.requirements.every((requirement) => {
          const value = active.get(requirement.trait);
          return typeof value === 'number' && value >= requirement.minimum;
        }),
    )
    .map((skill) => skill.id)
    .sort();
}

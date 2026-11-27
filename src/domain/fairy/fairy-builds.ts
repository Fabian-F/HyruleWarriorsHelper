import type { FairySkillId } from './fairy-catalog-ids';
import type { FairyMagicEffect } from './fairy-magic';
import type { FairyTrainingGoals } from './fairy-goals';

/** A suggested equipped build; choosing it never changes the fairy or available resources. */
export interface FairyBuildDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly guidance: string;
  readonly skills: readonly FairySkillId[];
  readonly magic?: readonly [FairyMagicEffect, FairyMagicEffect];
  readonly source: { readonly title: string; readonly url: string };
}

export function resolveFairyBuild(build: FairyBuildDefinition): FairyTrainingGoals {
  return {
    skills: [...build.skills],
    buildSkills: [...build.skills],
    ...(build.magic ? { magic: [...build.magic] as const } : {}),
  };
}

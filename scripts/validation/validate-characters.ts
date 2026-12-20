import { legendMissions } from '../../src/data/legend/missions';
import {
  badgeRequirementsSource,
  characterBadgeRequirements,
} from '../../src/data/characters/badge-requirements';
import { getBadgeRequirementIssues } from './validate-badge-requirements';
import { existsSync, readdirSync } from 'node:fs';
import { characters, isCharacterId } from '../../src/data/characters';
import { getOutfit, outfits } from '../../src/data/characters/outfits';
import { recommendedBuilds } from '../../src/data/characters/recommended-builds';
import { weapons } from '../../src/data/weapons';
import { getBuildIssues } from '../../src/domain/characters/recommended-builds';
import { collectCharacterRewards } from '../../src/domain/characters/character-rewards';
import { characterRewardLocations } from '../../src/data/characters/reward-locations';
import { mapMetadata } from '../../src/data/maps/map-metadata';
import { loadMap } from '../../src/domain/maps/map-loader';
import type { ValidationIssue } from './validation';

export async function validateCharacters(): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [
    ...getBuildIssues(recommendedBuilds),
    ...getBadgeRequirementIssues(characterBadgeRequirements),
  ].map((message) => ({
    severity: 'error',
    message,
  }));
  for (const { materialId, quantity } of badgeRequirementsSource.verifiedTotals) {
    const total = characterBadgeRequirements.reduce(
      (sum, entry) =>
        sum + (entry.materials.find((item) => item.materialId === materialId)?.quantity ?? 0),
      0,
    );
    if (total !== quantity) {
      issues.push({
        severity: 'warning',
        message: `Badge total for ${materialId} is ${total}, expected ${quantity}.`,
      });
    }
  }
  const error = (message: string) => issues.push({ severity: 'error', message });
  const image = (path: string) => {
    if (!existsSync(`public/${path}`)) error(`Missing character content image: ${path}`);
  };
  const seen = new Set<string>();
  for (const character of characters) {
    if (seen.has(character.id)) error(`Duplicate character: ${character.id}`);
    seen.add(character.id);
    if (!character.name.trim()) error(`Empty character name: ${character.id}`);
    image(`enemies/${character.id}.webp`);
  }
  for (const weapon of weapons) image(`weapons/${weapon.id}.webp`);
  if (existsSync('public/weapons')) {
    for (const file of readdirSync('public/weapons', { withFileTypes: true })) {
      if (file.isDirectory() && file.name === '_unlabeled') continue;
      if (
        !file.isFile() ||
        !file.name.endsWith('.webp') ||
        !weapons.some((weapon) => `${weapon.id}.webp` === file.name)
      ) {
        error(`Invalid weapon type image: ${file.name}`);
      }
    }
  }
  const rewards = collectCharacterRewards(
    await Promise.all(mapMetadata.map((map) => loadMap(map.id))),
    legendMissions,
  );
  if (JSON.stringify(rewards) !== JSON.stringify(characterRewardLocations)) {
    error('Character reward index is outdated. Run npm run generate:character-rewards.');
  }
  const outfitKeys = new Set<string>();
  const usedOutfits = new Set<string>();
  for (const { reward } of rewards) {
    if (reward.type !== 'outfit') continue;
    if (!outfits.some((outfit) => outfit.id === reward.outfitId)) {
      error(`Unknown outfit ID for reward: ${reward.characterId}/${reward.outfitId}`);
      continue;
    }
    usedOutfits.add(reward.outfitId);
    const outfit = getOutfit(reward.outfitId);
    if (outfit.name !== reward.outfitName) error(`Incorrect outfit name: ${reward.outfitId}`);
    if (outfit.imageAvailable !== false) {
      const key = `${reward.characterId}/${reward.outfitId}.webp`;
      outfitKeys.add(key);
      image(`outfits/${key}`);
    }
  }
  for (const outfit of outfits) {
    if (!usedOutfits.has(outfit.id)) error(`Unused outfit ID: ${outfit.id}`);
  }
  if (existsSync('public/outfits')) {
    for (const folder of readdirSync('public/outfits', { withFileTypes: true })) {
      if (!folder.isDirectory() || !isCharacterId(folder.name)) {
        error(`Invalid outfit character directory: ${folder.name}`);
        continue;
      }
      for (const file of readdirSync(`public/outfits/${folder.name}`)) {
        if (!outfitKeys.has(`${folder.name}/${file}`))
          error(`Artwork references unknown outfit: ${folder.name}/${file}`);
      }
    }
  }
  return issues;
}

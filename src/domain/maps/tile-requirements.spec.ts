import { expect, it } from 'vitest';
import { validateTileRequirements } from '../../../scripts/validation/validate-tile-requirements';
import type { MapTile, TileRequirements } from './tile.model';

function check(challenge: string, requirements: TileRequirements, additionalRule?: string) {
  const tile: MapTile = {
    id: 'G6',
    battleAreaId: 'death-mountain',
    difficulty: 'yellow',
    challenge,
    requirements,
    additionalRule,
  };
  return validateTileRequirements(tile).map((issue) => issue.message);
}

it('flags missing Adventure Battle thresholds including the Koholint G6 regression', () => {
  const name = 'Adventure Battle: Rescue the allied forces! Lv.1';
  expect(check(name, { minutes: 15, damage: 149 })).toEqual(['Missing A-rank kills requirement']);
  expect(check(name, { kills: 1200, minutes: 15, damage: 149 })).toEqual([]);
  expect(check(name, { kills: 1200 })).toEqual([
    'Missing A-rank minutes requirement',
    'Missing A-rank damage requirement',
  ]);
});

it('allows time-only challenges under No Guarding and does not require KOs for giant bosses', () => {
  expect(
    check(
      'Challenge Battle: Defeat all enemies!',
      { minutes: 15 },
      'Master Quest Rule: No Guarding!',
    ),
  ).toEqual([]);
  expect(
    check('Challenge Battle: Defeat all Giant Bosses in time!', { minutes: 7, damage: 149 }),
  ).toEqual([]);
});

it('requires exactly three quiz defeats and difficulty-based KOs in KO contests', () => {
  const quiz = 'Challenge Battle: Fight through the Triforce quiz!';
  const limits = { minutes: 15, damage: 149 };
  expect(check(quiz, { ...limits, kills: 3 })).toEqual([]);
  expect(check(quiz, limits)).toHaveLength(1);
  expect(check(quiz, { ...limits, kills: 1200 })).toHaveLength(1);
  expect(check('Challenge Battle: Win the KO competition!', { kills: 1200, damage: 149 })).toEqual(
    [],
  );
  expect(check('Challenge Battle: Rack up your KO count!', { damage: 149 })).toHaveLength(1);
  expect(check('Challenge Battle: Win the Rupee competition!', { damage: 149 })).toEqual([]);
});

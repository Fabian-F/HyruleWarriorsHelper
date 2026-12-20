import type { MapTile, TileDifficulty } from '../../src/domain/maps/tile.model';
import type { TileValidationIssue } from './validate-tile';

// Damage thresholds use the existing data convention: 99 / 149 / 199.
const expectedRequirements = {
  colorless: { kills: 1000, damage: 99 },
  green: { kills: 1000, damage: 99 },
  yellow: { kills: 1200, damage: 149 },
  purple: { kills: 1200, damage: 149 },
  orange: { kills: 1200, damage: 149 },
  blue: { kills: 1600, damage: 199 },
  red: { kills: 1600, damage: 199 },
} satisfies Record<TileDifficulty, { kills: number; damage: number }>;

export function validateTileRequirements(tile: MapTile): TileValidationIssue[] {
  const adventure = tile.challenge.startsWith('Adventure Battle:');
  const challenge = tile.challenge.startsWith('Challenge Battle:');
  const quiz = challenge && /\bquiz\b/i.test(tile.challenge);
  const koContest =
    challenge && /Win the KO competition|Rack up your KO count/i.test(tile.challenge);
  const rupeeContest = challenge && /Win the Rupee competition/i.test(tile.challenge);
  const noGuarding = tile.additionalRule?.endsWith('No Guarding!');
  const expected = expectedRequirements[tile.difficulty];
  const issues: TileValidationIssue[] = [];
  const warn = (message: string) => issues.push({ severity: 'warning', tileId: tile.id, message });

  if (!adventure && !challenge) warn('Unknown battle type in challenge title');

  // Contests can end on a timer. No Guarding missions can omit the damage limit.
  const required = {
    kills: adventure || quiz || koContest,
    minutes: !koContest && !rupeeContest,
    damage: !noGuarding,
  };

  for (const key of ['kills', 'minutes', 'damage'] as const) {
    const actual = tile.requirements[key];
    if (actual === undefined) {
      if (required[key]) warn(`Missing A-rank ${key} requirement`);
    } else if (!Number.isSafeInteger(actual) || actual <= 0) {
      warn(`Invalid A-rank ${key} requirement: ${actual}`);
    } else if (key !== 'minutes') {
      const target = key === 'kills' && quiz ? 3 : expected[key];
      if (actual !== target) warn(`A-rank ${key} requirement is ${actual}; expected ${target}`);
    }
  }
  return issues;
}

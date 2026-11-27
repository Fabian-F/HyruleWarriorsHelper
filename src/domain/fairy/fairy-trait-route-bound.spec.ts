import { describe, expect, it } from 'vitest';
import { createFairyTraitRouteBound } from './fairy-trait-route-bound';
import { FAIRY_TRAITS, type FairyTrait } from './fairy-personality';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';

const maskFor = (traits: readonly FairyTrait[]) =>
  traits.reduce((mask, trait) => mask | (1 << FAIRY_TRAITS.indexOf(trait)), 0);
const count = (mask: number) => {
  let result = 0;
  for (; mask; mask &= mask - 1) result++;
  return result;
};
const states = Array.from({ length: 1024 }, (_, mask) => mask).filter((mask) => count(mask) === 5);
const neighbors = new Map(
  states.map((mask) => [mask, states.filter((next) => count(mask ^ next) === 2)]),
);

/** Independent exhaustive search: one graph edge is exactly one active/inactive swap. */
function exhaustiveDistance(start: number, patterns: readonly number[]): number {
  const coverage = (mask: number) =>
    patterns.reduce(
      (seen, required, index) => ((mask & required) === required ? seen | (1 << index) : seen),
      0,
    );
  const all = (1 << patterns.length) - 1;
  const queue = [{ mask: start, seen: coverage(start), depth: 0 }];
  const visited = new Set([start * (all + 1) + queue[0].seen]);
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    if (node.seen === all) return node.depth;
    for (const mask of neighbors.get(node.mask) ?? []) {
      const seen = node.seen | coverage(mask);
      const key = mask * (all + 1) + seen;
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push({ mask, seen, depth: node.depth + 1 });
    }
  }
  throw new Error('Unreachable test fixture');
}

describe('remaining trait-route estimate', () => {
  it('matches independent exhaustive swap search for all 252 starting combinations', () => {
    const patterns = [
      maskFor(['aspiring', 'eager', 'relaxed']),
      maskFor(['dizzy', 'friendly', 'resolute', 'sparkly']),
      maskFor(['eager', 'friendly', 'resolute', 'sparkly', 'valiant']),
    ];
    const bound = createFairyTraitRouteBound(patterns);
    for (const start of states)
      expect(bound(start, patterns), `start mask ${start}`).toBe(
        exhaustiveDistance(start, patterns),
      );
  });

  it('independently verifies the full Loyla refresh bound with exhaustive swap search', () => {
    const loyla = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
    if (!loyla) throw new Error('Missing Loyla');
    const start = maskFor(loyla.state.activeTraits.map((entry) => entry.trait));
    const known = new Set<string>(loyla.state.knownSkills);
    const masks = [
      ...new Set(
        fairySkills
          .filter((skill) => !known.has(skill.id))
          .map((skill) => maskFor(skill.requirements.map((entry) => entry.trait))),
      ),
    ];
    const maximal = masks.filter(
      (mask) => !masks.some((other) => mask !== other && (mask & other) === mask),
    );
    expect(exhaustiveDistance(start, maximal)).toBe(11);
    expect(
      createFairyTraitRouteBound(masks)(
        start,
        masks.filter((mask) => (mask & start) !== mask),
      ),
    ).toBe(11);
  });

  it('accounts for Neris needing eleven swaps despite individually close partial requirements', () => {
    const neris = fairyPresets.find((preset) => preset.id === 'koholint-island-g6-light');
    if (!neris) throw new Error('Missing Neris');
    const active = maskFor(neris.state.activeTraits.map((entry) => entry.trait));
    const required = fairySkills.map((skill) => ({
      id: skill.id,
      mask: maskFor(skill.requirements.map((entry) => entry.trait)),
    }));
    const known = new Set<string>(neris.state.knownSkills ?? []);
    for (const skill of required) if ((active & skill.mask) === skill.mask) known.add(skill.id);
    const missing = required.filter((skill) => !known.has(skill.id)).map((skill) => skill.mask);
    const bound = createFairyTraitRouteBound(required.map((skill) => skill.mask));
    expect(bound(active, missing)).toBe(11);
    expect(bound(active, [])).toBe(0);
    expect(
      createFairyTraitRouteBound([...required].reverse().map((skill) => skill.mask))(
        active,
        [...missing].reverse(),
      ),
    ).toBe(11);
  });

  it('keeps an optimistic bound when only a subrequirement is missing or a custom catalog is larger', () => {
    const patterns = [
      maskFor(['aspiring', 'eager']),
      maskFor(['aspiring', 'eager', 'relaxed', 'shrewd', 'valiant']),
    ];
    const bound = createFairyTraitRouteBound(patterns);
    for (const start of states)
      expect(bound(start, [patterns[0]])).toBeLessThanOrEqual(
        exhaustiveDistance(start, [patterns[0]]),
      );
    const custom = states.slice(0, 11);
    const fallback = createFairyTraitRouteBound(custom);
    let routeCost = 0;
    let previous = states[states.length - 1];
    for (const mask of custom) {
      routeCost += count(previous ^ mask) / 2;
      previous = mask;
    }
    expect(fallback(states[states.length - 1], custom)).toBeLessThanOrEqual(routeCost);
    expect(fallback(states[0], [])).toBe(0);
  });
});

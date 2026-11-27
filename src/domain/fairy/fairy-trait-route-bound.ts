/** Lower bounds for visiting skill trait requirements in the five-active-trait graph.
 * Values, food and stock are deliberately ignored; this never grants real skills.
 */
const bitCount = (mask: number) => {
  let count = 0;
  for (; mask; mask &= mask - 1) count++;
  return count;
};
const distance = (a: number, b: number) => Math.max(0, bitCount(a | b) - 5);
const maximal = (masks: readonly number[]) => {
  const unique = [...new Set(masks)].sort((a, b) => a - b);
  return unique.filter(
    (mask) => !unique.some((other) => mask !== other && (mask & other) === mask),
  );
};

export function createFairyTraitRouteBound(targetMasks: readonly number[]) {
  const patterns = maximal(targetMasks);
  // Bound the exponential part for custom catalogs. Larger pattern sets keep
  // the spanning-tree bound. The real catalog has ten maximal patterns.
  const useTour = patterns.length <= 10;
  const carriers: { mask: number; covers: number }[] = [];
  if (useTour)
    for (let mask = 0; mask < 1 << 10; mask++) {
      if (bitCount(mask) !== 5) continue;
      let covers = 0;
      patterns.forEach((pattern, index) => {
        if ((mask & pattern) === pattern) covers |= 1 << index;
      });
      if (covers) carriers.push({ mask, covers });
    }
  const tours = new Map<number, number>();
  function tour(active: number, left: number): number {
    if (left === 0) return 0;
    const key = left * 1024 + active;
    const cached = tours.get(key);
    if (cached !== undefined) return cached;
    let best = Infinity;
    for (const carrier of carriers)
      if (left & carrier.covers) {
        best = Math.min(
          best,
          distance(active, carrier.mask) + tour(carrier.mask, left & ~carrier.covers),
        );
      }
    tours.set(key, best);
    return best;
  }
  return (active: number, missingMasks: readonly number[]): number => {
    const missing = maximal(missingMasks);
    const nodes = [active, ...missing];
    const selected = new Set([0]);
    const costs = missing.map((mask) => distance(active, mask));
    let tree = 0;
    while (selected.size < nodes.length) {
      let next = -1;
      for (let index = 1; index < nodes.length; index++)
        if (!selected.has(index) && (next < 0 || costs[index - 1] < costs[next - 1])) next = index;
      if (next < 0) break;
      tree += costs[next - 1];
      selected.add(next);
      for (let index = 1; index < nodes.length; index++)
        if (!selected.has(index))
          costs[index - 1] = Math.min(costs[index - 1], distance(nodes[next], nodes[index]));
    }
    if (!useTour || patterns.length === 0) return tree;
    const required = new Set(missingMasks);
    let left = 0;
    patterns.forEach((mask, index) => {
      if (required.has(mask)) left |= 1 << index;
    });
    // A real route visits five-trait sets carrying the requirements. Unlike
    // pairwise minima between partial requirements, each visit here uses one
    // consistent five-trait set for both entering and leaving that requirement.
    // Values and food remain relaxed, so this is still only a training bound.
    return Math.max(tree, tour(active, left));
  };
}

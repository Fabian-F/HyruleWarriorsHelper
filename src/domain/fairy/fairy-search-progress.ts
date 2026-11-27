import type { FairySearchProgress, FairySearchResult } from './fairy-planner';

/** Attach the actual budget for the current pass, including passes that finish without yielding. */
export function* trackFairySearch(
  search: Generator<FairySearchProgress, FairySearchResult, void>,
  phase: string,
  budget: number,
): Generator<FairySearchProgress, FairySearchResult, void> {
  yield { expandedNodes: 0, frontierSize: 0, unresolvedTransitions: 0, phase, budget };
  let next = search.next();
  while (!next.done) {
    yield { ...next.value, phase, budget };
    next = search.next();
  }
  yield { ...next.value.statistics, phase, budget };
  return next.value;
}

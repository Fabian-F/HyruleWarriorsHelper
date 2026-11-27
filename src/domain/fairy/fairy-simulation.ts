import type { FairyFoodId, FairySkillId } from './fairy-catalog-ids';
import {
  validateFairyTraining,
  type FairyFeedingCatalog,
  type FairyFeedingIssue,
  type FairySkillUnlock,
} from './fairy-feeding';
import {
  createRefreshedFairyMagic,
  feedFairyWithMagic,
  validateFairyMagic,
  type FairyMagicTrainingInput,
  type FairyMagicDecision,
} from './fairy-magic';
import { refreshFairyPersonality, type FairyTraitSwap } from './fairy-personality';
import { getNewlyUnlockedFairySkills } from './fairy-skills';

/** Supported simulation state. Trust and gameplay effects based on trust are not modeled. */
export interface FairySimulationInput extends FairyMagicTrainingInput {
  readonly refreshCount: number | null;
}
export type FairyPlanAction =
  | { readonly type: 'feed'; readonly foodId: FairyFoodId }
  | { readonly type: 'refresh'; readonly swap?: FairyTraitSwap };
export interface FairyRefreshSkillUnlock {
  readonly skillId: FairySkillId;
  readonly when: 'before-refresh' | 'after-refresh';
  readonly level: number;
}
export type FairySimulationSkillUnlock = FairySkillUnlock | FairyRefreshSkillUnlock;
export interface FairyActionOutcome {
  readonly state: FairySimulationInput;
  readonly skillUnlocks: readonly FairySimulationSkillUnlock[];
  readonly magicDecisions: readonly FairyMagicDecision[];
}
export type RefreshFairyResult =
  | { readonly status: 'invalid' | 'incomplete'; readonly issues: readonly FairyFeedingIssue[] }
  | ({ readonly status: 'simulated' } & FairyActionOutcome);

export function refreshFairySimulation(
  input: FairySimulationInput,
  catalog: FairyFeedingCatalog,
  swap?: FairyTraitSwap,
): RefreshFairyResult {
  const personality = refreshFairyPersonality(input, swap);
  const issues = [
    ...validateFairyTraining(input, catalog),
    // Unknown magic is erased, but contradictory magic remains invalid input.
    ...validateFairyMagic(input.magic, input.level).filter((issue) => issue.kind === 'invalid'),
    ...validateRefreshCount(input.refreshCount),
    ...(personality.status === 'valid' ? [] : personality.issues),
  ];
  if (input.refreshCount === 65535)
    issues.push({ kind: 'unverified', field: 'refreshCount.limit' });
  if (issues.length) return failure(issues);
  if (personality.status !== 'valid') return personality;
  if (input.knownSkills === null || input.level === null)
    return failure([{ kind: 'unknown', field: 'state' }]);
  const before = getNewlyUnlockedFairySkills(input.activeTraits, input.knownSkills, catalog.skills);
  const knownBefore = [...new Set([...input.knownSkills, ...before])].sort();
  const after = getNewlyUnlockedFairySkills(
    personality.personality.activeTraits,
    knownBefore,
    catalog.skills,
  );
  const oldLevel = input.level;
  return {
    status: 'simulated',
    state: {
      ...personality.personality,
      baseElement: input.baseElement,
      knownSkills: [...new Set([...knownBefore, ...after])].sort(),
      refreshCount: input.refreshCount === null ? null : input.refreshCount + 1,
      magic: createRefreshedFairyMagic(),
    },
    skillUnlocks: [
      ...before.map((skillId): FairyRefreshSkillUnlock => ({
        skillId,
        when: 'before-refresh',
        level: oldLevel,
      })),
      ...after.map((skillId): FairyRefreshSkillUnlock => ({
        skillId,
        when: 'after-refresh',
        level: 1,
      })),
    ],
    magicDecisions: [],
  };
}

export interface FairyFoodQuantity {
  readonly foodId: FairyFoodId;
  readonly quantity: number;
}
interface FairyFoodPermissions {
  readonly allowedFoods: readonly FairyFoodId[];
  readonly allowGratitudeCrystals: boolean;
}
export type FairyFoodResources = FairyFoodPermissions &
  (
    | { readonly mode: 'unlimited' }
    | {
        readonly mode: 'inventory';
        readonly inventory: readonly FairyFoodQuantity[];
        readonly allowFarming?: boolean;
        readonly stockOnlyFoods?: readonly FairyFoodId[];
      }
  );
export interface FairyReplayRequest {
  readonly initialState: FairySimulationInput;
  /** One action per item. Order is binding; no batch feeding is inferred. */
  readonly actions: readonly FairyPlanAction[];
  readonly resources: FairyFoodResources;
}
export interface FairySimulationStep extends FairyActionOutcome {
  readonly action: FairyPlanAction;
  readonly before: FairySimulationInput;
}
export interface FairyReplaySummary {
  readonly finalState: FairySimulationInput;
  readonly cost: {
    readonly additionalRefreshes: number;
    readonly foodPieces: number;
    readonly farmedPieces?: number;
  };
  readonly foodNeeded: readonly FairyFoodQuantity[];
  readonly remainingInventory: readonly FairyFoodQuantity[] | null;
}
interface FairyReplayErrorLocation {
  /** Zero-based failing action; null means request/input or summary mismatch. */
  readonly failedActionIndex: number | null;
  readonly issues: readonly FairyFeedingIssue[];
}
export type FairyReplayFailure = FairyReplayErrorLocation &
  (
    | { readonly status: 'invalid' | 'incomplete' }
    | {
        readonly status: 'resource-unavailable';
        readonly resource: {
          readonly foodId: FairyFoodId;
          readonly reason: 'excluded-food' | 'crystals-disabled' | 'out-of-stock';
        };
      }
  );
export type FairyReplayResult =
  | FairyReplayFailure
  | ({
      readonly status: 'simulated';
      readonly steps: readonly FairySimulationStep[];
      readonly foodToFarm?: readonly FairyFoodQuantity[];
    } & FairyReplaySummary);

/** Replays a supplied route, without searching or claiming that goals or optimality are proved. */
export function simulateFairyActions(
  request: FairyReplayRequest,
  catalog: FairyFeedingCatalog,
): FairyReplayResult {
  const { resources } = request;
  const issues = [
    ...validateFairyTraining(request.initialState, catalog),
    ...validateRefreshCount(request.initialState.refreshCount),
    ...validateFairyMagic(request.initialState.magic, request.initialState.level).filter(
      (issue) => issue.kind === 'invalid' || request.actions[0]?.type !== 'refresh',
    ),
    ...validateResources(resources, catalog),
  ];
  if (issues.length) return { ...failure(issues), failedActionIndex: null };
  let state = canonicalState(request.initialState);
  const steps: FairySimulationStep[] = [];
  const needed = new Map<FairyFoodId, number>();
  const stock =
    resources.mode === 'inventory'
      ? new Map(resources.inventory.map((entry) => [entry.foodId, entry.quantity]))
      : null;
  const allowed = new Set(resources.allowedFoods);
  let refreshes = 0;
  let foodPieces = 0;
  let farmedPieces = 0;
  const allowFarming = resources.mode === 'inventory' && resources.allowFarming;
  const stockOnly = resources.mode === 'inventory' ? resources.stockOnlyFoods : undefined;
  const foodToFarm = allowFarming ? new Map<FairyFoodId, number>() : null;
  for (const [index, action] of request.actions.entries()) {
    let outcome: RefreshFairyResult;
    if (action.type === 'refresh') {
      outcome = refreshFairySimulation(state, catalog, action.swap);
    } else {
      const food = catalog.foods.find((entry) => entry.id === action.foodId);
      if (!food)
        return { ...failure([{ kind: 'invalid', field: 'foodId' }]), failedActionIndex: index };
      const available = stock?.get(action.foodId) ?? 0;
      const resourceReason = !allowed.has(action.foodId)
        ? 'excluded-food'
        : food.kind === 'gratitude-crystal' && !resources.allowGratitudeCrystals
          ? 'crystals-disabled'
          : stock !== null &&
              available === 0 &&
              (!allowFarming || stockOnly?.includes(action.foodId))
            ? 'out-of-stock'
            : null;
      if (resourceReason) {
        return {
          status: 'resource-unavailable',
          failedActionIndex: index,
          resource: { foodId: action.foodId, reason: resourceReason },
          issues: [{ kind: 'invalid', field: `resources.${action.foodId}` }],
        };
      }
      const result = feedFairyWithMagic(state, action.foodId, catalog);
      outcome =
        result.status === 'simulated'
          ? { ...result, state: { ...result.state, refreshCount: state.refreshCount } }
          : result;
    }
    if (outcome.status !== 'simulated') return { ...outcome, failedActionIndex: index };
    // Commit resources only after the whole state transition succeeds.
    if (action.type === 'feed') {
      if (stock) {
        const available = stock.get(action.foodId) ?? 0;
        if (available > 0) stock.set(action.foodId, available - 1);
        else {
          farmedPieces++;
          foodToFarm?.set(action.foodId, (foodToFarm.get(action.foodId) ?? 0) + 1);
        }
      }
      needed.set(action.foodId, (needed.get(action.foodId) ?? 0) + 1);
      foodPieces++;
    } else refreshes++;
    const next = canonicalState(outcome.state);
    const copiedAction: FairyPlanAction =
      action.type === 'feed'
        ? { ...action }
        : action.swap
          ? { type: 'refresh', swap: { ...action.swap } }
          : { type: 'refresh' };
    steps.push({
      action: copiedAction,
      before: state,
      state: next,
      skillUnlocks: outcome.skillUnlocks,
      magicDecisions: outcome.magicDecisions,
    });
    state = next;
  }
  return {
    status: 'simulated',
    finalState: state,
    steps,
    cost: { additionalRefreshes: refreshes, foodPieces, ...(allowFarming ? { farmedPieces } : {}) },
    foodNeeded: quantities(needed),
    remainingInventory: stock ? quantities(stock) : null,
    ...(foodToFarm ? { foodToFarm: quantities(foodToFarm) } : {}),
  };
}

/** Fresh replay checks all claimed summary fields. Goal evaluation belongs to the next layer. */
export function validateFairyActionPlan(
  request: FairyReplayRequest,
  expected: FairyReplaySummary,
  catalog: FairyFeedingCatalog,
):
  | FairyReplayFailure
  | {
      readonly status: 'valid';
      readonly replay: Extract<FairyReplayResult, { status: 'simulated' }>;
    } {
  const replay = simulateFairyActions(request, catalog);
  if (replay.status !== 'simulated') return replay;
  const mismatches: FairyFeedingIssue[] = [];
  const expectedStateIssues = [
    ...validateFairyTraining(expected.finalState, catalog),
    ...validateFairyMagic(expected.finalState.magic, expected.finalState.level),
    ...validateRefreshCount(expected.finalState.refreshCount),
  ];
  if (
    expectedStateIssues.some((issue) => issue.kind === 'invalid') ||
    JSON.stringify(canonicalState(expected.finalState)) !== JSON.stringify(replay.finalState)
  ) {
    mismatches.push({ kind: 'invalid', field: 'expected.finalState' });
  }
  if (
    expected.cost.additionalRefreshes !== replay.cost.additionalRefreshes ||
    expected.cost.foodPieces !== replay.cost.foodPieces ||
    expected.cost.farmedPieces !== replay.cost.farmedPieces
  )
    mismatches.push({ kind: 'invalid', field: 'expected.cost' });
  if (JSON.stringify(sortedQuantities(expected.foodNeeded)) !== JSON.stringify(replay.foodNeeded)) {
    mismatches.push({ kind: 'invalid', field: 'expected.foodNeeded' });
  }
  if (
    JSON.stringify(
      expected.remainingInventory === null ? null : sortedQuantities(expected.remainingInventory),
    ) !== JSON.stringify(replay.remainingInventory)
  )
    mismatches.push({ kind: 'invalid', field: 'expected.remainingInventory' });
  return mismatches.length
    ? { status: 'invalid', failedActionIndex: null, issues: mismatches }
    : { status: 'valid', replay };
}

function validateRefreshCount(count: number | null): readonly FairyFeedingIssue[] {
  return count === null || (Number.isInteger(count) && count >= 0 && count <= 65535)
    ? []
    : [{ kind: 'invalid', field: 'refreshCount' }];
}

function validateResources(
  resources: FairyFoodResources,
  catalog: FairyFeedingCatalog,
): readonly FairyFeedingIssue[] {
  const issues: FairyFeedingIssue[] = [];
  const ids = new Set(catalog.foods.map((food) => food.id));
  if (resources.allowedFoods.some((id) => !ids.has(id)))
    issues.push({ kind: 'invalid', field: 'resources.allowedFoods' });
  if (resources.mode === 'inventory') {
    if (resources.stockOnlyFoods?.some((id) => !ids.has(id)))
      issues.push({ kind: 'invalid', field: 'resources.stockOnlyFoods' });
    const seen = new Set<FairyFoodId>();
    for (const entry of resources.inventory) {
      if (
        !ids.has(entry.foodId) ||
        seen.has(entry.foodId) ||
        !Number.isSafeInteger(entry.quantity) ||
        entry.quantity < 0
      ) {
        issues.push({ kind: 'invalid', field: `resources.inventory.${entry.foodId}` });
      }
      seen.add(entry.foodId);
    }
  }
  return issues;
}

function quantities(values: ReadonlyMap<FairyFoodId, number>): readonly FairyFoodQuantity[] {
  return sortedQuantities([...values].map(([foodId, quantity]) => ({ foodId, quantity })));
}
function sortedQuantities(values: readonly FairyFoodQuantity[]): readonly FairyFoodQuantity[] {
  return values
    .map(({ foodId, quantity }) => ({ foodId, quantity }))
    .sort((a, b) => (a.foodId < b.foodId ? -1 : a.foodId > b.foodId ? 1 : 0));
}
function canonicalState(input: FairySimulationInput): FairySimulationInput {
  // Explicit field construction avoids dependence on object key or set insertion order.
  return {
    level: input.level,
    baseElement: input.baseElement,
    activeTraits: [...input.activeTraits]
      .sort((a, b) => (a.trait < b.trait ? -1 : a.trait > b.trait ? 1 : 0))
      .map(({ trait, value }) => ({ trait, value })),
    baseValues: {
      aspiring: input.baseValues.aspiring,
      dizzy: input.baseValues.dizzy,
      eager: input.baseValues.eager,
      friendly: input.baseValues.friendly,
      relaxed: input.baseValues.relaxed,
      resolute: input.baseValues.resolute,
      shrewd: input.baseValues.shrewd,
      smiley: input.baseValues.smiley,
      sparkly: input.baseValues.sparkly,
      valiant: input.baseValues.valiant,
    },
    knownSkills: input.knownSkills === null ? null : [...new Set(input.knownSkills)].sort(),
    refreshCount: input.refreshCount,
    magic: {
      effects: [...input.magic.effects],
      progress:
        input.magic.progress.kind === 'complete'
          ? { kind: 'complete' }
          : {
              kind: 'developing',
              points:
                input.magic.progress.points === null
                  ? null
                  : {
                      fire: input.magic.progress.points.fire,
                      water: input.magic.progress.points.water,
                      lightning: input.magic.progress.points.lightning,
                      light: input.magic.progress.points.light,
                      darkness: input.magic.progress.points.darkness,
                    },
            },
    },
  };
}
function failure(issues: readonly FairyFeedingIssue[]): {
  readonly status: 'invalid' | 'incomplete';
  readonly issues: readonly FairyFeedingIssue[];
} {
  return {
    status: issues.some((issue) => issue.kind === 'invalid') ? 'invalid' : 'incomplete',
    issues,
  };
}

import { createFairyAutomaticPlan, createFairyInventoryResources } from '../../../../domain/fairy/fairy-planning-profile';
import type { FairySearchRequest, FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import { evaluateFairyGoals } from '../../../../domain/fairy/fairy-goals';
import { fairyFoodFamily } from '../../../../domain/fairy/fairy-food-sources';
import {
  simulateFairyActions,
  type FairyReplayRequest,
  type FairyReplayResult,
  type FairyFoodQuantity,
  type FairyPlanAction,
  type FairySimulationInput,
} from '../../../../domain/fairy/fairy-simulation';
import type { FairyFoodId, FairySkillId } from '../../../../domain/fairy/fairy-catalog-ids';
import { FAIRY_TRAITS } from '../../../../domain/fairy/fairy-personality';
import { ELEMENTS } from '../../../../domain/element.model';
import {
  FAIRY_MAGIC_BY_ELEMENT,
  type FairyMagicEffect,
} from '../../../../domain/fairy/fairy-magic';
import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { fairyPresets } from '../../../../data/fairy/presets';

export const FAIRY_DRAFT_KEY = 'hwh.my-fairy.draft';
export const FAIRY_DRAFT_VERSION = 1;
export interface FairyCompletion {
  readonly start: number;
  readonly debits: readonly FairyFoodQuantity[];
}

export interface FairyDraft {
  readonly version: typeof FAIRY_DRAFT_VERSION;
  readonly planningMode: 'automatic' | 'custom';
  readonly personalRefreshes: number | null;
  readonly excludedFoods: readonly FairyFoodId[];
  readonly excludedFarmingCrystals?: readonly FairyFoodId[];
  readonly plan: {
    readonly actions: readonly FairyPlanAction[];
    readonly completed: number;
    readonly completions: readonly FairyCompletion[];
  } | null;
  readonly history: readonly FairyReplayRequest[];
  readonly selectedPreset: string;
  readonly traitOrder: readonly (typeof FAIRY_TRAITS)[number][];
  readonly equippedSkills: readonly FairySkillId[];
  readonly state: FairySimulationInput;
  readonly points: Readonly<Record<(typeof ELEMENTS)[number], number | null>>;
  readonly targetSkills: readonly FairySkillId[];
  readonly allSkills: boolean;
  readonly build: boolean;
  readonly targetLevel: number | null;
  readonly targetMagic: boolean;
  readonly firstMagic: FairyMagicEffect;
  readonly secondMagic: FairyMagicEffect;
  readonly allowedFoods: readonly FairyFoodId[];
  readonly unlockedFoodFamilies?: readonly string[];
  readonly allowCrystals: boolean;
  readonly inventoryMode: boolean;
  readonly allowFarming?: boolean;
  readonly quantities: Readonly<Partial<Record<FairyFoodId, number | null>>>;
  readonly maxActions: number | null;
  readonly maxRefreshes: number | null;
  readonly maxExpansions: number | null;
}
export const FAIRY_CRYSTAL_IDS = fairyFoods
  .filter(({ kind }) => kind === 'gratitude-crystal')
  .map(({ id }) => id);

export function getFairyFoodExclusions(
  excludedFoods: readonly FairyFoodId[],
  inventoryMode: boolean,
  excludedFarmingCrystals: readonly FairyFoodId[] = FAIRY_CRYSTAL_IDS,
): readonly FairyFoodId[] {
  if (!inventoryMode) return excludedFoods;
  return [
    ...excludedFoods.filter((id) => !FAIRY_CRYSTAL_IDS.includes(id)),
    ...excludedFarmingCrystals,
  ];
}

const foodIds = fairyFoods.map((food) => food.id);
const ordinaryFamilies = [...new Set(fairyFoods.filter(({ kind }) => kind === 'food').map(({ id }) => fairyFoodFamily(id)))];
const ordinaryFamilySet = new Set(ordinaryFamilies);

export function fairyFamiliesForFoods(ids: readonly FairyFoodId[]): string[] {
  return [...new Set(ids.map(fairyFoodFamily).filter((family) => ordinaryFamilySet.has(family)))];
}

export function getDraftUnlockedFoodFamilies(draft: FairyDraft): readonly string[] {
  return draft.unlockedFoodFamilies ?? (draft.inventoryMode ? fairyFamiliesForFoods(draft.allowedFoods) : []);
}

export function getFairyInventory(
  selected: readonly FairyFoodId[],
  unlocked: readonly string[],
  quantities: FairyDraft['quantities'],
  allowCrystals: boolean,
): FairyFoodQuantity[] {
  const families = new Set(unlocked);
  return fairyFoods.flatMap(({ id, kind }) => {
    const crystal = kind === 'gratitude-crystal';
    if (crystal ? !allowCrystals || !selected.includes(id) : !families.has(fairyFoodFamily(id)))
      return [];
    const quantity = quantities[id] ?? 0;
    return quantity !== 0 || crystal ? [{ foodId: id, quantity }] : [];
  });
}
const skillIds = fairySkills.map((skill) => skill.id);
const effects = Object.values(FAIRY_MAGIC_BY_ELEMENT);
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function member(value: unknown, values: readonly string[]): boolean {
  return typeof value === 'string' && values.includes(value);
}
// Drafts preserve incomplete and contradictory numbers so users can correct them.
function number(value: unknown): boolean {
  return value === null || (typeof value === 'number' && Number.isFinite(value));
}
function list(value: unknown, values: readonly string[]): boolean {
  return (
    Array.isArray(value) &&
    value.every((item) => member(item, values)) &&
    new Set(value).size === value.length
  );
}
function points(value: unknown): boolean {
  return object(value) && ELEMENTS.every((element) => number(value[element]));
}
function state(value: unknown): boolean {
  if (!object(value) || !number(value['level']) || !number(value['refreshCount'])) return false;
  if (value['baseElement'] !== null && !member(value['baseElement'], ELEMENTS)) return false;
  if (value['knownSkills'] !== null && !list(value['knownSkills'], skillIds)) return false;
  const active = value['activeTraits'];
  if (
    !Array.isArray(active) ||
    active.length > 5 ||
    !active.every(
      (entry) =>
        object(entry) &&
        member(entry['trait'], FAIRY_TRAITS) &&
        number(entry['value']) &&
        (entry['minimum'] === undefined ||
          (entry['value'] === null &&
            typeof entry['minimum'] === 'number' &&
            Number.isInteger(entry['minimum']) &&
            entry['minimum'] >= 1 &&
            entry['minimum'] < 255)),
    )
  )
    return false;
  if (new Set(active.map((entry) => entry.trait)).size !== active.length) return false;
  const bases = value['baseValues'];
  if (!object(bases) || !FAIRY_TRAITS.every((trait) => number(bases[trait]))) return false;
  const magic = value['magic'];
  if (
    !object(magic) ||
    !Array.isArray(magic['effects']) ||
    magic['effects'].length !== 2 ||
    !magic['effects'].every((effect) => effect === null || member(effect, effects))
  )
    return false;
  const progress = magic['progress'];
  return (
    object(progress) &&
    (progress['kind'] === 'complete' ||
      (progress['kind'] === 'developing' &&
        (progress['points'] === null || points(progress['points']))))
  );
}
function isAction(action: unknown): action is FairyPlanAction {
  if (!object(action)) return false;
  if (action['type'] === 'feed') return member(action['foodId'], foodIds);
  if (action['type'] !== 'refresh') return false;
  const swap = action['swap'];
  return (
    swap === undefined ||
    (object(swap) && member(swap['remove'], FAIRY_TRAITS) && member(swap['add'], FAIRY_TRAITS))
  );
}
function isStoredPlan(value: unknown): value is NonNullable<FairyDraft['plan']> {
  return (
    object(value) &&
    Array.isArray(value['actions']) &&
    value['actions'].every(isAction) &&
    typeof value['completed'] === 'number' &&
    Number.isSafeInteger(value['completed']) &&
    value['completed'] >= 0 &&
    Array.isArray(value['completions'])
  );
}
function historyEntry(value: unknown): value is FairyReplayRequest {
  if (!object(value) || !state(value['initialState'])) return false;
  const actions = value['actions'];
  if (!Array.isArray(actions) || !actions.length || !actions.every(isAction)) return false;
  const resources = value['resources'];
  if (
    !object(resources) ||
    !list(resources['allowedFoods'], foodIds) ||
    typeof resources['allowGratitudeCrystals'] !== 'boolean'
  )
    return false;
  if (resources['mode'] === 'inventory') {
    if (resources['allowFarming'] !== undefined && typeof resources['allowFarming'] !== 'boolean')
      return false;
    if (resources['stockOnlyFoods'] !== undefined && !list(resources['stockOnlyFoods'], foodIds))
      return false;
    const inventory = resources['inventory'];
    if (
      !Array.isArray(inventory) ||
      !inventory.every(
        (food) =>
          object(food) &&
          member(food['foodId'], foodIds) &&
          typeof food['quantity'] === 'number' &&
          Number.isSafeInteger(food['quantity']) &&
          food['quantity'] >= 0,
      )
    )
      return false;
  } else if (resources['mode'] !== 'unlimited') return false;
  return true;
}
export function isFairyDraft(value: unknown): value is FairyDraft {
  if (
    !object(value) ||
    value['version'] !== FAIRY_DRAFT_VERSION ||
    !list(value['traitOrder'], FAIRY_TRAITS) ||
    !list(value['equippedSkills'], skillIds) ||
    !member(value['planningMode'], ['automatic', 'custom']) ||
    !number(value['personalRefreshes']) ||
    !list(value['excludedFoods'], foodIds) ||
    (value['plan'] !== null && !isStoredPlan(value['plan'])) ||
    !Array.isArray(value['history']) ||
    !value['history'].every(historyEntry)
  )
    return false;
  if (
    value['selectedPreset'] !== '' &&
    value['selectedPreset'] !== 'blank' &&
    !member(
      value['selectedPreset'],
      fairyPresets.map((preset) => preset.id),
    )
  )
    return false;
  if (
    !state(value['state']) ||
    !points(value['points']) ||
    !list(value['targetSkills'], skillIds) ||
    !list(value['allowedFoods'], foodIds)
  )
    return false;
  if (
    value['excludedFarmingCrystals'] !== undefined &&
    !list(value['excludedFarmingCrystals'], FAIRY_CRYSTAL_IDS)
  )
    return false;
  if (value['allowFarming'] !== undefined && typeof value['allowFarming'] !== 'boolean')
    return false;
  if (value['unlockedFoodFamilies'] !== undefined && !list(value['unlockedFoodFamilies'], ordinaryFamilies))
    return false;
  if (!member(value['firstMagic'], effects) || !member(value['secondMagic'], effects)) return false;
  if (
    ![
      'allSkills',
      'build',
      'targetMagic',
      'allowCrystals',
      'inventoryMode',
    ].every((key) => typeof value[key] === 'boolean')
  )
    return false;
  if (
    !['targetLevel', 'maxActions', 'maxRefreshes', 'maxExpansions'].every((key) =>
      number(value[key]),
    )
  )
    return false;
  const quantities = value['quantities'];
  return (
    object(quantities) &&
    Object.entries(quantities).every(([id, quantity]) => member(id, foodIds) && number(quantity))
  );
}
export type DraftLoad =
  | {
      readonly status: 'loaded';
      readonly draft: FairyDraft;
      readonly restored: RestoredFairyPlan | null;
      readonly discardedPlan: boolean;
    }
  | { readonly status: 'missing' | 'invalid' | 'unavailable' };
export function loadFairyDraft(storage: Pick<Storage, 'getItem'>): DraftLoad {
  let raw: string | null;
  try {
    raw = storage.getItem(FAIRY_DRAFT_KEY);
  } catch {
    return { status: 'unavailable' };
  }
  if (raw === null) return { status: 'missing' };
  return parseFairyDraft(raw);
}

export function parseFairyDraft(
  raw: string,
): Extract<DraftLoad, { status: 'loaded' }> | { status: 'invalid' } {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!object(parsed) || parsed['version'] !== FAIRY_DRAFT_VERSION) return { status: 'invalid' };
    const malformedPlan = parsed['plan'] !== null && !isStoredPlan(parsed['plan']);
    const candidate = malformedPlan ? { ...parsed, plan: null } : parsed;
    if (!isFairyDraft(candidate)) return { status: 'invalid' };
    let draft = candidate;

    const catalog = { foods: fairyFoods, skills: fairySkills };
    if (draft.history.some((entry) => simulateFairyActions(entry, catalog).status !== 'simulated')) {
      return { status: 'invalid' };
    }

    let restored = restoreFairyPlan(draft);
    if (!restored && draft.plan && draft.inventoryMode && draft.allowFarming &&
        draft.allowCrystals && draft.excludedFarmingCrystals === undefined) {
      const crystalUses = new Map<FairyFoodId, number>();
      for (const action of draft.plan.actions) {
        if (action.type === 'feed' && FAIRY_CRYSTAL_IDS.includes(action.foodId)) {
          crystalUses.set(action.foodId, (crystalUses.get(action.foodId) ?? 0) + 1);
        }
      }
      const inventory = getFairyInventory(
        draft.allowedFoods, getDraftUnlockedFoodFamilies(draft), draft.quantities, true,
      );
      const requiredCrystals = new Set(
        [...crystalUses].filter(([id, quantity]) =>
          !draft.excludedFoods.includes(id) &&
          quantity > (inventory.find(({ foodId }) => foodId === id)?.quantity ?? 0),
        ).map(([id]) => id),
      );
      if (requiredCrystals.size) {
        const migrated = {
          ...draft,
          excludedFarmingCrystals: FAIRY_CRYSTAL_IDS.filter((id) => !requiredCrystals.has(id)),
        };
        restored = restoreFairyPlan(migrated);
        if (restored) draft = migrated;
      }
    }
    const discardedPlan = malformedPlan || (draft.plan !== null && restored === null);
    return {
      status: 'loaded',
      draft: {
        ...draft,
        plan: restored && draft.plan
          ? {
              actions: draft.plan.actions,
              completed: restored.completed,
              completions: restoreCompletions(draft.plan.completions, restored),
            }
          : null,
      },
      restored,
      discardedPlan,
    };
  } catch {
    return { status: 'invalid' };
  }
}

function restoreCompletions(value: unknown, restored: RestoredFairyPlan): FairyCompletion[] {
  if (!Array.isArray(value)) return [];
  const completions: FairyCompletion[] = [];
  for (const entry of value) {
    if (
      !object(entry) ||
      typeof entry['start'] !== 'number' ||
      !Number.isSafeInteger(entry['start']) ||
      entry['start'] <= (completions.at(-1)?.start ?? -1) ||
      entry['start'] >= restored.completed ||
      !Array.isArray(entry['debits'])
    ) return [];
    const seen = new Set<string>();
    const debits: FairyFoodQuantity[] = [];
    for (const debit of entry['debits']) {
      if (
        !object(debit) ||
        typeof debit['foodId'] !== 'string' ||
        !member(debit['foodId'], foodIds) ||
        seen.has(debit['foodId']) ||
        typeof debit['quantity'] !== 'number' ||
        !Number.isSafeInteger(debit['quantity']) ||
        debit['quantity'] <= 0
      ) return [];
      seen.add(debit['foodId']);
      debits.push({ foodId: debit['foodId'] as FairyFoodId, quantity: debit['quantity'] });
    }
    completions.push({ start: entry['start'], debits });
  }
  for (const [index, completion] of completions.entries()) {
    const end = completions[index + 1]?.start ?? restored.completed;
    const counts = new Map<FairyFoodId, number>();
    for (const action of restored.result.actions.slice(completion.start, end)) {
      if (action.type === 'feed') counts.set(action.foodId, (counts.get(action.foodId) ?? 0) + 1);
    }
    if (completion.debits.some(({ foodId, quantity }) => quantity > (counts.get(foodId) ?? 0)))
      return [];
  }
  return completions;
}

type SimulatedHistory = Extract<FairyReplayResult, { status: 'simulated' }>;

export function canExtendFairyHistory(
  last: FairyReplayRequest,
  replay: SimulatedHistory,
  next: FairyReplayRequest,
): boolean {
  const { resources } = next;
  const inventory = resources.mode === 'inventory'
    ? [...resources.inventory].sort((a, b) => (a.foodId < b.foodId ? -1 : a.foodId > b.foodId ? 1 : 0))
    : null;
  return (
    stableDraftValue(replay.finalState) === stableDraftValue(next.initialState) &&
    last.resources.allowGratitudeCrystals === resources.allowGratitudeCrystals &&
    (last.resources.mode === 'inventory' && last.resources.allowFarming === true) ===
      (resources.mode === 'inventory' && resources.allowFarming === true) &&
    stableDraftValue(last.resources.mode === 'inventory' ? [...(last.resources.stockOnlyFoods ?? [])].sort() : []) ===
      stableDraftValue(resources.mode === 'inventory' ? [...(resources.stockOnlyFoods ?? [])].sort() : []) &&
    stableDraftValue([...last.resources.allowedFoods].sort()) ===
      stableDraftValue([...resources.allowedFoods].sort()) &&
    stableDraftValue(replay.remainingInventory) === stableDraftValue(inventory)
  );
}

export function stableDraftValue(value: unknown): string {
  return JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
      : item,
  );
}

export function parseFairyInventory(raw: string): {
  readonly quantities: FairyDraft['quantities'];
  readonly unlockedFoodFamilies: readonly string[];
} | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!object(data) || data['kind'] !== 'hwh.my-fairy.inventory' || data['version'] !== 1)
      return null;
    const quantities = data['quantities'];
    if (
      !object(quantities) ||
      !Object.entries(quantities).every(
        ([id, quantity]) =>
          member(id, foodIds) &&
          (quantity === null ||
            (typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity >= 0)),
      )
    ) {
      return null;
    }
    const families = data['unlockedFoodFamilies'];
    if (families !== undefined && !list(families, ordinaryFamilies)) return null;
    return {
      quantities: quantities as FairyDraft['quantities'],
      unlockedFoodFamilies: (families as string[] | undefined) ?? fairyFamiliesForFoods(
        foodIds.filter((id) => quantities[id] !== undefined && quantities[id] !== 0),
      ),
    };
  } catch {
    return null;
  }
}

export interface RestoredFairyPlan {
  readonly request: FairySearchRequest;
  readonly completed: number;
  readonly result: Extract<FairySearchResult, { status: 'found' }>;
}
/** Replay the remaining route under the saved inputs. Search proofs are never trusted from storage. */
function restoreFairyPlan(draft: FairyDraft): RestoredFairyPlan | null {
  if (!draft.plan) return null;
  const { maxActions, maxExpansions } = draft;
  const maxRefreshes = draft.personalRefreshes ?? draft.maxRefreshes ?? 1;
  if (
    draft.planningMode === 'custom' &&
    (maxActions === null ||
      maxExpansions === null ||
      ![maxActions, maxRefreshes, maxExpansions].every(
        (value) => Number.isSafeInteger(value) && value >= 0,
      ))
  )
    return null;
  const allowFarming = draft.inventoryMode && draft.allowFarming === true;
  const excludedFoods = getFairyFoodExclusions(
    draft.excludedFoods,
    draft.inventoryMode,
    allowFarming && draft.allowCrystals ? draft.excludedFarmingCrystals : [],
  );
  const allowedFoods = draft.allowedFoods.filter((id) => !excludedFoods.includes(id));
  const unlockedFoodFamilies = getDraftUnlockedFoodFamilies(draft);
  const inventory = draft.inventoryMode
    ? getFairyInventory(draft.allowedFoods, unlockedFoodFamilies, draft.quantities, draft.allowCrystals)
    : [];
  let request: FairySearchRequest = {
    ...(draft.inventoryMode && { unlockedFoodFamilies }),
    initialState: draft.state,
    goals: {
      skills: draft.allSkills ? 'all' : draft.targetSkills,
      buildSkills: draft.build ? draft.equippedSkills : [],
      ...(draft.targetLevel === null ? {} : { minimumLevel: draft.targetLevel }),
      ...(draft.targetMagic ? { magic: [draft.firstMagic, draft.secondMagic] as const } : {}),
    },
    resources: draft.inventoryMode
      ? createFairyInventoryResources(inventory, excludedFoods, allowFarming, draft.allowCrystals, fairyFoods)
      : {
          mode: 'unlimited',
          allowedFoods,
          allowGratitudeCrystals: draft.allowCrystals,
        },
    limits: {
      maxActions: maxActions ?? 0,
      maxAdditionalRefreshes: maxRefreshes,
      maxExpansions: maxExpansions ?? 0,
    },
  };
  if (draft.planningMode === 'automatic') {
    if (
      draft.personalRefreshes !== null &&
      (!Number.isSafeInteger(draft.personalRefreshes) || draft.personalRefreshes < 0)
    )
      return null;
    request = createFairyAutomaticPlan(
      request,
      {
        food: draft.inventoryMode
          ? 'inventory'
          : draft.allowCrystals
            ? 'include-crystals'
            : 'ordinary',
        allowInventoryCrystals: draft.allowCrystals,
        allowFarming,
        inventory,
        excludedFoods,
        ...(draft.personalRefreshes === null ? {} : { maximumRefreshes: draft.personalRefreshes }),
      },
      fairyFoods,
    ).requests[2];
  }
  // Partial point drafts must agree with the state used by the simulator.
  const progress = draft.state.magic.progress;
  if (
    progress.kind === 'developing' &&
    ELEMENTS.some((element) => draft.points[element] !== (progress.points?.[element] ?? null))
  )
    return null;
  const catalog = { foods: fairyFoods, skills: fairySkills };
  let actions = draft.plan.actions;
  let replay = simulateFairyActions({ ...request, actions }, catalog);
  if (
    replay.status !== 'simulated' ||
    draft.plan.actions.length > request.limits.maxActions ||
    replay.cost.additionalRefreshes > request.limits.maxAdditionalRefreshes
  )
    return null;
  const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
  if (goals.status !== 'satisfied') return null;
  let completed = 0;
  const segment = draft.history.at(-1);
  const savedCompleted = draft.plan.completed;
  if (
    segment &&
    savedCompleted > 0 &&
    savedCompleted <= segment.actions.length &&
    segment.resources.mode === request.resources.mode &&
    (segment.resources.mode !== 'inventory' ||
      request.resources.mode !== 'inventory' ||
      !!segment.resources.allowFarming === !!request.resources.allowFarming) &&
    segment.resources.allowGratitudeCrystals === request.resources.allowGratitudeCrystals
  ) {
    const originalFoods = new Set(segment.resources.allowedFoods);
    const remainingFoods = new Set(request.resources.allowedFoods);
    const compatibleFoods =
      [...remainingFoods].every((id) => originalFoods.has(id)) &&
      [...originalFoods].every(
        (id) => remainingFoods.has(id) ||
          (draft.inventoryMode && draft.quantities[id] === 0),
      );
    const split = segment.actions.length - savedCompleted;
    const before = split === 0
      ? null
      : simulateFairyActions({ ...segment, actions: segment.actions.slice(0, split) }, catalog);
    if (compatibleFoods && (before === null || before.status === 'simulated')) {
      const originalRequest: FairySearchRequest = {
        ...request,
        initialState: before?.finalState ?? segment.initialState,
        resources: segment.resources.mode === 'inventory' && before
          ? { ...segment.resources, inventory: before.remainingInventory ?? [] }
          : segment.resources,
      };
      const fullActions = [...segment.actions.slice(split), ...actions];
      const full = simulateFairyActions({ ...originalRequest, actions: fullActions }, catalog);
      const positiveStock = (stock: SimulatedHistory['remainingInventory']) =>
        stock?.filter(({ quantity }) => quantity > 0) ?? null;
      if (
        full.status === 'simulated' &&
        stableDraftValue(full.steps[savedCompleted - 1]?.state) ===
          stableDraftValue(replay.steps[0]?.before ?? replay.finalState) &&
        stableDraftValue(full.steps.slice(savedCompleted)) === stableDraftValue(replay.steps) &&
        stableDraftValue(positiveStock(full.remainingInventory)) ===
          stableDraftValue(positiveStock(replay.remainingInventory))
      ) {
        request = originalRequest;
        replay = full;
        actions = fullActions;
        completed = savedCompleted;
      }
    }
  }
  let lastFood: FairyFoodId | null = null;
  let foodSwitches = 0;
  for (const action of actions)
    if (action.type === 'feed') {
      if (lastFood !== null && lastFood !== action.foodId) foodSwitches++;
      lastFood = action.foodId;
    }
  return {
    request,
    completed,
    result: {
      status: 'found',
      actions,
      replay,
      goals,
      costFunction: allowFarming
        ? 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches'
        : 'refreshes-then-food-pieces-then-food-switches',
      foodSwitches,
      optimality: 'not-proven',
      unresolvedIssues: [],
      limits: request.limits,
      statistics: { expandedNodes: 0, frontierSize: 0, unresolvedTransitions: 0 },
    },
  };
}

import type {
  FairySearchProgress,
  FairySearchResult,
} from '../../../../domain/fairy/fairy-planner';
import type { FairySplitSearchMode } from '../../../../domain/fairy/fairy-split-goal-planner';
import type { FairyFoodRatioSearch } from '../../../../domain/fairy/fairy-food-ratio';
import type { FairyRefreshSearchRequest } from '../../../../domain/fairy/fairy-planning-profile';

export type FairyWorkerRequest = FairyRefreshSearchRequest & {
  readonly splitGoals?: FairySplitSearchMode;
  readonly refreshSaving?: boolean;
  readonly foodLimit?: number;
  readonly foodRatioSearch?: FairyFoodRatioSearch;
};

export type FairyWorkerMessage = { readonly plannerBuild?: string } & (
  | { readonly type: 'candidate'; readonly result: Extract<FairySearchResult, { status: 'found' }> }
  | { readonly type: 'progress'; readonly progress: FairySearchProgress }
  | { readonly type: 'result'; readonly result: FairySearchResult }
  | {
      readonly type: 'food-ratio-result';
      readonly result: Extract<FairySearchResult, { status: 'found' }> | null;
    }
  | { readonly type: 'error'; readonly message: string }
);

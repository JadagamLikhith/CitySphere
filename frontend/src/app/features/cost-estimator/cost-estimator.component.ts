import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ExpenseCategoryId } from '../../core/api/models/budget.models';
import { PlatformService } from '../../core/platform/platform.service';
import { CostGuidanceComponent } from './components/cost-guidance.component';
import { EstimateSummaryComponent } from './components/estimate-summary.component';
import { ExpenseEditorComponent } from './components/expense-editor.component';
import { PreferencesBarComponent } from './components/preferences-bar.component';
import {
  AccommodationType,
  CATEGORY_URL_PARAM_KEYS,
  DEFAULT_ACCOMMODATION_BY_PROFILE,
  DEFAULT_ACCOMMODATION_TYPE,
  DEFAULT_CITY_SLUG,
  DEFAULT_LIFESTYLE,
  DEFAULT_MONTHLY_BUDGET_INR,
  DEFAULT_PROFILE,
  EXPENSE_CATEGORIES,
  EstimatorLifestyle,
  EstimatorPurposeProfile,
  MAX_MONTHLY_BUDGET_INR,
  buildAccommodationAmountForSelection,
  buildDefaultAllocation,
  buildEstimatorQueryParams,
  calculateCostEstimate,
  formatInr,
  getSuggestedMonthlyBudget,
  isValidAccommodationType,
  isValidEstimatorCity,
  isValidEstimatorLifestyle,
  isValidEstimatorProfile,
} from './cost-estimator.data';

const URL_SYNC_DEBOUNCE_MS = 250;
import {
  CostEstimatorSessionService,
  SessionSavedBudgetPlan,
} from './cost-estimator-session.service';

function hasSyncEpoch(info: unknown): info is { readonly csSyncEpoch: number } {
  return (
    typeof info === 'object' &&
    info !== null &&
    'csSyncEpoch' in info &&
    typeof info.csSyncEpoch === 'number'
  );
}

type ParseRupeeResult =
  | { readonly valid: true; readonly value: number }
  | { readonly valid: false; readonly error: string };

function parseWholeRupeeInput(rawValue: string, maxAllowed: number): ParseRupeeResult {
  const compact = rawValue.trim().replace(/[,\s]/g, '');
  if (compact.length === 0) {
    return { valid: false, error: 'Enter an amount in whole rupees (₹0 or above).' };
  }
  if (!/^\d+$/.test(compact)) {
    return { valid: false, error: 'Use non-negative whole numbers only.' };
  }
  const parsed = Number(compact);
  if (!Number.isSafeInteger(parsed) || parsed > maxAllowed) {
    return {
      valid: false,
      error: `Enter an amount up to ${formatInr(maxAllowed)}.`,
    };
  }
  return { valid: true, value: parsed };
}

@Component({
  selector: 'app-cost-estimator',
  imports: [
    PreferencesBarComponent,
    ExpenseEditorComponent,
    EstimateSummaryComponent,
    CostGuidanceComponent,
  ],
  templateUrl: './cost-estimator.component.html',
  styleUrl: './cost-estimator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostEstimatorComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sessionService = inject(CostEstimatorSessionService);

  private syncEpoch = 0;
  private isDestroyed = false;
  private hasCustomBudgetOverride = false;
  private urlSyncTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly selectedCity = signal<string>(DEFAULT_CITY_SLUG);
  protected readonly selectedProfile = signal<EstimatorPurposeProfile>(DEFAULT_PROFILE);
  protected readonly selectedLifestyle = signal<EstimatorLifestyle>(DEFAULT_LIFESTYLE);
  protected readonly selectedAccommodationType = signal<AccommodationType>(
    DEFAULT_ACCOMMODATION_TYPE,
  );
  protected readonly monthlyBudgetInr = signal<number>(DEFAULT_MONTHLY_BUDGET_INR);
  protected readonly budgetInputText = signal<string>(
    DEFAULT_MONTHLY_BUDGET_INR.toLocaleString('en-IN'),
  );
  protected readonly budgetError = signal<string | null>(null);

  protected readonly amounts = signal<Record<ExpenseCategoryId, number>>(
    buildDefaultAllocation(
      DEFAULT_CITY_SLUG,
      DEFAULT_PROFILE,
      DEFAULT_LIFESTYLE,
      DEFAULT_ACCOMMODATION_TYPE,
    ),
  );
  protected readonly amountInputs = signal<Partial<Record<ExpenseCategoryId, string>>>({});
  protected readonly categoryErrors = signal<Partial<Record<ExpenseCategoryId, string>>>({});
  protected readonly actionStatusMessage = signal<string>('');
  protected readonly savedPlans = this.sessionService.savedPlans;

  protected readonly summary = computed(() =>
    calculateCostEstimate({
      citySlug: this.selectedCity(),
      profile: this.selectedProfile(),
      lifestyle: this.selectedLifestyle(),
      accommodationType: this.selectedAccommodationType(),
      monthlyBudgetInr: this.monthlyBudgetInr(),
      amounts: this.amounts(),
    }),
  );

  protected readonly hasCustomOverrides = computed(() => {
    const baseline = buildDefaultAllocation(
      this.selectedCity(),
      this.selectedProfile(),
      this.selectedLifestyle(),
      this.selectedAccommodationType(),
    );
    const current = this.amounts();
    const amountsDiffer = EXPENSE_CATEGORIES.some((cat) => current[cat.id] !== baseline[cat.id]);
    const suggestedBudget = getSuggestedMonthlyBudget(
      this.selectedCity(),
      this.selectedProfile(),
      this.selectedLifestyle(),
    );
    return (
      amountsDiffer ||
      this.monthlyBudgetInr() !== suggestedBudget ||
      this.budgetError() !== null ||
      Object.keys(this.categoryErrors()).length > 0
    );
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.clearUrlSyncTimer();
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const nav = this.router.currentNavigation();
      const syncInfo = nav?.extras?.info;

      if (
        hasSyncEpoch(syncInfo) &&
        (syncInfo.csSyncEpoch <= this.syncEpoch || this.urlSyncTimer !== null)
      ) {
        return;
      }

      this.clearUrlSyncTimer();
      this.syncEpoch++;

      const rawCity = params.get('city');
      const rawProfile = params.get('profile');
      const rawLifestyle = params.get('lifestyle');
      const rawStay = params.get('stay');
      const rawBudget = params.get('budget');

      const nextCity = isValidEstimatorCity(rawCity) ? rawCity : DEFAULT_CITY_SLUG;
      const nextProfile: EstimatorPurposeProfile = isValidEstimatorProfile(rawProfile)
        ? rawProfile
        : DEFAULT_PROFILE;
      const nextLifestyle: EstimatorLifestyle = isValidEstimatorLifestyle(rawLifestyle)
        ? rawLifestyle
        : DEFAULT_LIFESTYLE;
      const nextStay: AccommodationType = isValidAccommodationType(rawStay)
        ? rawStay
        : DEFAULT_ACCOMMODATION_BY_PROFILE[nextProfile];

      const suggestedBudget = getSuggestedMonthlyBudget(nextCity, nextProfile, nextLifestyle);
      let nextBudget = suggestedBudget;
      let hasExplicitBudget = false;

      if (rawBudget !== null) {
        const parsed = parseWholeRupeeInput(rawBudget, MAX_MONTHLY_BUDGET_INR);
        if (parsed.valid) {
          nextBudget = parsed.value;
          hasExplicitBudget = parsed.value !== suggestedBudget;
        }
      }

      const nextAmounts = buildDefaultAllocation(nextCity, nextProfile, nextLifestyle, nextStay);
      for (const def of EXPENSE_CATEGORIES) {
        const rawCategoryValue = params.get(CATEGORY_URL_PARAM_KEYS[def.id]);
        if (rawCategoryValue !== null) {
          const parsedCategory = parseWholeRupeeInput(
            rawCategoryValue,
            def.maxInrByProfile[nextProfile],
          );
          if (parsedCategory.valid) {
            nextAmounts[def.id] = parsedCategory.value;
          }
        }
      }

      this.hasCustomBudgetOverride = hasExplicitBudget;
      this.selectedCity.set(nextCity);
      this.selectedProfile.set(nextProfile);
      this.selectedLifestyle.set(nextLifestyle);
      this.selectedAccommodationType.set(nextStay);
      this.monthlyBudgetInr.set(nextBudget);
      this.budgetInputText.set(nextBudget.toLocaleString('en-IN'));
      this.budgetError.set(null);
      this.amounts.set(nextAmounts);
      this.amountInputs.set({});
      this.categoryErrors.set({});

      if (this.platform.isBrowser) {
        const canonical = buildEstimatorQueryParams({
          city: nextCity,
          profile: nextProfile,
          lifestyle: nextLifestyle,
          stay: nextStay,
          budget: nextBudget,
          amounts: nextAmounts,
        });

        const isUncanonical =
          rawCity !== canonical['city'] ||
          rawProfile !== canonical['profile'] ||
          rawLifestyle !== canonical['lifestyle'] ||
          rawStay !== canonical['stay'] ||
          rawBudget !== canonical['budget'] ||
          EXPENSE_CATEGORIES.some((def) => {
            const key = CATEGORY_URL_PARAM_KEYS[def.id];
            return params.get(key) !== canonical[key];
          });

        if (isUncanonical) {
          const expectedEpoch = this.syncEpoch;
          queueMicrotask(() => {
            if (this.isDestroyed || this.syncEpoch !== expectedEpoch) {
              return;
            }
            void this.router.navigate([], {
              relativeTo: this.route,
              queryParams: canonical,
              replaceUrl: true,
              info: { csSyncEpoch: expectedEpoch },
            });
          });
        }
      }
    });
  }

  protected onCityChange(citySlug: string): void {
    this.selectedCity.set(citySlug);
    this.applyPresetBaselines(false);
    this.actionStatusMessage.set(`Loaded illustrative ${this.summary().cityName} cost baseline.`);
    this.syncUrl(true);
  }

  protected onProfileChange(profile: EstimatorPurposeProfile): void {
    this.selectedProfile.set(profile);
    this.selectedAccommodationType.set(DEFAULT_ACCOMMODATION_BY_PROFILE[profile]);
    this.applyPresetBaselines(true);
    this.actionStatusMessage.set('Updated category presets for your planning profile.');
    this.syncUrl(true);
  }

  protected onLifestyleChange(lifestyle: EstimatorLifestyle): void {
    this.selectedLifestyle.set(lifestyle);
    this.applyPresetBaselines(true);
    this.actionStatusMessage.set('Updated category presets for your lifestyle preference.');
    this.syncUrl(true);
  }

  protected onAccommodationTypeChange(stay: AccommodationType): void {
    this.selectedAccommodationType.set(stay);
    const updatedAccommodation = buildAccommodationAmountForSelection(
      this.selectedCity(),
      this.selectedProfile(),
      this.selectedLifestyle(),
      stay,
    );
    this.amounts.update((current) => ({ ...current, accommodation: updatedAccommodation }));
    this.clearCategoryInputState('accommodation');
    this.actionStatusMessage.set(
      `Updated accommodation estimate to ${formatInr(updatedAccommodation)}/month.`,
    );
    this.syncUrl(true);
  }

  protected onBudgetInputChange(rawValue: string): void {
    this.budgetInputText.set(rawValue);
    this.hasCustomBudgetOverride = true;
    this.actionStatusMessage.set('');

    const parsed = parseWholeRupeeInput(rawValue, MAX_MONTHLY_BUDGET_INR);
    if (!parsed.valid) {
      this.budgetError.set(parsed.error);
      if (rawValue.trim().length === 0) {
        this.monthlyBudgetInr.set(0);
        this.scheduleUrlSync();
      }
      return;
    }

    this.budgetError.set(null);
    this.monthlyBudgetInr.set(parsed.value);
    this.scheduleUrlSync();
  }

  protected onBudgetInputBlur(): void {
    if (this.budgetError() === null) {
      this.budgetInputText.set(this.monthlyBudgetInr().toLocaleString('en-IN'));
      this.syncUrl(true);
    }
  }

  protected onCategoryInputChange(event: {
    readonly id: ExpenseCategoryId;
    readonly rawValue: string;
  }): void {
    const def = EXPENSE_CATEGORIES.find((cat) => cat.id === event.id);
    if (!def) {
      return;
    }
    const maxAllowed = def.maxInrByProfile[this.selectedProfile()];

    this.actionStatusMessage.set('');
    this.amountInputs.update((current) => ({ ...current, [event.id]: event.rawValue }));
    const parsed = parseWholeRupeeInput(event.rawValue, maxAllowed);

    if (!parsed.valid) {
      this.categoryErrors.update((current) => ({ ...current, [event.id]: parsed.error }));
      if (event.rawValue.trim().length === 0) {
        this.amounts.update((current) => ({ ...current, [event.id]: 0 }));
        this.scheduleUrlSync();
      }
      return;
    }

    this.categoryErrors.update((current) => {
      const next = { ...current };
      delete next[event.id];
      return next;
    });
    this.amounts.update((current) => ({ ...current, [event.id]: parsed.value }));
    this.scheduleUrlSync();
  }

  protected onCategoryInputBlur(id: ExpenseCategoryId): void {
    if (!this.categoryErrors()[id]) {
      this.clearCategoryInputState(id);
      this.syncUrl(true);
    }
  }

  protected onCategorySliderChange(event: {
    readonly id: ExpenseCategoryId;
    readonly value: number;
  }): void {
    const def = EXPENSE_CATEGORIES.find((cat) => cat.id === event.id);
    if (!def) {
      return;
    }
    const maxAllowed = def.maxInrByProfile[this.selectedProfile()];
    const clamped = Math.min(maxAllowed, Math.max(0, Math.round(event.value)));
    this.amounts.update((current) => ({ ...current, [event.id]: clamped }));
    this.clearCategoryInputState(event.id);
    this.actionStatusMessage.set('');
    this.scheduleUrlSync();
  }

  protected onCategoryStep(event: {
    readonly id: ExpenseCategoryId;
    readonly delta: number;
  }): void {
    const def = EXPENSE_CATEGORIES.find((cat) => cat.id === event.id);
    if (!def) {
      return;
    }
    const maxAllowed = def.maxInrByProfile[this.selectedProfile()];
    const currentAmount = this.amounts()[event.id] ?? 0;
    const nextAmount = Math.min(maxAllowed, Math.max(0, currentAmount + event.delta));
    this.amounts.update((current) => ({ ...current, [event.id]: nextAmount }));
    this.clearCategoryInputState(event.id);
    this.actionStatusMessage.set('');
    this.syncUrl(true);
  }

  protected onResetAll(): void {
    this.hasCustomBudgetOverride = false;
    this.applyPresetBaselines(true);
    this.actionStatusMessage.set(
      `Reset all categories to ${this.summary().cityName} illustrative defaults.`,
    );
    this.syncUrl(true);
  }

  protected onSavePlan(): void {
    const current = this.summary();
    const saved = this.sessionService.savePlan({
      citySlug: current.citySlug,
      cityName: current.cityName,
      profile: current.profile,
      lifestyle: current.lifestyle,
      accommodationType: current.accommodationType,
      monthlyBudgetInr: current.monthlyBudgetInr,
      totalMonthlyInr: current.totalMonthlyInr,
      estimatedYearlyInr: current.estimatedYearlyInr,
      amounts: { ...this.amounts() },
    });
    this.actionStatusMessage.set(
      `Saved ${saved.savedLabel} (${formatInr(saved.totalMonthlyInr)}/month) to this preview session only. Account sync awaits backend integration.`,
    );
  }

  protected onApplySavedPlan(plan: SessionSavedBudgetPlan): void {
    const restoredAmounts = {} as Record<ExpenseCategoryId, number>;
    for (const def of EXPENSE_CATEGORIES) {
      const maxAllowed = def.maxInrByProfile[plan.profile];
      const raw = plan.amounts[def.id] ?? 0;
      restoredAmounts[def.id] = Math.min(maxAllowed, Math.max(0, Math.round(raw)));
    }

    this.selectedCity.set(plan.citySlug);
    this.selectedProfile.set(plan.profile);
    this.selectedLifestyle.set(plan.lifestyle);
    this.selectedAccommodationType.set(plan.accommodationType);
    this.hasCustomBudgetOverride =
      plan.monthlyBudgetInr !==
      getSuggestedMonthlyBudget(plan.citySlug, plan.profile, plan.lifestyle);
    this.monthlyBudgetInr.set(plan.monthlyBudgetInr);
    this.budgetInputText.set(plan.monthlyBudgetInr.toLocaleString('en-IN'));
    this.budgetError.set(null);
    this.amounts.set(restoredAmounts);
    this.amountInputs.set({});
    this.categoryErrors.set({});
    this.actionStatusMessage.set(
      `Loaded saved preview profile for ${plan.savedLabel} (${formatInr(this.summary().totalMonthlyInr)}/month).`,
    );
    this.syncUrl(true);
  }

  protected onRemoveSavedPlan(id: string): void {
    this.sessionService.removePlan(id);
    this.actionStatusMessage.set('Removed plan from preview session.');
  }

  private applyPresetBaselines(resetBudgetIfUnedited: boolean): void {
    const city = this.selectedCity();
    const profile = this.selectedProfile();
    const lifestyle = this.selectedLifestyle();
    const stay = this.selectedAccommodationType();

    this.amounts.set(buildDefaultAllocation(city, profile, lifestyle, stay));
    this.amountInputs.set({});
    this.categoryErrors.set({});

    if (resetBudgetIfUnedited || !this.hasCustomBudgetOverride) {
      const suggested = getSuggestedMonthlyBudget(city, profile, lifestyle);
      this.monthlyBudgetInr.set(suggested);
      this.budgetInputText.set(suggested.toLocaleString('en-IN'));
      this.budgetError.set(null);
    }
  }

  private clearCategoryInputState(id: ExpenseCategoryId): void {
    this.amountInputs.update((current) => {
      if (!(id in current)) {
        return current;
      }
      const next = { ...current };
      delete next[id];
      return next;
    });
    this.categoryErrors.update((current) => {
      if (!(id in current)) {
        return current;
      }
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  private clearUrlSyncTimer(): void {
    if (this.urlSyncTimer !== null) {
      clearTimeout(this.urlSyncTimer);
      this.urlSyncTimer = null;
    }
  }

  private scheduleUrlSync(): void {
    this.clearUrlSyncTimer();
    this.syncEpoch++;
    const scheduledEpoch = this.syncEpoch;
    this.urlSyncTimer = setTimeout(() => {
      this.urlSyncTimer = null;
      if (this.isDestroyed || this.syncEpoch !== scheduledEpoch) {
        return;
      }
      this.syncUrlWithEpoch(true, scheduledEpoch);
    }, URL_SYNC_DEBOUNCE_MS);
  }

  private syncUrl(replaceUrl: boolean): void {
    this.clearUrlSyncTimer();
    this.syncEpoch++;
    this.syncUrlWithEpoch(replaceUrl, this.syncEpoch);
  }

  private syncUrlWithEpoch(replaceUrl: boolean, expectedEpoch: number): void {
    const queryParams = buildEstimatorQueryParams({
      city: this.selectedCity(),
      profile: this.selectedProfile(),
      lifestyle: this.selectedLifestyle(),
      stay: this.selectedAccommodationType(),
      budget: this.monthlyBudgetInr(),
      amounts: this.amounts(),
    });

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl,
      info: { csSyncEpoch: expectedEpoch },
    });
  }
}

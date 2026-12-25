import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { getPilotCityBySlug, isKnownPilotCitySlug } from '../../shared/data/cities.data';
import { AiAssistantSessionService } from '../ai-assistant/ai-assistant-session.service';
import { CityComparisonSessionService } from '../city-comparison/city-comparison-session.service';
import { CostEstimatorSessionService } from '../cost-estimator/cost-estimator-session.service';
import {
  DashboardActivityRow,
  DashboardBudgetPlanCard,
  DashboardInterestKey,
  DashboardPreferencesState,
  DashboardSavedPlaceItem,
  buildBudgetPlanCardFromAmounts,
  buildSavedCityCards,
  buildSeededActivityTimeline,
  buildSeededBudgetPlans,
  buildSeededSavedPlaces,
} from './user-dashboard.data';

/**
 * In-memory prototype state store for the User Dashboard (/dashboard/*).
 *
 * IMPORTANT:
 * - SSR-safe: zero localStorage, sessionStorage, cookies, or tokens.
 * - Integrates live session snapshots from Cost Estimator, City Comparison, and AI Assistant.
 */
@Injectable({ providedIn: 'root' })
export class UserDashboardSessionService {
  readonly isPrototypeOnly = true;

  private readonly authSession = inject(AuthSessionService);
  private readonly costSession = inject(CostEstimatorSessionService);
  private readonly compareSession = inject(CityComparisonSessionService);
  private readonly assistantSession = inject(AiAssistantSessionService);

  private readonly maskedMobileSignal = signal('+91 9XXXX 21468');
  private readonly preferredCitySlugSignal = signal('vijayawada');
  private readonly savedPlacesSignal =
    signal<readonly DashboardSavedPlaceItem[]>(buildSeededSavedPlaces());
  private readonly savedCitySlugsSignal = signal<readonly string[]>([
    'vijayawada',
    'visakhapatnam',
  ]);
  private readonly interestsSignal = signal<readonly DashboardInterestKey[]>([
    'student-life',
    'essential-services',
    'weekend-trips',
  ]);
  private readonly sampleBudgetPlansSignal =
    signal<readonly DashboardBudgetPlanCard[]>(buildSeededBudgetPlans());
  private readonly customActivitiesSignal = signal<readonly DashboardActivityRow[]>([]);
  private readonly preferencesSignal = signal<DashboardPreferencesState>({
    cityRecommendations: true,
    budgetReminders: true,
    productUpdates: false,
    personalizedRecommendations: true,
    publicProfile: false,
    saveRecentActivity: true,
  });

  private activitySeq = 1;

  readonly maskedMobile = this.maskedMobileSignal.asReadonly();
  readonly preferredCitySlug = this.preferredCitySlugSignal.asReadonly();
  readonly savedPlaces = this.savedPlacesSignal.asReadonly();
  readonly savedCitySlugs = this.savedCitySlugsSignal.asReadonly();
  readonly selectedInterests = this.interestsSignal.asReadonly();
  readonly preferences = this.preferencesSignal.asReadonly();

  readonly preferredCity = computed(
    () => getPilotCityBySlug(this.preferredCitySlugSignal()) ?? getPilotCityBySlug('vijayawada')!,
  );

  readonly savedCityCards = computed(() =>
    buildSavedCityCards(this.savedCitySlugsSignal(), this.preferredCitySlugSignal()),
  );

  readonly budgetPlans = computed<readonly DashboardBudgetPlanCard[]>(() => {
    const fromEstimator = this.costSession.savedPlans().map((plan) =>
      buildBudgetPlanCardFromAmounts({
        id: plan.id,
        name: plan.savedLabel,
        citySlug: plan.citySlug,
        profile: plan.profile,
        lifestyle: plan.lifestyle,
        accommodationType: plan.accommodationType,
        monthlyBudgetInr: plan.monthlyBudgetInr,
        amounts: plan.amounts,
        updatedAt: 'Saved in Cost Estimator (this session)',
        source: 'estimator-session',
      }),
    );
    return [...fromEstimator, ...this.sampleBudgetPlansSignal()];
  });

  readonly activityTimeline = computed<readonly DashboardActivityRow[]>(() => {
    const compareRows: DashboardActivityRow[] = this.compareSession
      .savedComparisons()
      .map((entry) => ({
        id: `live-cmp-${entry.id}`,
        action: `Saved comparison: ${entry.savedLabel}`,
        targetLabel: `City comparison · ${entry.citySlugs.length} cities (this session)`,
        categoryLabel: 'Comparison',
        occurredAt: 'This session',
        route: ['/compare'],
        queryParams: { cities: entry.citySlugs.join(',') },
      }));

    const estimatorRows: DashboardActivityRow[] = this.costSession.savedPlans().map((plan) => ({
      id: `live-budget-${plan.id}`,
      action: `Saved budget plan: ${plan.savedLabel}`,
      targetLabel: `Cost estimator · ${plan.cityName} (this session)`,
      categoryLabel: 'Budget plan',
      occurredAt: 'This session',
      route: ['/cost-estimator'],
      queryParams: { city: plan.citySlug, profile: plan.profile },
    }));

    const customChatRows: DashboardActivityRow[] = this.assistantSession
      .threads()
      .filter((t) => !t.isSeededExample)
      .map((t) => ({
        id: `live-chat-${t.id}`,
        action: `Started assistant chat: ${t.title}`,
        targetLabel: `AI City Assistant · ${getPilotCityBySlug(t.citySlug)?.name ?? t.citySlug}`,
        categoryLabel: 'AI Assistant',
        occurredAt: 'This session',
        route: ['/assistant'],
        queryParams: { city: t.citySlug },
      }));

    return [
      ...this.customActivitiesSignal(),
      ...estimatorRows,
      ...compareRows,
      ...customChatRows,
      ...buildSeededActivityTimeline(),
    ];
  });

  readonly stats = computed(() => {
    const recentSearchCount = this.activityTimeline().filter(
      (row) => row.categoryLabel === 'City search',
    ).length;

    return [
      {
        label: 'Saved places',
        value: this.savedPlacesSignal().length,
        hint: 'Places in your shortlist',
      },
      {
        label: 'Saved cities',
        value: this.savedCitySlugsSignal().length,
        hint: 'Cities you’re exploring',
      },
      {
        label: 'Budget plans',
        value: this.budgetPlans().length,
        hint: 'Monthly plans saved',
      },
      {
        label: 'Recent searches',
        value: recentSearchCount,
        hint: 'City searches in this preview',
      },
    ] as const;
  });

  setPreferredCity(citySlug: string): void {
    if (!isKnownPilotCitySlug(citySlug)) {
      return;
    }
    const city = getPilotCityBySlug(citySlug)!;
    this.preferredCitySlugSignal.set(city.slug);
    this.authSession.updateDemoUserDetails({
      preferredCityName: city.name,
      preferredState: 'Andhra Pradesh',
    });
    if (!this.savedCitySlugsSignal().includes(city.slug)) {
      this.savedCitySlugsSignal.update((current) => [city.slug, ...current]);
    }
    this.recordActivity(`Updated preferred city to ${city.name}`, 'City preference', [
      '/cities',
      city.slug,
    ]);
  }

  toggleSavedCity(citySlug: string): void {
    if (!isKnownPilotCitySlug(citySlug)) {
      return;
    }
    const city = getPilotCityBySlug(citySlug)!;
    const current = this.savedCitySlugsSignal();
    if (current.includes(citySlug)) {
      if (current.length <= 1) {
        return;
      }
      this.savedCitySlugsSignal.set(current.filter((slug) => slug !== citySlug));
      if (this.preferredCitySlugSignal() === citySlug) {
        const nextCity = this.savedCitySlugsSignal()[0];
        this.preferredCitySlugSignal.set(nextCity);
        const fallback = getPilotCityBySlug(nextCity);
        if (fallback) {
          this.authSession.updateDemoUserDetails({
            preferredCityName: fallback.name,
            preferredState: 'Andhra Pradesh',
          });
        }
      }
      this.recordActivity(`Removed ${city.name} from saved cities`, 'Saved cities', ['/explore']);
      return;
    }
    this.savedCitySlugsSignal.set([...current, citySlug]);
    this.recordActivity(`Saved ${city.name}`, 'Saved cities', ['/cities', city.slug]);
  }

  updateProfile(params: { readonly fullName: string; readonly maskedMobile?: string }): void {
    const cleanedName = params.fullName.trim();
    if (cleanedName) {
      this.authSession.updateDemoUserDetails({ fullName: cleanedName });
    }
    if (params.maskedMobile !== undefined && params.maskedMobile.trim().length > 0) {
      this.maskedMobileSignal.set(params.maskedMobile.trim());
    }
    this.recordActivity('Updated preview profile details', 'Profile update', [
      '/dashboard/profile',
    ]);
  }

  removeSavedPlace(slug: string): void {
    const target = this.savedPlacesSignal().find((item) => item.slug === slug);
    this.savedPlacesSignal.update((current) => current.filter((item) => item.slug !== slug));
    if (target) {
      this.recordActivity(`Removed ${target.title} from favorites`, 'Saved places', [
        '/places',
        target.slug,
      ]);
    }
  }

  restoreSampleSavedPlaces(): void {
    this.savedPlacesSignal.set(buildSeededSavedPlaces());
    this.recordActivity('Restored sample saved places', 'Saved places', [
      '/dashboard/saved-places',
    ]);
  }

  toggleInterest(interest: DashboardInterestKey): void {
    this.interestsSignal.update((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  }

  deleteBudgetPlan(planId: string): void {
    const fromEstimator = this.costSession.savedPlans().some((p) => p.id === planId);
    if (fromEstimator) {
      this.costSession.removePlan(planId);
    } else {
      this.sampleBudgetPlansSignal.update((current) => current.filter((p) => p.id !== planId));
    }
    this.recordActivity('Removed a saved budget plan', 'Budget plan', ['/dashboard/budget-plans']);
  }

  restoreSampleBudgetPlans(): void {
    this.sampleBudgetPlansSignal.set(buildSeededBudgetPlans());
  }

  updatePreferences(next: DashboardPreferencesState): void {
    this.preferencesSignal.set({ ...next });
    this.recordActivity('Updated notification and privacy preferences', 'Account settings', [
      '/dashboard/settings',
    ]);
  }

  resetDemoDashboard(): void {
    this.maskedMobileSignal.set('+91 9XXXX 21468');
    this.preferredCitySlugSignal.set('vijayawada');
    this.savedPlacesSignal.set(buildSeededSavedPlaces());
    this.savedCitySlugsSignal.set(['vijayawada', 'visakhapatnam']);
    this.interestsSignal.set(['student-life', 'essential-services', 'weekend-trips']);
    this.sampleBudgetPlansSignal.set(buildSeededBudgetPlans());
    this.customActivitiesSignal.set([]);
    this.preferencesSignal.set({
      cityRecommendations: true,
      budgetReminders: true,
      productUpdates: false,
      personalizedRecommendations: true,
      publicProfile: false,
      saveRecentActivity: true,
    });
    this.activitySeq = 1;
  }

  private recordActivity(action: string, categoryLabel: string, route: readonly string[]): void {
    if (!this.preferencesSignal().saveRecentActivity) {
      return;
    }
    const id = `act-user-${this.activitySeq++}`;
    this.customActivitiesSignal.update((current) => [
      {
        id,
        action,
        targetLabel: `${categoryLabel} · This session`,
        categoryLabel,
        occurredAt: 'Just now',
        route,
      },
      ...current.slice(0, 7),
    ]);
  }
}

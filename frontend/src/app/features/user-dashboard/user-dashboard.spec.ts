import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { isKnownPlaceRouteSlug } from '../../shared/data/cities.data';
import { CityComparisonSessionService } from '../city-comparison/city-comparison-session.service';
import { CostEstimatorSessionService } from '../cost-estimator/cost-estimator-session.service';
import { buildDefaultAllocation } from '../cost-estimator/cost-estimator.data';
import { UserDashboardSessionService } from './user-dashboard-session.service';

describe('Phase 4.11 User Dashboard (/dashboard/*)', () => {
  let router: Router;
  let authSession: AuthSessionService;
  let dashboardSession: UserDashboardSessionService;
  let costSession: CostEstimatorSessionService;
  let compareSession: CityComparisonSessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    router = TestBed.inject(Router);
    authSession = TestBed.inject(AuthSessionService);
    dashboardSession = TestBed.inject(UserDashboardSessionService);
    costSession = TestBed.inject(CostEstimatorSessionService);
    compareSession = TestBed.inject(CityComparisonSessionService);

    costSession.clearAll();
    compareSession.clearAll();
    dashboardSession.resetDemoDashboard();
    authSession.enterDemoUserSession();
  });

  it('redirects guests away from /dashboard/overview via route guard', async () => {
    authSession.clearSession();
    await RouterTestingHarness.create('/dashboard/overview');
    expect(router.url).toBe('/auth/login?returnUrl=%2Fdashboard%2Foverview');
  });

  it('renders full Figma overview with live Phase 4.7 aligned costs, valid place links, and no auth-forgot bounce link', async () => {
    const harness = await RouterTestingHarness.create('/dashboard/overview');
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Welcome back, Ananya.');
    expect(el.querySelectorAll('.ud-stat-card').length).toBe(4);
    expect(el.textContent).toContain('₹16,500');
    expect(el.textContent).toContain('₹17,500');
    expect(el.textContent).toContain('₹3,500');
    expect(el.textContent).toContain('₹4,500');
    expect(el.textContent).toContain('+91 9XXXX 21468');
    expect(el.textContent).toContain('Demo dashboard');

    // Never link authenticated dashboard users to /auth/forgot-password (guest guard bounces)
    expect(el.querySelector('a[href*="/auth/forgot-password"]')).toBeNull();

    // Every saved place links to a valid canonical or sample route
    for (const item of dashboardSession.savedPlaces()) {
      expect(isKnownPlaceRouteSlug(item.slug)).toBe(true);
    }
  });

  it('updates sidebar/auth identity when editing profile or changing preferred city', async () => {
    const harness = await RouterTestingHarness.create('/dashboard/overview');
    const rootEl = harness.fixture.nativeElement as HTMLElement;
    const el = harness.routeNativeElement as HTMLElement;

    const citySelect = el.querySelector('#ud-overview-city-select') as HTMLSelectElement;
    citySelect.value = 'guntur';
    citySelect.dispatchEvent(new Event('change'));
    harness.detectChanges();

    expect(authSession.user()?.preferredCityName).toBe('Guntur');
    expect(rootEl.querySelector('.dashboard-shell__city-name')?.textContent?.trim()).toBe('Guntur');
    expect(el.textContent).toContain('Recommended in Guntur');

    // Edit profile inline
    const editBtn = Array.from(el.querySelectorAll('.ud-profile button')).find((b) =>
      b.textContent?.includes('Edit profile'),
    ) as HTMLButtonElement;
    editBtn.click();
    harness.detectChanges();

    const nameInput = el.querySelector('#ud-profile-name') as HTMLInputElement;
    nameInput.value = 'Priya Nair';
    nameInput.dispatchEvent(new Event('input'));
    harness.detectChanges();

    const profileForm = el.querySelector('.ud-profile__form') as HTMLFormElement;
    profileForm.dispatchEvent(new Event('submit'));
    harness.detectChanges();

    expect(authSession.user()?.fullName).toBe('Priya Nair');
    expect(rootEl.querySelector('.dashboard-shell__avatar')?.textContent?.trim()).toBe('PN');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Welcome back, Priya.');
  });

  it('filters/removes/restores saved places, reflects Cost Estimator & Comparison sessions live, and handles settings notices', async () => {
    // Save live snapshots in Phase 4.7 and Phase 4.8 session stores
    costSession.savePlan({
      citySlug: 'tirupati',
      cityName: 'Tirupati',
      profile: 'student',
      lifestyle: 'balanced',
      accommodationType: 'pg-hostel',
      monthlyBudgetInr: 18_000,
      totalMonthlyInr: 15_000,
      estimatedYearlyInr: 180_000,
      amounts: buildDefaultAllocation('tirupati', 'student', 'balanced', 'pg-hostel'),
    });
    compareSession.saveComparison({
      citySlugs: ['guntur', 'tirupati'],
      priorityFocus: 'monthly-budget',
    });

    const harness = await RouterTestingHarness.create('/dashboard/saved-places?category=hospitals');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.querySelectorAll('.ud-saved__row').length).toBe(1);

    const removeBtn = el.querySelector('.ud-saved__remove-btn') as HTMLButtonElement;
    removeBtn.click();
    harness.detectChanges();
    expect(el.textContent).toContain('No saved places in this filter');

    const restoreBtn = Array.from(el.querySelectorAll('.ud-saved__empty button')).find((b) =>
      b.textContent?.includes('Restore sample places'),
    ) as HTMLButtonElement;
    restoreBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('.ud-saved__row').length).toBe(5);

    // Budget plans route includes live Cost Estimator session plan (3 total = 1 live + 2 samples)
    await harness.navigateByUrl('/dashboard/budget-plans');
    const budgetEl = harness.routeNativeElement as HTMLElement;
    expect(budgetEl.querySelectorAll('.ud-plan-card').length).toBe(3);
    expect(budgetEl.textContent).toContain('Tirupati · Student');
    expect(budgetEl.textContent).toContain('₹15,000');

    // Delete live plan
    const deleteBtns = budgetEl.querySelectorAll('.ud-plan-card__delete');
    (deleteBtns[0] as HTMLButtonElement).click();
    harness.detectChanges();
    expect(budgetEl.querySelectorAll('.ud-plan-card').length).toBe(2);

    // Activity route includes live City Comparison entry
    await harness.navigateByUrl('/dashboard/activity');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Saved comparison: Guntur vs Tirupati',
    );

    // Settings route handles inline security notice and save feedback
    await harness.navigateByUrl('/dashboard/settings');
    const settingsEl = harness.routeNativeElement as HTMLElement;
    const securityBtns = Array.from(settingsEl.querySelectorAll('.ud-settings__security button'));
    (securityBtns[0] as HTMLButtonElement).click();
    harness.detectChanges();
    expect(settingsEl.textContent).toContain('Password changes are disabled in this UI prototype.');

    const savePrefsBtn = Array.from(settingsEl.querySelectorAll('.ud-settings__head button')).find(
      (b) => b.textContent?.includes('Save preferences'),
    ) as HTMLButtonElement;
    savePrefsBtn.click();
    harness.detectChanges();
    expect(settingsEl.textContent).toContain('Preferences updated for this preview session only.');
  });

  it('loads all 7 User Dashboard sub-routes cleanly with single h1 per page', async () => {
    const harness = await RouterTestingHarness.create('/dashboard/overview');
    for (const path of [
      '/dashboard/overview',
      '/dashboard/profile',
      '/dashboard/saved-places',
      '/dashboard/saved-cities',
      '/dashboard/budget-plans',
      '/dashboard/activity',
      '/dashboard/settings',
    ]) {
      await harness.navigateByUrl(path);
      const el = harness.routeNativeElement as HTMLElement;
      expect(el.querySelectorAll('h1').length).toBe(1);
    }
  });
});

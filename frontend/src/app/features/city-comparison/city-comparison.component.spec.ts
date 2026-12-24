import { Location } from '@angular/common';
import { Component, getPlatform, destroyPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { CityComparisonSessionService } from './city-comparison-session.service';

@Component({
  selector: 'app-city-comparison-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class CityComparisonSsrOutletRootComponent {}

describe('CityComparisonComponent (/compare)', () => {
  let router: Router;
  let location: Location;
  let harness: RouterTestingHarness;
  let sessionService: CityComparisonSessionService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    sessionService = TestBed.inject(CityComparisonSessionService);
    sessionService.clearAll();
    harness = await RouterTestingHarness.create('/compare');
    router.initialNavigation();
  });

  it('renders all 6 Figma comparison sections, Phase 4.7 aligned costs, charts, matrices, and non-fabricated disclaimers', () => {
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe(
      'Compare cities. Choose what fits your life.',
    );
    expect(el.textContent).toContain('Your cities, side by side');
    expect(el.textContent).toContain('What could everyday life cost?');
    expect(el.textContent).toContain('Everyday essentials, in context.');
    expect(el.textContent).toContain('What does a good day look like for you?');
    expect(el.textContent).toContain('Find the city that matches your priorities.');
    expect(el.textContent).toContain('Illustrative sample data');
    expect(el.textContent).toContain('There’s no universal winner.');

    expect(el.querySelectorAll('.cmp-slot').length).toBe(2);
    expect(el.querySelectorAll('.cmp-cost-table__total-val').length).toBe(2);
    expect(el.textContent).toContain('₹16,500');
    expect(el.textContent).toContain('₹17,500');
    expect(el.textContent).toContain('₹1,000 monthly gap in this sample');

    expect(el.querySelectorAll('.cmp-matrix-sec').length).toBe(2);
    expect(el.querySelectorAll('.cmp-table tbody tr').length).toBe(11);

    const exploreLinks = Array.from(el.querySelectorAll('.cmp-city-card__link')).map((a) =>
      a.getAttribute('href'),
    );
    expect(exploreLinks).toEqual(['/cities/vijayawada', '/cities/visakhapatnam']);
    expect(el.querySelector('.cmp-cost__cta')?.getAttribute('href')).toBe(
      '/cost-estimator?city=vijayawada',
    );
  });

  it('supports changing cities, adding up to 4, removing, resetting, and syncing select DOM values accurately', async () => {
    const el = harness.routeNativeElement as HTMLElement;

    const cityBSelect = el.querySelector('#cmp-city-select-1') as HTMLSelectElement;
    cityBSelect.value = 'guntur';
    cityBSelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe('/compare?cities=vijayawada,guntur');
    expect(el.textContent).toContain('₹14,500');
    expect(el.textContent).toContain('₹2,000 monthly gap in this sample');

    // In-page Back/Forward syncs URL and live <select>.value dynamically
    location.back();
    await vi.waitFor(() => {
      expect(location.path()).toBe('/compare');
      expect(router.url).toBe('/compare');
    });
    harness.detectChanges();
    expect((el.querySelector('#cmp-city-select-1') as HTMLSelectElement).value).toBe(
      'visakhapatnam',
    );
    expect(el.textContent).toContain('₹17,500');

    location.forward();
    await vi.waitFor(() => {
      expect(location.path()).toBe('/compare?cities=vijayawada,guntur');
      expect(router.url).toBe('/compare?cities=vijayawada,guntur');
    });
    harness.detectChanges();
    expect((el.querySelector('#cmp-city-select-1') as HTMLSelectElement).value).toBe('guntur');
    expect(el.textContent).toContain('₹14,500');

    // Add 3rd and 4th cities
    const addBtn = el.querySelector(
      'button[aria-label="Add another city to comparison"]',
    ) as HTMLButtonElement;
    addBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('.cmp-slot').length).toBe(3);

    addBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('.cmp-slot').length).toBe(4);
    expect(el.textContent).toContain('₹3,000 monthly spread across 4 cities');
    expect(
      (
        el.querySelector(
          'button[aria-label="All 4 pilot cities are currently compared"]',
        ) as HTMLButtonElement
      ).disabled,
    ).toBe(true);

    // Remove slot 3
    const removeButtons = el.querySelectorAll('.cmp-slot__remove');
    (removeButtons[2] as HTMLButtonElement).click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('.cmp-slot').length).toBe(3);

    // Reset restores Vijayawada + Visakhapatnam AND updates live <select>.value dynamically
    const resetBtn = Array.from(el.querySelectorAll('.cmp-btn-outline')).find(
      (btn) => btn.textContent?.trim() === 'Reset',
    ) as HTMLButtonElement;
    resetBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelectorAll('.cmp-slot').length).toBe(2);
    expect(router.url).toBe('/compare');
    expect((el.querySelector('#cmp-city-select-0') as HTMLSelectElement).value).toBe('vijayawada');
    expect((el.querySelector('#cmp-city-select-1') as HTMLSelectElement).value).toBe(
      'visakhapatnam',
    );
  });

  it('supports incoming single-city links, invalid URL canonicalization, Back/Forward, priority chips, and unique session saves', async () => {
    const el = harness.routeNativeElement as HTMLElement;

    // Single city deep-link from Place Details / Cost Estimator -> auto-pairs second city
    await router.navigateByUrl('/compare?cities=tirupati');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect((el.querySelector('#cmp-city-select-0') as HTMLSelectElement).value).toBe('tirupati');
    expect((el.querySelector('#cmp-city-select-1') as HTMLSelectElement).value).toBe('vijayawada');
    expect(router.url).toBe('/compare?cities=tirupati,vijayawada');

    // Save twice even with same city set -> unique stable accessible names
    const saveBtn = el.querySelector('.cmp-hero__top app-button button') as HTMLButtonElement;
    saveBtn.click();
    harness.detectChanges();
    saveBtn.click();
    harness.detectChanges();

    const loadButtons = Array.from(
      el.querySelectorAll('.cmp-saved__btn:not(.cmp-saved__btn--remove)'),
    ) as HTMLButtonElement[];
    const loadLabels = loadButtons.map((b) => b.getAttribute('aria-label'));
    expect(loadLabels).toEqual([
      'Load comparison 2 for Tirupati vs Vijayawada (2 cities)',
      'Load comparison 1 for Tirupati vs Vijayawada (2 cities)',
    ]);
    expect(new Set(loadLabels).size).toBe(2);

    // Mutate current comparison to Guntur vs Visakhapatnam and verify saved snapshot #1 restores Tirupati vs Vijayawada
    await router.navigateByUrl('/compare?cities=guntur,visakhapatnam,unknown');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe('/compare?cities=guntur,visakhapatnam');

    loadButtons[1].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect((el.querySelector('#cmp-city-select-0') as HTMLSelectElement).value).toBe('tirupati');

    // Priority filter chip updates aria-pressed and live guidance
    const commuteChip = Array.from(el.querySelectorAll('.cmp-priorities__chip')).find(
      (btn) => btn.textContent?.trim() === 'Daily commute',
    ) as HTMLButtonElement;
    commuteChip.click();
    harness.detectChanges();
    expect(commuteChip.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.cmp-priorities__note')?.textContent).toContain('Daily commute focus');

    // Remove saved item
    const removeSavedBtn = el.querySelector('.cmp-saved__btn--remove') as HTMLButtonElement;
    removeSavedBtn.click();
    harness.detectChanges();
    expect(el.querySelectorAll('.cmp-saved__item').length).toBe(1);

    // Route Back/Forward preserves comparison URL state cleanly
    await router.navigateByUrl('/cities/tirupati');
    expect(location.path()).toBe('/cities/tirupati');

    location.back();
    await harness.fixture.whenStable();
    expect(location.path()).toBe('/compare?cities=tirupati,vijayawada');

    location.forward();
    await harness.fixture.whenStable();
    expect(location.path()).toBe('/cities/tirupati');

    // Re-entering /compare?cities=guntur,tirupati updates controls immediately
    await harness.navigateByUrl('/compare?cities=guntur,tirupati');
    const rehydratedEl = harness.routeNativeElement as HTMLElement;
    expect((rehydratedEl.querySelector('#cmp-city-select-0') as HTMLSelectElement).value).toBe(
      'guntur',
    );
    expect((rehydratedEl.querySelector('#cmp-city-select-1') as HTMLSelectElement).value).toBe(
      'tirupati',
    );
  });

  it('renders City Comparison cleanly on SSR with preselected city options before hydration', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const ssrHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          CityComparisonSsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-city-comparison-ssr-outlet></app-city-comparison-ssr-outlet></body></html>',
        url: '/compare?cities=guntur,tirupati',
      },
    );

    expect(ssrHtml).toContain('Compare cities. Choose what fits your life.');
    expect(ssrHtml).toContain('₹14,500');
    expect(ssrHtml).toContain('₹15,000');
    expect(ssrHtml).toMatch(/<option[^>]+value="guntur"[^>]+selected/i);
    expect(ssrHtml).toMatch(/<option[^>]+value="tirupati"[^>]+selected/i);
  });
});

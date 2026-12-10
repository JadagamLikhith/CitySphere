import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { ActivatedRoute, provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { ServicesDirectoryComponent } from './services-directory.component';
import {
  SAMPLE_SERVICE_LISTINGS,
  SERVICE_CATEGORY_FILTER_OPTIONS,
  normalizeServicesSearchQuery,
} from './services-directory.data';

@Component({
  selector: 'app-services-test-target',
  template: '<p>Target Screen</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ServicesTestTargetComponent {}

@Component({
  selector: 'app-services-ssr-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ServicesSsrRootComponent {}

describe('ServicesDirectoryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServicesDirectoryComponent, ServicesTestTargetComponent],
      providers: [
        provideRouter([
          { path: 'services', component: ServicesDirectoryComponent },
          { path: 'places/:slug', component: ServicesTestTargetComponent },
          { path: 'map', component: ServicesTestTargetComponent },
          { path: 'assistant', component: ServicesTestTargetComponent },
        ]),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    if (getPlatform()) {
      destroyPlatform();
    }
  });

  it('renders Figma Directory sections, all 8 categories, non-fabricated sample badges, and route links', async () => {
    const harness = await RouterTestingHarness.create('/services');
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('The right services. Right here.');
    expect(el.textContent).toContain('DISCOVER / SERVICES');
    expect(el.textContent).toContain('Services across Andhra Pradesh');
    expect(el.textContent).toContain('32 sample listings · Illustrative preview records');
    expect(el.textContent).toContain(
      'Preview directory · Illustrative sample listings with non-fabricated placeholders.',
    );
    expect(el.textContent).toContain(
      'Sample preview listings only — not verified real businesses.',
    );

    const pills = Array.from(el.querySelectorAll<HTMLButtonElement>('.services-pill'));
    expect(pills.map((btn) => btn.textContent?.trim())).toEqual(
      SERVICE_CATEGORY_FILTER_OPTIONS.map((opt) => opt.label),
    );
    expect(pills.length).toBe(9); // All services + 8 canonical categories

    expect(el.querySelectorAll('app-service-listing-card').length).toBe(
      SAMPLE_SERVICE_LISTINGS.length,
    );
    expect(el.textContent).toContain('Sample listing');

    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
      (a) => a.getAttribute('href') ?? '',
    );
    expect(hrefs.some((h) => h.startsWith('/places/vijayawada-hospitals-sample'))).toBe(true);
    expect(hrefs.some((h) => h.startsWith('/map?city=vijayawada'))).toBe(true);
    expect(hrefs).toContain('/assistant');
  });

  it('hydrates City Details deep links across city, all 8 categories, and locality filters', async () => {
    const router = TestBed.inject(Router);
    const harness = await RouterTestingHarness.create(
      '/services?city=vijayawada&category=hospitals',
    );
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('#services-results-heading')?.textContent?.trim()).toBe(
      'Services in Vijayawada',
    );
    expect((el.querySelector('#services-city-select') as HTMLSelectElement).value).toBe(
      'vijayawada',
    );
    expect(el.querySelectorAll('app-service-listing-card').length).toBe(1);
    expect(el.textContent).toContain('Vijayawada Multi-Care Clinic Guide');
    expect(el.textContent).toContain('Benz Circle, Vijayawada');

    // Locality deep link from City Details (/cities/visakhapatnam -> MVP Colony)
    await router.navigateByUrl('/services?city=visakhapatnam&locality=mvp-colony');
    harness.detectChanges();
    expect(el.querySelector('#services-results-heading')?.textContent?.trim()).toBe(
      'Services in Visakhapatnam',
    );
    expect(el.querySelectorAll('app-service-listing-card').length).toBeGreaterThanOrEqual(2);
    expect(el.textContent).toContain('MVP Colony, Visakhapatnam');

    // Verify all 8 category pills resolve cleanly in Visakhapatnam
    for (const category of SERVICE_CATEGORY_FILTER_OPTIONS.filter((opt) => opt.slug !== 'all')) {
      await router.navigateByUrl(`/services?city=visakhapatnam&category=${category.slug}`);
      harness.detectChanges();
      expect(
        el.querySelectorAll('app-service-listing-card').length,
        `Expected sample match for category '${category.slug}'`,
      ).toBeGreaterThan(0);
    }
  });

  it('preserves rapid typing, guards stale navigation echoes, and filters by features, distance, and sort', async () => {
    const router = TestBed.inject(Router);
    const route = TestBed.inject(ActivatedRoute);
    const harness = await RouterTestingHarness.create('/services?city=vijayawada');
    const el = harness.routeNativeElement as HTMLElement;
    const searchInput = el.querySelector('#services-search-input') as HTMLInputElement;

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    searchInput.value = 'benz';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(150);

    searchInput.value = 'benz ';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(150);

    searchInput.value = 'benz circle';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(searchInput.value).toBe('benz circle');

    // Stale navigation echo must not overwrite newer user input
    await router.navigate([], {
      relativeTo: route,
      queryParams: { city: 'vijayawada', q: 'benz' },
      replaceUrl: true,
      info: { csSyncEpoch: 0 },
    });
    harness.detectChanges();
    expect(searchInput.value).toBe('benz circle');

    await vi.advanceTimersByTimeAsync(300);
    harness.detectChanges();
    expect(router.parseUrl(router.url).queryParams['q']).toBe('benz circle');
    expect(el.textContent).toContain('Benz Circle, Vijayawada');

    // Submit normalizes extra whitespace and moves focus to results heading
    searchInput.value = '  multi-care   clinic  ';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    (
      el.querySelector('form.services-search-bar button[type="submit"]') as HTMLButtonElement
    ).click();
    await vi.advanceTimersByTimeAsync(0);
    harness.detectChanges();
    expect(searchInput.value).toBe('multi-care clinic');
    expect(router.parseUrl(router.url).queryParams['q']).toBe('multi-care clinic');
    expect(document.activeElement?.id).toBe('services-results-heading');
    expect(normalizeServicesSearchQuery('  governorpet   vijayawada ')).toBe(
      'governorpet vijayawada',
    );

    vi.useRealTimers();

    // Reset clears filters -> toggle sidebar checkboxes & distance radios -> check empty state
    (el.querySelector('.services-sidebar__reset') as HTMLButtonElement).click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe('/services');

    const checkboxes = Array.from(
      el.querySelectorAll<HTMLInputElement>('app-checkbox input[type="checkbox"]'),
    );
    expect(checkboxes.length).toBe(3);
    checkboxes[1].click(); // Online appointment
    await harness.fixture.whenStable();
    checkboxes[2].click(); // Parking available
    await harness.fixture.whenStable();

    const within2km = el.querySelector<HTMLInputElement>(
      'input[type="radio"][name="services-distance"][value="2km"]',
    ) as HTMLInputElement;
    within2km.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.parseUrl(router.url).queryParams).toEqual({
      features: 'appointment,parking',
      distance: '2km',
    });
    expect(el.querySelectorAll('app-service-listing-card').length).toBe(4);

    // Sort by name-asc
    const sortSelect = el.querySelector('#services-sort-select') as HTMLSelectElement;
    sortSelect.value = 'name-asc';
    sortSelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    expect(router.parseUrl(router.url).queryParams['sort']).toBe('name-asc');

    // Empty state on unmatched search
    searchInput.value = 'nonexistent-provider-xyz';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.textContent).toContain('No matching services found');
    (el.querySelector('app-empty-state button') as HTMLButtonElement).click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe('/services');
  });

  it('preserves state on Back/Forward, clears mismatched locality on city change, and canonicalizes invalid params', async () => {
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);

    const harness = await RouterTestingHarness.create(
      '/services?city=guntur&category=colleges&locality=brodipet&sort=name-asc',
    );
    const el = harness.routeNativeElement as HTMLElement;

    // Switching city to tirupati clears Guntur's 'brodipet' locality safely
    const citySelect = el.querySelector('#services-city-select') as HTMLSelectElement;
    citySelect.value = 'tirupati';
    citySelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.parseUrl(router.url).queryParams).toEqual({
      city: 'tirupati',
      category: 'colleges',
      sort: 'name-asc',
    });

    // Navigate away and back via browser history
    await router.navigateByUrl('/places/tirupati-colleges-sample');
    expect(location.path()).toBe('/places/tirupati-colleges-sample');

    location.back();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.parseUrl(location.path()).queryParams).toEqual({
      city: 'tirupati',
      category: 'colleges',
      sort: 'name-asc',
    });

    location.forward();
    await harness.fixture.whenStable();
    expect(location.path()).toBe('/places/tirupati-colleges-sample');

    // Invalid params canonicalize without navigation loops
    await router.navigateByUrl(
      '/services?city=invalid&category=none&locality=missing&features=bad,parking&distance=99km&sort=weird&q=%20clinic%20',
    );
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.parseUrl(router.url).queryParams).toEqual({
      q: 'clinic',
      features: 'parking',
    });
  });

  it('renders Services Directory with pre-hydration SSR selected attributes via @angular/platform-server', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          ServicesSsrRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-services-ssr-root></app-services-ssr-root></body></html>',
        url: '/services?city=vijayawada&category=hospitals&sort=name-asc',
      },
    );

    expect(html).toContain('The right services. Right here.');
    expect(html).toContain('Services in Vijayawada');
    expect(html).toContain('Vijayawada Multi-Care Clinic Guide');
    expect(html).toMatch(/<option[^>]*value="vijayawada"[^>]*selected/);
    expect(html).toMatch(/<option[^>]*value="name-asc"[^>]*selected/);
  });
});

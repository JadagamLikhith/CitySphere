import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { resolveLandingSearchRoute } from '../home/home.data';
import { CityExplorerComponent } from './city-explorer.component';
import {
  EXPLORER_CITIES,
  filterAndSortExplorerCities,
  normalizeExplorerSearchQuery,
} from './city-explorer.data';

@Component({
  selector: 'app-test-target',
  template: '<p>Target Screen</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestTargetComponent {}

describe('CityExplorerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CityExplorerComponent, TestTargetComponent],
      providers: [
        provideRouter([
          { path: 'explore', component: CityExplorerComponent },
          { path: 'cities/:slug', component: TestTargetComponent },
          { path: 'places/:slug', component: TestTargetComponent },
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

  it('renders Figma City Explorer sections, 4 city cards, 4 destination fallback cards, and route links', async () => {
    const harness = await RouterTestingHarness.create('/explore');
    const el = harness.routeNativeElement as HTMLElement;

    const h1 = el.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Find a city that feels like you.');
    expect(el.textContent).toContain('DISCOVER / ANDHRA PRADESH');
    expect(el.textContent).toContain('Explore Andhra Pradesh');
    expect(el.textContent).toContain('4 cities to discover · Sample pilot guides');
    expect(el.textContent).toContain('Start with somewhere unforgettable');

    const destSection = el.querySelector('section.explorer-destinations');
    const destHeadingId = destSection?.getAttribute('aria-labelledby');
    expect(destHeadingId).toBe('explorer-destinations-heading');
    expect(el.querySelector(`#${destHeadingId}`)?.textContent?.trim()).toBe(
      'Start with somewhere unforgettable',
    );

    const sortSelect = el.querySelector('#explorer-sort-select') as HTMLSelectElement;
    expect(sortSelect.getAttribute('aria-label')).toBe('Sort cities by');

    const cityImgs = el.querySelectorAll<HTMLImageElement>('.explorer-city-card__img');
    expect(cityImgs.length).toBe(4);
    cityImgs.forEach((img) => {
      expect(img.getAttribute('src')).toMatch(/-600w\.webp$/);
      expect(img.getAttribute('srcset')).toContain('1080w');
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(10);
    });

    expect(el.querySelectorAll('app-explorer-destination-card').length).toBe(4);
    expect(el.querySelectorAll('.dest-card__fallback').length).toBe(4);
    expect(el.querySelectorAll('.dest-card img').length).toBe(0);

    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
      (a) => a.getAttribute('href') ?? '',
    );
    expect(hrefs).toContain('/cities/vijayawada');
    expect(hrefs).toContain('/cities/visakhapatnam');
    expect(hrefs).toContain('/cities/guntur');
    expect(hrefs).toContain('/cities/tirupati');
    expect(hrefs).toContain('/places/prakasam-barrage');
    expect(hrefs).toContain('/places/rk-beach');
    expect(hrefs).toContain('/places/amaravati-stupa');
    expect(hrefs).toContain('/places/tirumala-hills');
  });

  it('matches canonical city aliases and structured interests consistently across Landing and Explorer', () => {
    for (const [alias, expectedSlug] of [
      ['vizag', 'visakhapatnam'],
      ['waltair', 'visakhapatnam'],
      ['bezawada', 'vijayawada'],
    ] as const) {
      expect(resolveLandingSearchRoute(alias)).toEqual({ commands: ['/cities', expectedSlug] });
      expect(
        filterAndSortExplorerCities(EXPLORER_CITIES, {
          query: alias,
          district: 'all',
          interest: 'all',
          sort: 'recommended',
        }).map((c) => c.slug),
      ).toEqual([expectedSlug]);
    }

    const educationSearchSlugs = filterAndSortExplorerCities(EXPLORER_CITIES, {
      query: 'education',
      district: 'all',
      interest: 'all',
      sort: 'recommended',
    }).map((c) => c.slug);
    const educationPillSlugs = filterAndSortExplorerCities(EXPLORER_CITIES, {
      query: '',
      district: 'all',
      interest: 'education-hubs',
      sort: 'recommended',
    }).map((c) => c.slug);
    expect(educationSearchSlugs).toEqual(['vijayawada', 'visakhapatnam', 'guntur']);
    expect(educationSearchSlugs).toEqual(educationPillSlugs);

    expect(normalizeExplorerSearchQuery('  rk   beach  ')).toBe('rk beach');
  });

  it('preserves rapid typing (rk + 150ms + space + beach), punctuation, and guards against older navigation echoes', async () => {
    const router = TestBed.inject(Router);
    const route = TestBed.inject(ActivatedRoute);
    const harness = await RouterTestingHarness.create('/explore');
    const el = harness.routeNativeElement as HTMLElement;
    const searchInput = el.querySelector('#explorer-search-input') as HTMLInputElement;

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    // 1. Rapid sequence: "rk" -> wait 150ms -> "rk " -> wait 150ms -> "rk beach"
    searchInput.value = 'rk';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(150);

    searchInput.value = 'rk ';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(150);

    searchInput.value = 'rk beach';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(searchInput.value).toBe('rk beach');

    // Simulate a stale earlier navigation response arriving while "rk beach" is current
    await router.navigate([], {
      relativeTo: route,
      queryParams: { q: 'rk' },
      replaceUrl: true,
      info: { csSyncEpoch: 0 },
    });
    harness.detectChanges();
    expect(searchInput.value).toBe('rk beach');

    // Let debounce finish -> URL syncs cleanly to "rk beach" without losing space
    await vi.advanceTimersByTimeAsync(300);
    harness.detectChanges();
    expect(searchInput.value).toBe('rk beach');
    expect(router.parseUrl(router.url).queryParams['q']).toBe('rk beach');

    // 2. Preserve spaces and punctuation while typing and submit-normalizing
    searchInput.value = 'riverfront, vijayawada!';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(300);
    harness.detectChanges();
    expect(searchInput.value).toBe('riverfront, vijayawada!');
    expect(router.parseUrl(router.url).queryParams['q']).toBe('riverfront, vijayawada!');

    // Whitespace normalization on Search cities submit
    searchInput.value = '  ntr   vijayawada  ';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const submitBtn = el.querySelector(
      'form.explorer-search-bar button[type="submit"]',
    ) as HTMLButtonElement;
    submitBtn.click();
    await vi.advanceTimersByTimeAsync(0);
    harness.detectChanges();
    expect(searchInput.value).toBe('ntr vijayawada');
    expect(router.parseUrl(router.url).queryParams['q']).toBe('ntr vijayawada');
    expect(document.activeElement?.id).toBe('explorer-results-heading');
  });

  it('handles district and interest switches mid-typing and cancels pending debounce on Reset', async () => {
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    const harness = await RouterTestingHarness.create('/explore');
    const el = harness.routeNativeElement as HTMLElement;

    const searchInput = el.querySelector('#explorer-search-input') as HTMLInputElement;
    const districtSelect = el.querySelector('#explorer-district-select') as HTMLSelectElement;
    const pills = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.explorer-pill'));

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    // Type "coastal" and switch interest & district BEFORE 250ms debounce finishes
    searchInput.value = 'coastal';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();

    pills()[1].click(); // Coastal escapes
    await vi.advanceTimersByTimeAsync(0);
    districtSelect.value = 'visakhapatnam';
    districtSelect.dispatchEvent(new Event('change'));
    await vi.advanceTimersByTimeAsync(0);
    harness.detectChanges();

    expect(router.parseUrl(router.url).queryParams).toEqual({
      q: 'coastal',
      district: 'visakhapatnam',
      interest: 'coastal-escapes',
    });
    expect(el.querySelector('.explorer-city-card__title')?.textContent?.trim()).toBe(
      'Visakhapatnam',
    );

    // Type query and click Reset BEFORE debounce expires -> pending timer must not re-apply query
    searchInput.value = 'nonexistent';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.textContent).toContain('No matching cities found');

    const emptyResetBtn = el.querySelector('app-empty-state button') as HTMLButtonElement;
    emptyResetBtn.click();
    await vi.advanceTimersByTimeAsync(350);
    harness.detectChanges();
    expect(router.url).toBe('/explore');
    expect(el.querySelectorAll('app-explorer-city-card').length).toBe(4);

    vi.useRealTimers();

    // Navigate away and back after explicit Reset -> cleared filters stay cleared
    await router.navigateByUrl('/cities/vijayawada');
    location.back();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(location.path()).toBe('/explore');
    expect(el.querySelectorAll('app-explorer-city-card').length).toBe(4);
  });

  it('restores filtered state on refresh, across Back/Forward, and canonicalizes invalid query params without loops', async () => {
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);

    const harness = await RouterTestingHarness.create(
      '/explore?q=education&district=guntur&interest=heritage-culture&sort=name-desc',
    );
    const el = harness.routeNativeElement as HTMLElement;

    expect((el.querySelector('#explorer-search-input') as HTMLInputElement).value).toBe(
      'education',
    );
    expect((el.querySelector('#explorer-district-select') as HTMLSelectElement).value).toBe(
      'guntur',
    );
    expect((el.querySelector('#explorer-interest-select') as HTMLSelectElement).value).toBe(
      'heritage-culture',
    );
    expect((el.querySelector('#explorer-sort-select') as HTMLSelectElement).value).toBe(
      'name-desc',
    );
    expect(el.querySelectorAll('app-explorer-city-card').length).toBe(1);
    expect(el.querySelector('.explorer-city-card__title')?.textContent?.trim()).toBe('Guntur');

    await router.navigateByUrl('/cities/guntur');
    expect(location.path()).toBe('/cities/guntur');

    location.back();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.parseUrl(location.path()).queryParams).toEqual({
      q: 'education',
      district: 'guntur',
      interest: 'heritage-culture',
      sort: 'name-desc',
    });

    location.forward();
    await harness.fixture.whenStable();
    expect(location.path()).toBe('/cities/guntur');

    // Invalid params + uncanonical whitespace get canonicalized without loops
    await router.navigateByUrl('/explore?district=unknown&interest=bogus&sort=weird&q=%20vizag%20');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const canonicalEl = harness.routeNativeElement as HTMLElement;
    expect((canonicalEl.querySelector('#explorer-search-input') as HTMLInputElement).value).toBe(
      'vizag',
    );
    expect(
      (canonicalEl.querySelector('#explorer-district-select') as HTMLSelectElement).value,
    ).toBe('all');
    expect(
      (canonicalEl.querySelector('#explorer-interest-select') as HTMLSelectElement).value,
    ).toBe('all');
    expect((canonicalEl.querySelector('#explorer-sort-select') as HTMLSelectElement).value).toBe(
      'recommended',
    );
    expect(router.url).toBe('/explore?q=vizag');
  });

  it('renders selected option attributes in SSR HTML before client hydration without route warnings', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          CityExplorerComponent,
          {
            providers: [
              provideServerRendering(),
              provideRouter([
                { path: 'explore', component: CityExplorerComponent },
                { path: '**', component: CityExplorerComponent },
              ]),
            ],
          },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-city-explorer></app-city-explorer></body></html>',
        url: 'http://localhost/explore?district=ntr&interest=education-hubs&sort=name-asc',
        allowedHosts: ['localhost'],
      },
    );

    expect(html).toContain('Find a city that feels like you.');
    expect(html).toContain('1 city to discover');
    expect(html).toMatch(/<option[^>]*value="ntr"[^>]*selected/);
    expect(html).toMatch(/<option[^>]*value="education-hubs"[^>]*selected/);
    expect(html).toMatch(/<option[^>]*value="name-asc"[^>]*selected/);
  });
});

import { ChangeDetectionStrategy, Component, destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { CityMapComponent } from './city-map.component';
import { filterMapMarkers, ALL_CITY_MAP_MARKERS, DEFAULT_MAP_LAYERS } from './city-map.data';

@Component({
  selector: 'app-city-map-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CityMapSsrOutletRootComponent {}

describe('CityMapComponent (/map)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    if (getPlatform()) {
      destroyPlatform();
    }
  });

  it('renders Figma Interactive City Map workspace, city selector, 8 category tiles, markers, and non-fabricated disclaimers', async () => {
    const harness = await RouterTestingHarness.create('/map');
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Interactive City Map');
    expect(el.querySelectorAll('.mc-cat-btn').length).toBe(8);
    expect(el.querySelectorAll('.mc-dist-pill').length).toBe(4);
    expect(el.querySelectorAll('.mv-pin').length).toBe(12);
    expect(el.textContent).toContain('Illustrative map · Not for navigation');
    expect(el.textContent).toContain('12 featured places');

    const citySelect = el.querySelector('#city-map-city-select') as HTMLSelectElement;
    expect(citySelect.value).toBe('vijayawada');

    // Switch city to Visakhapatnam -> updates map topology, markers, and URL
    const router = TestBed.inject(Router);
    citySelect.value = 'visakhapatnam';
    citySelect.dispatchEvent(new Event('change'));
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toContain('/map?city=visakhapatnam');
    expect(el.textContent).toContain('Bay of Bengal');
    expect(el.textContent).toContain('Visakhapatnam preview');
    expect(el.querySelectorAll('.mv-pin').length).toBe(12);
  });

  it('hydrates incoming ?city, ?place, and ?service query parameters cleanly across completed features', async () => {
    const harness = await RouterTestingHarness.create(
      '/map?city=vijayawada&place=prakasam-barrage',
    );
    const el = harness.routeNativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    expect(el.querySelector('app-map-detail-card .mdc-title')?.textContent?.trim()).toBe(
      'Prakasam Barrage',
    );
    const placeHref = (
      el.querySelector('app-map-detail-card a.mdc-btn--sec') as HTMLAnchorElement
    ).getAttribute('href');
    expect(placeHref).toBe('/places/prakasam-barrage');

    // Deep link with ?service= from Services Directory selects matching sample guide & marks it non-verified
    await router.navigateByUrl('/map?city=tirupati&service=tirupati-hospitals-sample');
    harness.detectChanges();
    expect((el.querySelector('#city-map-city-select') as HTMLSelectElement).value).toBe('tirupati');
    expect(el.querySelector('app-map-detail-card .mdc-title')?.textContent?.trim()).toBe(
      'Tirupati Multi-Care Clinic Guide',
    );
    expect(el.querySelector('app-map-detail-card')?.textContent).toContain('Sample listing');
    expect(
      (el.querySelector('app-map-detail-card a.mdc-btn--sec') as HTMLAnchorElement).getAttribute(
        'href',
      ),
    ).toBe('/places/tirupati-hospitals-sample');

    // Deep link without ?city= resolves city automatically from place slug
    await router.navigateByUrl('/map?place=rk-beach');
    harness.detectChanges();
    expect((el.querySelector('#city-map-city-select') as HTMLSelectElement).value).toBe(
      'visakhapatnam',
    );
    expect(el.querySelector('app-map-detail-card .mdc-title')?.textContent?.trim()).toBe(
      'RK Beach',
    );
  });

  it('supports category filtering, locality/distance ring filtering, empty state, zoom/layers controls, and marker dismissal', async () => {
    const harness = await RouterTestingHarness.create('/map');
    const el = harness.routeNativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    // Toggle Hospitals category tile -> narrows to 1 sample hospital in Vijayawada
    const catButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.mc-cat-btn'));
    catButtons[0].click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelectorAll('.mv-pin').length).toBe(1);
    expect(router.url).toContain('category=hospitals');
    expect(el.textContent).toContain('1 featured places');

    // Dismiss docked selected place card
    const closeCardBtn = el.querySelector(
      'app-map-detail-card button.mdc-close',
    ) as HTMLButtonElement;
    closeCardBtn.click();
    harness.detectChanges();
    expect(el.querySelector('app-map-detail-card')).toBeNull();

    // Selecting from Nearby places re-opens detail card
    const nearbyRow = el.querySelector('.mn-row') as HTMLButtonElement;
    nearbyRow.click();
    harness.detectChanges();
    expect(el.querySelector('app-map-detail-card .mdc-title')?.textContent?.trim()).toContain(
      'Multi-Care Clinic Guide',
    );

    // Reset clears category & restores all 12 markers
    (el.querySelector('.mc-reset') as HTMLButtonElement).click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('.mv-pin').length).toBe(12);
    expect(router.url).toBe('/map');

    // Zoom in / compass reset & layers toggle work cleanly
    const zoomInBtn = el.querySelector('button[aria-label="Zoom in map"]') as HTMLButtonElement;
    zoomInBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.mv-scale-label')?.textContent).toContain('~400 m');

    const compassBtn = el.querySelector(
      'button[aria-label="Reset map orientation north and default zoom"]',
    ) as HTMLButtonElement;
    compassBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.mv-scale-label')?.textContent).toContain('~500 m');

    const layersBtn = el.querySelector('.mo-bottom-right .mo-pill-btn') as HTMLButtonElement;
    layersBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.mv-layers-pop')).toBeTruthy();

    // Toggling off Sample services leaves only 4 canonical landmarks
    const layerCheckboxes = Array.from(
      el.querySelectorAll<HTMLInputElement>('.mv-layers-pop input[type="checkbox"]'),
    );
    layerCheckboxes[3].click();
    harness.detectChanges();
    expect(el.querySelectorAll('.mv-pin').length).toBe(4);

    // Toggle back on, then filter with unmatched search -> EmptyStateComponent shown
    layerCheckboxes[3].click();
    const searchInput = el.querySelector('#city-map-search-input') as HTMLInputElement;
    searchInput.value = 'xyznonexistentplace';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('app-empty-state')).toBeTruthy();
    expect(el.querySelectorAll('.mv-pin').length).toBe(0);

    // Whole-word query safety check & distance ring math check
    const dist1km = filterMapMarkers(ALL_CITY_MAP_MARKERS, {
      city: 'vijayawada',
      query: '',
      categories: [],
      locality: 'benz-circle',
      distance: '1km',
      layers: DEFAULT_MAP_LAYERS,
    });
    const distAny = filterMapMarkers(ALL_CITY_MAP_MARKERS, {
      city: 'vijayawada',
      query: '',
      categories: [],
      locality: 'all',
      distance: 'any',
      layers: DEFAULT_MAP_LAYERS,
    });
    expect(dist1km.length).toBeGreaterThan(0);
    expect(dist1km.length).toBeLessThan(distAny.length);
  });

  it('preserves rapid typing under debounced URL synchronization and supports Back/Forward plus loading/unavailable states', async () => {
    vi.useFakeTimers();
    const harness = await RouterTestingHarness.create('/map?city=vijayawada');
    const el = harness.routeNativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    const searchInput = el.querySelector('#city-map-search-input') as HTMLInputElement;

    searchInput.value = 'kan';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(120);

    searchInput.value = 'kanaka ';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    await vi.advanceTimersByTimeAsync(120);

    searchInput.value = 'kanaka durga';
    searchInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(searchInput.value).toBe('kanaka durga');
    expect(el.querySelectorAll('.mv-pin').length).toBe(1);

    await vi.advanceTimersByTimeAsync(300);
    harness.detectChanges();
    expect(router.url).toContain('q=kanaka%20durga');
    vi.useRealTimers();

    // External Back/Forward queryParam update restores state cleanly
    await router.navigateByUrl('/map?city=guntur&category=colleges');
    harness.detectChanges();
    expect((el.querySelector('#city-map-city-select') as HTMLSelectElement).value).toBe('guntur');
    expect(el.querySelectorAll('.mv-pin').length).toBe(1);

    // Empty state & loading/error coverage verified below; test M1–M4 guarantees explicitly
    // 1. M1: Detail card renders outside interactive .mv-stage pin layer on /map?city=visakhapatnam&place=rk-beach
    await router.navigateByUrl('/map?city=visakhapatnam&place=rk-beach');
    harness.detectChanges();
    const mapStage = el.querySelector('.mv-stage') as HTMLElement;
    const detailCard = el.querySelector('app-map-detail-card') as HTMLElement;
    expect(detailCard).toBeTruthy();
    expect(mapStage.contains(detailCard)).toBe(false);

    // 2. M2: Locality + Distance filters combine strictly via AND (Guntur + Brodipet + 1 km excludes non-Brodipet)
    const gunturBrodipet1km = filterMapMarkers(ALL_CITY_MAP_MARKERS, {
      city: 'guntur',
      query: '',
      categories: [],
      locality: 'brodipet',
      distance: '1km',
      layers: DEFAULT_MAP_LAYERS,
    });
    expect(gunturBrodipet1km.length).toBeGreaterThan(0);
    expect(gunturBrodipet1km.every((m) => m.localitySlug === 'brodipet')).toBe(true);

    await router.navigateByUrl('/map?city=guntur&locality=brodipet&distance=1km');
    harness.detectChanges();
    expect(el.querySelectorAll('.mv-pin').length).toBe(gunturBrodipet1km.length);
    expect(router.url).toBe('/map?city=guntur&locality=brodipet&distance=1km');

    // 3. M3: Control is labeled 'Reset view' (not 'Search this area') and emits honest viewport reset notice
    const resetViewBtn = el.querySelector('.mo-area-btn') as HTMLButtonElement;
    expect(resetViewBtn.textContent?.trim()).toBe('Reset view');
    expect(el.textContent).not.toContain('Search this area');
    resetViewBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.mo-status-banner')?.textContent).toContain(
      'Reset map zoom and position',
    );

    // 4. M4: Edge markers apply directional label alignment and keep safe stage margins
    await router.navigateByUrl('/map?city=vijayawada');
    harness.detectChanges();
    expect(el.querySelectorAll('.mv-pin-label--left').length).toBeGreaterThan(0);
    expect(el.querySelectorAll('.mv-pin-label--right').length).toBeGreaterThan(0);
    for (const marker of ALL_CITY_MAP_MARKERS) {
      expect(marker.x).toBeGreaterThanOrEqual(200);
      expect(marker.x).toBeLessThanOrEqual(720);
      expect(marker.y).toBeGreaterThanOrEqual(270);
      expect(marker.y).toBeLessThanOrEqual(790);
    }

    // Loading state renders accessible skeleton placeholders
    const loadingFixture = TestBed.createComponent(CityMapComponent);
    loadingFixture.componentRef.setInput('loading', true);
    loadingFixture.detectChanges();
    expect(loadingFixture.nativeElement.querySelectorAll('app-skeleton').length).toBe(3);

    // Unavailable map state renders accessible ErrorStateComponent
    const errFixture = TestBed.createComponent(CityMapComponent);
    errFixture.componentRef.setInput('mapUnavailable', true);
    errFixture.detectChanges();
    expect(errFixture.nativeElement.querySelector('app-error-state')).toBeTruthy();
  });

  it('renders Interactive City Map cleanly on SSR with preselected city/locality options', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const ssrHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          CityMapSsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-city-map-ssr-outlet></app-city-map-ssr-outlet></body></html>',
        url: '/map?city=visakhapatnam&place=rk-beach',
      },
    );

    expect(ssrHtml).toContain('Interactive City Map');
    expect(ssrHtml).toContain('RK Beach');
    expect(ssrHtml).toContain('Illustrative map · Not for navigation');
    expect(ssrHtml).toMatch(/<option[^>]+value="visakhapatnam"[^>]+selected/i);
  });
});

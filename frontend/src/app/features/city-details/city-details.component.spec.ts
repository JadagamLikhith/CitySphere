import {
  ChangeDetectionStrategy,
  Component,
  RESPONSE_INIT,
  destroyPlatform,
  getPlatform,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { PILOT_CITIES, getCityImagePaths } from '../../shared/data/cities.data';
import { CityDetailsComponent } from './city-details.component';

@Component({
  selector: 'app-city-details-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SsrOutletRootComponent {}

describe('CityDetailsComponent & /cities/:slug route', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  afterEach(() => {
    if (getPlatform()) {
      destroyPlatform();
    }
  });

  it('renders city-specific Figma sections, shared data, and valid routes for all 4 pilot cities', async () => {
    const expectedRailHubs: Readonly<Record<string, string>> = {
      vijayawada: 'Vijayawada Junction',
      visakhapatnam: 'Visakhapatnam Junction',
      guntur: 'Guntur Junction',
      tirupati: 'Tirupati Railway Station',
    };

    const harness = await RouterTestingHarness.create('/cities/vijayawada');
    const router = TestBed.inject(Router);
    const titleService = TestBed.inject(Title);

    for (const city of PILOT_CITIES) {
      await router.navigateByUrl(`/cities/${city.slug}`);
      harness.detectChanges();
      const el = harness.routeNativeElement as HTMLElement;

      expect(titleService.getTitle()).toBe(`${city.name} — CitySphere`);

      const h1 = el.querySelector('h1');
      expect(h1?.textContent?.trim()).toBe(city.name);

      const heroImg = el.querySelector<HTMLImageElement>('.city-hero__img');
      const cityImages = getCityImagePaths(city.slug);
      expect(heroImg?.getAttribute('src')).toBe(cityImages.full1080);
      expect(heroImg?.getAttribute('srcset')).toBe(cityImages.srcset);
      expect(heroImg?.getAttribute('alt')).toBe(city.imageAlt);

      expect(el.textContent).toContain('Good to know');
      expect(el.textContent).toContain(expectedRailHubs[city.slug]);
      expect(el.textContent).toContain('Everyday essentials, sorted.');
      expect(el.textContent).toContain('Make time for the memorable');
      expect(el.textContent).toContain(`A few places to begin your ${city.name} story.`);
      expect(el.textContent).toContain('Find your corner of the city');
      expect(el.textContent).toContain(
        'Budget shown is an illustrative single-person estimate, not an official city average.',
      );

      expect(el.querySelectorAll('.city-service-tile').length).toBe(8);
      expect(el.querySelectorAll('app-city-place-card').length).toBe(4);
      expect(el.querySelectorAll('.city-locality-card').length).toBe(3);

      const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
        (a) => a.getAttribute('href') ?? '',
      );
      expect(hrefs).toContain('/explore');
      expect(hrefs).toContain(`/services?city=${city.slug}`);
      expect(hrefs).toContain(`/services?city=${city.slug}&category=hospitals`);
      expect(hrefs).toContain(`/map?city=${city.slug}`);
    }
  });

  it('renders optimized Vijayawada Figma place imagery and clean fallbacks for non-photo places', async () => {
    const harness = await RouterTestingHarness.create('/cities/vijayawada');
    const el = harness.routeNativeElement as HTMLElement;

    const placeImgs = Array.from(el.querySelectorAll<HTMLImageElement>('app-city-place-card img'));
    expect(placeImgs.length).toBe(4);
    expect(placeImgs.map((img) => img.getAttribute('src'))).toEqual([
      '/assets/images/city-vijayawada-600w.webp',
      '/assets/images/place-kanaka-durga-temple-600w.webp',
      '/assets/images/place-bhavani-island-600w.webp',
      '/assets/images/place-undavalli-caves-600w.webp',
    ]);

    await TestBed.inject(Router).navigateByUrl('/cities/tirupati');
    harness.detectChanges();
    const tirupatiEl = harness.routeNativeElement as HTMLElement;
    expect(tirupatiEl.querySelectorAll('app-city-place-card img').length).toBe(1);
    expect(tirupatiEl.querySelectorAll('app-city-place-card .place-card__fallback').length).toBe(3);
  });

  it('supports prototype Save city toggle per city and section anchor tab selection', async () => {
    const harness = await RouterTestingHarness.create('/cities/vijayawada');
    const el = harness.routeNativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    const saveBtn = el.querySelector(
      '.city-identity__actions app-button button',
    ) as HTMLButtonElement;
    expect(saveBtn.textContent?.trim()).toBe('Save city');

    saveBtn.click();
    harness.detectChanges();
    expect(saveBtn.textContent?.trim()).toBe('Saved');
    expect(saveBtn.getAttribute('aria-label')).toContain('Remove Vijayawada from saved cities');

    await router.navigateByUrl('/cities/guntur');
    harness.detectChanges();
    const gunturSaveBtn = el.querySelector(
      '.city-identity__actions app-button button',
    ) as HTMLButtonElement;
    expect(gunturSaveBtn.textContent?.trim()).toBe('Save city');

    const tabLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('.city-tabs .city-tab'));
    expect(tabLinks.length).toBe(5);
    expect(tabLinks[0].getAttribute('aria-current')).toBe('location');
    for (const tabLink of tabLinks) {
      const targetId = (tabLink.getAttribute('href') ?? '').replace(/^#/, '');
      expect(el.querySelector(`#${targetId}`), `Missing section target #${targetId}`).toBeTruthy();
    }

    tabLinks[4].click();
    harness.detectChanges();
    expect(tabLinks[0].getAttribute('aria-current')).toBeNull();
    expect(tabLinks[4].getAttribute('aria-current')).toBe('location');
  });

  it('falls back cleanly to 404 NotFoundComponent on unknown or uncanonical city slugs', async () => {
    const router = TestBed.inject(Router);

    const harness = await RouterTestingHarness.create('/cities/unknown-city');
    const el = harness.routeNativeElement as HTMLElement;
    expect(router.url).toBe('/cities/unknown-city');
    expect(el.textContent).toContain('404 · Page not found');

    await router.navigateByUrl('/cities/Vijayawada');
    harness.detectChanges();
    expect(el.textContent).toContain('404 · Page not found');

    // Defense-in-depth fallback if component is instantiated directly with an unknown slug
    const directFixture = TestBed.createComponent(CityDetailsComponent);
    directFixture.componentRef.setInput('slug', 'missing-slug');
    directFixture.detectChanges();
    expect((directFixture.nativeElement as HTMLElement).textContent).toContain(
      '404 · Page not found',
    );
  });

  it('renders City Details via @angular/platform-server and sets HTTP 404 status on invalid city slugs', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          SsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-city-details-ssr-outlet></app-city-details-ssr-outlet></body></html>',
        url: '/cities/vijayawada',
      },
    );

    expect(html).toContain('Vijayawada');
    expect(html).toContain('The heart of the Krishna.');
    expect(html).toContain('Good to know');
    expect(html).toContain('Kanaka Durga Temple');
    expect(html).toContain('Benz Circle');

    if (getPlatform()) {
      destroyPlatform();
    }

    const responseInit: ResponseInit = {};
    const notFoundHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          SsrOutletRootComponent,
          {
            providers: [
              provideServerRendering(),
              provideRouter(routes),
              { provide: RESPONSE_INIT, useValue: responseInit },
            ],
          },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-city-details-ssr-outlet></app-city-details-ssr-outlet></body></html>',
        url: '/cities/nonexistent-city',
      },
    );

    expect(notFoundHtml).toContain('404 · Page not found');
    expect(responseInit.status).toBe(404);
  });
});

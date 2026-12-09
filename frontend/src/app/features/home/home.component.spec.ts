import { destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router } from '@angular/router';
import { HomeComponent } from './home.component';
import { resolveLandingSearchRoute } from './home.data';

describe('HomeComponent (Landing Page)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    if (getPlatform()) {
      destroyPlatform();
    }
  });

  it('renders all 6 Figma landing sections with semantic headings and accessible images', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const h1s = el.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent).toContain('Discover Your City.');
    expect(h1s[0].textContent).toContain('Simplify Your Life.');

    expect(el.querySelectorAll('section').length).toBe(6);
    expect(el.querySelectorAll('.hero__badge')[0]?.textContent?.trim()).toBe(
      'EXPLORE ANDHRA PRADESH',
    );
    expect(el.textContent).toContain('Find your next city');
    expect(el.textContent).toContain('Your city, at your fingertips');
    expect(el.textContent).toContain('A little discovery goes a long way');
    expect(el.textContent).toContain('A new city. A clearer budget.');
    expect(el.textContent).toContain('Local answers. Smarter days.');

    expect(el.querySelectorAll('app-city-highlight-card').length).toBe(8);
    expect(el.querySelectorAll('.category-tile').length).toBe(8);

    // Budget sample preview explicitly distinguishes illustrative sample data
    expect(el.textContent).toContain('VIJAYAWADA · STUDENT LIVING · SAMPLE');
    expect(el.textContent).toContain('Illustrative estimate');

    // Hero and popular city cards use optimized responsive WebP images; featured destinations use design fallbacks
    const heroImg = el.querySelector('.hero__preview-img') as HTMLImageElement;
    expect(heroImg.getAttribute('alt')?.trim().length).toBeGreaterThan(10);
    expect(heroImg.getAttribute('src')).toBe('/assets/images/city-vijayawada-1080w.webp');
    expect(heroImg.getAttribute('srcset')).toContain('city-vijayawada-600w.webp 600w');
    expect(heroImg.getAttribute('srcset')).toContain('city-vijayawada-1080w.webp 1080w');

    const cardImgs = el.querySelectorAll<HTMLImageElement>('.highlight-card__img');
    expect(cardImgs.length).toBe(4);
    cardImgs.forEach((img) => {
      expect(img.getAttribute('src')).toMatch(/-600w\.webp$/);
      expect(img.getAttribute('srcset')).toContain('1080w');
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(10);
    });

    expect(el.querySelectorAll('.highlight-card__fallback').length).toBe(4);
  });

  it('wires city cards, service categories, destinations, and promo CTAs to exact routes', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
      (a) => a.getAttribute('href') ?? '',
    );

    expect(hrefs).toContain('/cities/vijayawada');
    expect(hrefs).toContain('/cities/visakhapatnam');
    expect(hrefs).toContain('/cities/guntur');
    expect(hrefs).toContain('/cities/tirupati');

    expect(hrefs).toContain('/services?category=hospitals');
    expect(hrefs).toContain('/services?category=colleges');
    expect(hrefs).toContain('/services?category=pgs-hostels');
    expect(hrefs).toContain('/services?category=government');

    expect(hrefs).toContain('/places/prakasam-barrage');
    expect(hrefs).toContain('/places/rk-beach');
    expect(hrefs).toContain('/places/amaravati-stupa');
    expect(hrefs).toContain('/places/tirumala-hills');

    expect(hrefs).toContain('/explore');
    expect(hrefs).toContain('/map');
    expect(hrefs).toContain('/services');
    expect(hrefs).toContain('/cost-estimator');
    expect(hrefs).toContain('/assistant');
  });

  it('routes Hero search queries deterministically to cities, places, service categories, or explore', async () => {
    expect(resolveLandingSearchRoute('')).toEqual({ commands: ['/explore'] });
    expect(resolveLandingSearchRoute('Vijayawada')).toEqual({
      commands: ['/cities', 'vijayawada'],
    });
    expect(resolveLandingSearchRoute('vizag')).toEqual({
      commands: ['/cities', 'visakhapatnam'],
    });
    expect(resolveLandingSearchRoute('waltair')).toEqual({
      commands: ['/cities', 'visakhapatnam'],
    });
    expect(resolveLandingSearchRoute('bezawada')).toEqual({
      commands: ['/cities', 'vijayawada'],
    });
    expect(resolveLandingSearchRoute('RK Beach')).toEqual({
      commands: ['/places', 'rk-beach'],
    });
    expect(resolveLandingSearchRoute('pg hostel')).toEqual({
      commands: ['/services'],
      queryParams: { category: 'pgs-hostels' },
    });
    expect(resolveLandingSearchRoute('pg')).toEqual({
      commands: ['/services'],
      queryParams: { category: 'pgs-hostels' },
    });
    expect(resolveLandingSearchRoute('upgrade')).toEqual({
      commands: ['/explore'],
      queryParams: { q: 'upgrade' },
    });
    expect(resolveLandingSearchRoute('topgolf')).toEqual({
      commands: ['/explore'],
      queryParams: { q: 'topgolf' },
    });
    expect(resolveLandingSearchRoute('business')).toEqual({
      commands: ['/explore'],
      queryParams: { q: 'business' },
    });
    expect(resolveLandingSearchRoute('weekend coastal itinerary')).toEqual({
      commands: ['/explore'],
      queryParams: { q: 'weekend coastal itinerary' },
    });

    const router = TestBed.inject(Router);
    let navigatedUrl = '';
    const originalNavigate = router.navigate.bind(router);
    router.navigate = (async (commands, extras) => {
      navigatedUrl = router.createUrlTree(commands, extras).toString();
      return true;
    }) as typeof router.navigate;

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const searchInput = el.querySelector('#hero-search-input') as HTMLInputElement;
    const label = el.querySelector('label[for="hero-search-input"]');
    expect(label?.textContent?.trim()).toBe('Search a city, place or service');

    searchInput.value = 'Hospitals';
    searchInput.dispatchEvent(new Event('input'));
    const form = el.querySelector('form.hero__search') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    expect(navigatedUrl).toBe('/services?category=hospitals');

    router.navigate = originalNavigate;
  });

  it('renders cleanly during server-side rendering via @angular/platform-server', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          HomeComponent,
          { providers: [provideServerRendering(), provideRouter([])] },
          context,
        ),
      {
        document: '<!doctype html><html><head></head><body><app-home></app-home></body></html>',
        url: 'http://localhost/',
        allowedHosts: ['localhost'],
      },
    );

    expect(html).toContain('Discover Your City.');
    expect(html).toContain('Vijayawada');
    expect(html).toContain('Prakasam Barrage');
    expect(html).toContain('/services?category=hospitals');
    expect(html).toContain('₹16,500');
    expect(html).toContain('Meet your city assistant');
  });
});

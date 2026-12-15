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
import { PlaceDetailsComponent } from './place-details.component';
import { getPlaceDetailsRecord } from './place-details.data';

@Component({
  selector: 'app-place-details-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PlaceSsrOutletRootComponent {}

describe('PlaceDetailsComponent & /places/:slug route', () => {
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

  it('renders canonical places across all 4 pilot cities with Figma sections, honest status, and non-fabricated empty reviews', async () => {
    const harness = await RouterTestingHarness.create('/places/prakasam-barrage');
    const router = TestBed.inject(Router);
    const titleService = TestBed.inject(Title);

    for (const [slug, expectedTitle, expectedCity] of [
      ['prakasam-barrage', 'Prakasam Barrage', 'Vijayawada'],
      ['kanaka-durga-temple', 'Kanaka Durga Temple', 'Vijayawada'],
      ['rk-beach', 'RK Beach', 'Visakhapatnam'],
      ['kailasagiri', 'Kailasagiri Hilltop', 'Visakhapatnam'],
      ['amaravati-stupa', 'Amaravati Stupa', 'Guntur'],
      ['tirumala-hills', 'Tirumala Hills', 'Tirupati'],
    ] as const) {
      await router.navigateByUrl(`/places/${slug}`);
      harness.detectChanges();
      const el = harness.routeNativeElement as HTMLElement;

      expect(titleService.getTitle()).toBe(`${expectedTitle} — CitySphere`);
      expect(el.querySelector('h1')?.textContent?.trim()).toBe(expectedTitle);
      expect(el.textContent).toContain(expectedCity);
      expect(el.textContent).toContain('CitySphere verification pending');
      expect(el.textContent).toContain('Overview');
      expect(el.textContent).toContain('Facilities and services');
      expect(el.textContent).toContain('Location and getting here');
      expect(el.textContent).toContain('Ratings and reviews');
      expect(el.textContent).toContain('No verified reviews yet');
      expect(el.textContent).toContain('At a glance');
      expect(el.textContent).toContain('Schedule guidance');
      expect(el.textContent).toContain('Help keep CitySphere accurate');

      expect(el.querySelectorAll('.place-facility-tile').length).toBe(6);
      expect(el.querySelectorAll('.place-nearby-row').length).toBe(3);
    }

    // Kailasagiri lacks dedicated place photo -> uses clean non-fabricated hero placeholder
    await router.navigateByUrl('/places/kailasagiri');
    harness.detectChanges();
    const kailasagiriEl = harness.routeNativeElement as HTMLElement;
    expect(kailasagiriEl.querySelectorAll('.place-gallery__placeholder--hero').length).toBe(1);
  });

  it('supports Phase 4.4 service-category sample slugs without treating them as real verified places', async () => {
    const harness = await RouterTestingHarness.create('/places/vijayawada-hospitals-sample');
    const router = TestBed.inject(Router);
    const titleService = TestBed.inject(Title);
    const el = harness.routeNativeElement as HTMLElement;

    const record = getPlaceDetailsRecord('vijayawada-hospitals-sample');
    expect(record?.recordKind).toBe('sample-service-preview');
    expect(titleService.getTitle()).toBe('Sample Service Preview — CitySphere');

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Vijayawada Multi-Care Clinic Guide');
    expect(el.textContent).toContain('SAMPLE SERVICE PREVIEW');
    expect(el.textContent).toContain('Sample service preview · Not a verified business');
    expect(el.textContent).toContain('Sample directory entry — confirm real providers directly');

    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href]')).map(
      (a) => a.getAttribute('href') ?? '',
    );
    expect(hrefs).toContain('/services?city=vijayawada&category=hospitals');
    expect(hrefs).toContain('/map?city=vijayawada&service=vijayawada-hospitals-sample');

    await router.navigateByUrl('/places/tirupati-government-sample');
    harness.detectChanges();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe(
      'Tirupati Civic Desk & Facilitation Sample',
    );
  });

  it('supports interactive favourites toggle, gallery modal, locality switcher, section tabs, review/report toggles, and loading skeletons', async () => {
    const harness = await RouterTestingHarness.create('/places/prakasam-barrage');
    const el = harness.routeNativeElement as HTMLElement;

    // Save to favorites toggle
    const saveBtn = el.querySelector(
      '.place-identity__actions app-button button',
    ) as HTMLButtonElement;
    expect(saveBtn.textContent?.trim()).toBe('Save to favorites');
    saveBtn.click();
    harness.detectChanges();
    expect(saveBtn.textContent?.trim()).toBe('Saved to favorites');

    // View gallery dialog open + slide advance + close
    const galleryBtn = el.querySelector(
      '.place-gallery__cta-wrap app-button button',
    ) as HTMLButtonElement;
    galleryBtn.click();
    harness.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();

    const nextSlideBtn = Array.from(
      el.querySelectorAll<HTMLButtonElement>('.place-gallery-dialog__controls app-button button'),
    )[1];
    nextSlideBtn.click();
    harness.detectChanges();
    expect(el.querySelector('#gallery-dialog-title')?.textContent).toContain('Vijayawada context');

    (el.querySelector('.place-gallery-dialog__close') as HTMLButtonElement).click();
    harness.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();

    // Locality reference dropdown updates corridor label and map reference
    const localitySelect = el.querySelector('#place-locality-reference') as HTMLSelectElement;
    localitySelect.value = 'governorpet';
    localitySelect.dispatchEvent(new Event('change'));
    harness.detectChanges();
    expect(el.querySelector('#place-location .pl-note')?.textContent).toContain('Governorpet');
    expect(
      el.querySelector('#place-location [aria-label="Illustrative area map preview"]')?.textContent,
    ).toContain('Governorpet');

    // Section tabs match actual DOM targets and update aria-current
    const tabLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('.place-tabs .place-tab'));
    expect(tabLinks.length).toBe(4);
    for (const tab of tabLinks) {
      const targetId = (tab.getAttribute('href') ?? '').replace(/^#/, '');
      expect(el.querySelector(`#${targetId}`), `Missing section target #${targetId}`).toBeTruthy();
    }
    tabLinks[2].click();
    harness.detectChanges();
    expect(tabLinks[2].getAttribute('aria-current')).toBe('location');

    // Write a review & Report incorrect information toggles
    const reviewBtn = el.querySelector(
      '.place-reviews-header app-button button',
    ) as HTMLButtonElement;
    reviewBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.place-review-notice')).toBeTruthy();

    const reportBtn = el.querySelector('app-place-sidebar app-button button') as HTMLButtonElement;
    reportBtn.click();
    harness.detectChanges();
    expect(el.querySelector('.place-sidebar__feedback')).toBeTruthy();

    // Loading state renders accessible skeleton placeholders
    const loadingFixture = TestBed.createComponent(PlaceDetailsComponent);
    loadingFixture.componentRef.setInput('loading', true);
    loadingFixture.detectChanges();
    const loadingEl = loadingFixture.nativeElement as HTMLElement;
    expect(loadingEl.querySelectorAll('app-skeleton').length).toBe(5);
  });

  it('traps Tab/Shift+Tab focus inside gallery dialog, restores trigger focus on close/Escape, and cleans up body scroll lock', async () => {
    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'auto';
    const harness = await RouterTestingHarness.create('/places/prakasam-barrage');
    const el = harness.routeNativeElement as HTMLElement;
    const viewGalleryBtn = el.querySelector(
      '.place-gallery__cta-wrap app-button button',
    ) as HTMLButtonElement;

    // 1. Open dialog via View gallery trigger -> focus enters dialog & body scroll locks
    viewGalleryBtn.focus();
    viewGalleryBtn.click();
    harness.detectChanges();

    const dialog = el.querySelector('[role="dialog"]') as HTMLElement;
    const closeBtn = el.querySelector('.place-gallery-dialog__close') as HTMLButtonElement;
    const controlBtns = Array.from(
      dialog.querySelectorAll<HTMLButtonElement>(
        '.place-gallery-dialog__controls app-button button',
      ),
    );
    const nextBtn = controlBtns[controlBtns.length - 1];

    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('gallery-dialog-title');
    expect(document.activeElement).toBe(closeBtn);
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');

    // 2. Shift+Tab from first control wraps to last control (Next)
    const shiftTabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(shiftTabEvent);
    expect(shiftTabEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(nextBtn);

    // 3. Tab from last control wraps back to first control (Close gallery)
    const forwardTabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(forwardTabEvent);
    expect(forwardTabEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeBtn);

    // 4. Tab if focus attempts to originate on a background control snaps back inside dialog
    const backgroundBtn = el.querySelector(
      '.place-identity__actions app-button button',
    ) as HTMLButtonElement;
    backgroundBtn.focus();
    expect(dialog.contains(document.activeElement)).toBe(false);
    const strayTabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(strayTabEvent);
    expect(strayTabEvent.defaultPrevented).toBe(true);
    expect(dialog.contains(document.activeElement)).toBe(true);

    // 5. Escape closes dialog, restores body overflow, and returns focus to View gallery trigger
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    harness.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('auto');
    expect(document.body.style.overflow).toBe('auto');
    expect(document.body.style.position).toBe('');
    expect(document.activeElement).toBe(viewGalleryBtn);

    // 6. Repeat open -> close via button still restores focus & scroll lock
    viewGalleryBtn.click();
    harness.detectChanges();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');
    expect(document.activeElement).toBe(
      el.querySelector('.place-gallery-dialog__close') as HTMLButtonElement,
    );

    (el.querySelector('.place-gallery-dialog__close') as HTMLButtonElement).click();
    harness.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('auto');
    expect(document.body.style.overflow).toBe('auto');
    expect(document.body.style.position).toBe('');
    expect(document.activeElement).toBe(viewGalleryBtn);

    // 7. Destroying component while gallery is open still restores root + body overflow and position
    viewGalleryBtn.click();
    harness.detectChanges();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.position).toBe('fixed');
    harness.fixture.destroy();
    expect(document.documentElement.style.overflow).toBe('auto');
    expect(document.body.style.overflow).toBe('auto');
    expect(document.body.style.position).toBe('');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  });

  it('rejects unknown place slugs with 404 NotFoundComponent on router and renders SSR HTML + HTTP 404 cleanly', async () => {
    const router = TestBed.inject(Router);
    const harness = await RouterTestingHarness.create('/places/unknown-place');
    const el = harness.routeNativeElement as HTMLElement;

    expect(router.url).toBe('/places/unknown-place');
    expect(el.textContent).toContain('404 · Page not found');

    // Unknown dummy slug should also cleanly 404
    await router.navigateByUrl('/places/nonexistent-hospital');
    harness.detectChanges();
    expect(el.textContent).toContain('404 · Page not found');

    if (getPlatform()) {
      destroyPlatform();
    }

    const ssrValidHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          PlaceSsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-place-details-ssr-outlet></app-place-details-ssr-outlet></body></html>',
        url: '/places/prakasam-barrage',
      },
    );
    expect(ssrValidHtml).toContain('Prakasam Barrage');
    expect(ssrValidHtml).toContain('Facilities and services');
    expect(ssrValidHtml).toContain('Location and getting here');

    if (getPlatform()) {
      destroyPlatform();
    }

    const responseInit: ResponseInit = {};
    const ssr404Html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          PlaceSsrOutletRootComponent,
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
          '<!doctype html><html><head></head><body><app-place-details-ssr-outlet></app-place-details-ssr-outlet></body></html>',
        url: '/places/unknown-place',
      },
    );
    expect(ssr404Html).toContain('404 · Page not found');
    expect(responseInit.status).toBe(404);
  });
});

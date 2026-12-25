import { Location } from '@angular/common';
import { Component, destroyPlatform, getPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AiAssistantSessionService } from './ai-assistant-session.service';

@Component({
  selector: 'app-ai-assistant-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class AiAssistantSsrOutletRootComponent {}

describe('AiAssistantComponent (/assistant)', () => {
  let router: Router;
  let location: Location;
  let harness: RouterTestingHarness;
  let sessionService: AiAssistantSessionService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    sessionService = TestBed.inject(AiAssistantSessionService);
    sessionService.resetToSeeded();
    harness = await RouterTestingHarness.create('/assistant');
    router.initialNavigation();
  });

  it('renders Figma AI City Assistant workspace, seeded threads, sample recommendation links, and context rail', () => {
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('AI City Assistant');
    expect(el.textContent).toContain('Hello. Let’s make the city feel familiar.');
    expect(el.textContent).toContain('Find affordable PGs near colleges in Vijayawada.');
    expect(el.textContent).toContain('Compare living costs in Vijayawada and Visakhapatnam.');
    expect(el.textContent).toContain('Hospitals near Benz Circle');
    expect(el.textContent).toContain('Around Benz Circle');
    expect(el.textContent).toContain('₹1,000');
    expect(el.textContent).toContain('Up to ₹800');
    expect(el.textContent).toContain('Make this more personal');
    expect(el.textContent).toContain(
      'AI suggestions can be inaccurate. Confirm details, prices and availability with the provider.',
    );
    expect(el.querySelectorAll('.asst-sidebar__item').length).toBe(5);
    expect(el.querySelectorAll('.asst-welcome__prompt').length).toBe(4);

    const cardHrefs = Array.from(el.querySelectorAll('.asst-rec-card__link--primary')).map((a) =>
      a.getAttribute('href'),
    );
    expect(cardHrefs).toEqual([
      '/places/vijayawada-hospitals-sample',
      '/places/vijayawada-transport-sample',
    ]);
  });

  it('switches city context, syncs URL, and restores <select>.value cleanly on Back/Forward', async () => {
    const el = harness.routeNativeElement as HTMLElement;
    const citySelect = el.querySelector('#asst-city-select') as HTMLSelectElement;
    expect(citySelect.value).toBe('vijayawada');

    citySelect.value = 'visakhapatnam';
    citySelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe('/assistant?city=visakhapatnam');
    expect(el.textContent).toContain('Around MVP Colony');
    expect(el.textContent).toContain('₹17,500');
    expect(el.textContent).toContain('Visakhapatnam · MVP Colony');

    location.back();
    await vi.waitFor(() => {
      expect(location.path()).toBe('/assistant');
      expect(router.url).toBe('/assistant');
    });
    harness.detectChanges();
    expect((el.querySelector('#asst-city-select') as HTMLSelectElement).value).toBe('vijayawada');
    expect(el.textContent).toContain('Around Benz Circle');

    location.forward();
    await vi.waitFor(() => {
      expect(location.path()).toBe('/assistant?city=visakhapatnam');
      expect(router.url).toBe('/assistant?city=visakhapatnam');
    });
    harness.detectChanges();
    expect((el.querySelector('#asst-city-select') as HTMLSelectElement).value).toBe(
      'visakhapatnam',
    );
  });

  it('supports + New chat, suggested prompts, composer submission, refinements, privacy toggles, and URL canonicalization', async () => {
    const el = harness.routeNativeElement as HTMLElement;

    // Click "+ New chat" twice -> distinct sequential aria-labels and clean empty chat prompt
    const newChatBtn = el.querySelector(
      'button[aria-label="Start a new city assistant chat"]',
    ) as HTMLButtonElement;
    newChatBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelector('.asst-thread__empty')).not.toBeNull();
    expect(el.querySelectorAll('.asst-sidebar__item').length).toBe(6);

    // Click "Refine my search" -> shows quick chips
    const refineBtn = el.querySelector('.asst-rail__refine-btn') as HTMLButtonElement;
    refineBtn.click();
    harness.detectChanges();
    const chipBtn = el.querySelector('.asst-composer__ref-chip') as HTMLButtonElement;
    chipBtn.click();
    harness.detectChanges();

    const textarea = el.querySelector('#asst-composer-input') as HTMLTextAreaElement;
    expect(textarea.value).toContain('₹1,000');

    // Type a custom prompt about Tirupati and submit
    textarea.value = 'Plan student PGs in Tirupati within ₹1,200';
    textarea.dispatchEvent(new Event('input'));
    harness.detectChanges();

    const form = el.querySelector('.asst-composer') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(textarea.value).toBe('');
    expect(el.textContent).toContain('Plan student PGs in Tirupati within ₹1,200');
    expect(el.textContent).toContain('Around Tiruchanur Road');
    expect(el.textContent).toContain('₹1,200');
    expect(router.url).toBe('/assistant?city=tirupati');

    // Privacy settings panel toggles nearby & budget cards
    const privacyBtn = el.querySelector('.asst-sidebar__privacy-btn') as HTMLButtonElement;
    privacyBtn.click();
    harness.detectChanges();
    const checkboxes = el.querySelectorAll(
      '.asst-sidebar__toggle input[type="checkbox"]',
    ) as NodeListOf<HTMLInputElement>;
    checkboxes[0].click();
    checkboxes[1].click();
    harness.detectChanges();
    expect(el.querySelector('#asst-nearby-heading')).toBeNull();
    expect(el.querySelector('#asst-budget-heading')).toBeNull();

    // Canonicalize invalid URL parameters safely
    await router.navigateByUrl('/assistant?city=invalid&chat=nonexistent&q=%20PGs%20');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe('/assistant?q=PGs');
    expect((el.querySelector('#asst-composer-input') as HTMLTextAreaElement).value).toBe('PGs');

    // Mobile drawer opens, moves focus to close button, and returns focus on Escape
    const drawerToggle = el.querySelector('#asst-drawer-toggle') as HTMLButtonElement;
    const restoreFocusSpy = vi.spyOn(drawerToggle, 'focus');
    drawerToggle.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    const closeBtn = el.querySelector('#asst-sidebar-close-btn') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();
    expect(document.activeElement).toBe(closeBtn);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelector('#asst-sidebar-close-btn')).toBeNull();
    expect(restoreFocusSpy).toHaveBeenCalled();
  });

  it('renders pre-selected city option and local context cleanly on SSR', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const ssrHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          AiAssistantSsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-ai-assistant-ssr-outlet></app-ai-assistant-ssr-outlet></body></html>',
        url: '/assistant?city=guntur',
      },
    );

    expect(ssrHtml).toContain('AI City Assistant');
    expect(ssrHtml).toContain('Around Brodipet');
    expect(ssrHtml).toContain('₹14,500');
    expect(ssrHtml).toMatch(/<option[^>]+value="guntur"[^>]+selected/i);
  });
});

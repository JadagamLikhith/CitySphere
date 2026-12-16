import { Component, getPlatform, destroyPlatform } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { CostEstimatorSessionService } from './cost-estimator-session.service';

@Component({
  selector: 'app-cost-estimator-ssr-outlet',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class CostEstimatorSsrOutletRootComponent {}

describe('CostEstimatorComponent (/cost-estimator)', () => {
  let router: Router;
  let harness: RouterTestingHarness;
  let sessionService: CostEstimatorSessionService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
    sessionService = TestBed.inject(CostEstimatorSessionService);
    sessionService.clearAll();
    harness = await RouterTestingHarness.create('/cost-estimator');
  });

  it('renders Figma Cost Estimator sections, default ₹16,500 Vijayawada estimate, donut chart, guidance cards, and disclaimers', () => {
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Your next chapter, within budget.');
    expect(el.textContent).toContain('Illustrative estimates · Sample data');
    expect(el.textContent).toContain('Make the numbers yours');
    expect(el.textContent).toContain('Your monthly estimate');
    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹16,500');
    expect(el.querySelector('.ce-summary__yearly-value')?.textContent?.trim()).toBe('₹1,98,000');
    expect(el.textContent).toContain('Within your budget');
    expect(el.textContent).toContain('₹3,500 left');
    expect(el.textContent).toContain('82.5% of your ₹20,000 monthly budget');
    expect(el.textContent).toContain(
      'Estimates are editable planning assumptions, not live market prices.',
    );
    expect(el.textContent).toContain(
      'Excludes deposits, one-time moving costs and unexpected expenses.',
    );

    expect(el.querySelectorAll('.ce-row').length).toBe(5);
    expect(el.querySelectorAll('.ce-summary__donut circle').length).toBe(6);
    expect(el.querySelectorAll('.ce-summary__legend-row').length).toBe(5);
    expect(el.querySelectorAll('.ce-guidance app-card').length).toBe(3);

    const compareLink = el.querySelector('.ce-editor__compare-link') as HTMLAnchorElement;
    expect(compareLink.getAttribute('href')).toBe('/compare?cities=vijayawada');
  });

  it('updates totals, accommodation presets, sliders, steppers, and budget target reactively', async () => {
    const el = harness.routeNativeElement as HTMLElement;

    // Switch city to Visakhapatnam -> ₹17,500 baseline
    const citySelect = el.querySelector('#ce-city-select') as HTMLSelectElement;
    citySelect.value = 'visakhapatnam';
    citySelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹17,500');
    expect(router.url).toBe('/cost-estimator?city=visakhapatnam');

    // Change accommodation type to Private 1BHK flat
    const staySelect = el.querySelector('#ce-accommodation-type') as HTMLSelectElement;
    staySelect.value = 'private-1bhk';
    staySelect.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    const updatedMonthlyText = el.querySelector('.ce-summary__amount')?.textContent?.trim();
    expect(updatedMonthlyText).not.toBe('₹17,500');

    // Increase Transport by one ₹250 step
    const transportInput = el.querySelector('#ce-amount-transport') as HTMLInputElement;
    const beforeTransport = Number(transportInput.value.replace(/,/g, ''));
    const transportIncBtn = el.querySelector(
      'button[aria-label^="Increase Transport"]',
    ) as HTMLButtonElement;
    transportIncBtn.click();
    harness.detectChanges();
    expect(Number(transportInput.value.replace(/,/g, ''))).toBe(beforeTransport + 250);

    // Adjust Food & groceries range slider directly
    const foodSlider = el.querySelector('#ce-slider-food-groceries') as HTMLInputElement;
    foodSlider.value = '5000';
    foodSlider.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const foodInput = el.querySelector('#ce-amount-food-groceries') as HTMLInputElement;
    expect(foodInput.value).toBe('5,000');

    // M1: Arbitrary whole-rupee typed value stays synced on slider without snapping, and supports arrow keys
    const accInput = el.querySelector('#ce-amount-accommodation') as HTMLInputElement;
    const accSlider = el.querySelector('#ce-slider-accommodation') as HTMLInputElement;
    accInput.value = '8123';
    accInput.dispatchEvent(new Event('input'));
    accInput.dispatchEvent(new Event('blur'));
    harness.detectChanges();

    expect(accInput.value).toBe('8,123');
    expect(accSlider.value).toBe('8123');
    expect(accSlider.getAttribute('aria-valuetext')).toBe('₹8,123 per month');

    accSlider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    harness.detectChanges();
    expect(accSlider.value).toBe('8623');
    expect(accInput.value).toBe('8,623');

    accSlider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    harness.detectChanges();
    expect(accSlider.value).toBe('8123');

    // Lower monthly target budget to trigger Over your budget state
    const budgetInput = el.querySelector('#ce-monthly-budget') as HTMLInputElement;
    budgetInput.value = '15000';
    budgetInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.textContent).toContain('Over your budget');
  });

  it('validates invalid rupee inputs cleanly, handles zero totals without NaN, and resets to defaults', () => {
    const el = harness.routeNativeElement as HTMLElement;
    const budgetInput = el.querySelector('#ce-monthly-budget') as HTMLInputElement;

    budgetInput.value = '-500';
    budgetInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(budgetInput.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('#ce-monthly-budget-error')?.textContent).toContain(
      'Use non-negative whole numbers only.',
    );

    budgetInput.value = 'abc';
    budgetInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('#ce-monthly-budget-error')).toBeTruthy();

    // Zero all 5 category inputs cleanly
    for (const id of [
      'accommodation',
      'food-groceries',
      'transport',
      'education',
      'lifestyle-leisure',
    ]) {
      const input = el.querySelector(`#ce-amount-${id}`) as HTMLInputElement;
      input.value = '0';
      input.dispatchEvent(new Event('input'));
    }
    harness.detectChanges();

    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹0');
    expect(el.querySelector('.ce-summary__yearly-value')?.textContent?.trim()).toBe('₹0');
    expect(el.querySelector('.ce-summary__donut-count')?.textContent?.trim()).toBe('0 categories');
    expect(el.textContent).not.toContain('NaN');

    // Click Reset to restore Vijayawada defaults
    const resetBtn = el.querySelector('.ce-editor__reset') as HTMLButtonElement;
    resetBtn.click();
    harness.detectChanges();

    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹16,500');
    expect(el.querySelector('#ce-monthly-budget-error')).toBeNull();
  });

  it('supports prototype session immutable snapshot restore, L1/L2/L5 URL & status updates, and Back/Forward hydration', async () => {
    const el = harness.routeNativeElement as HTMLElement;

    // Customize all 5 exact category amounts + target budget for Vijayawada
    const editedValues: Record<string, string> = {
      accommodation: '8123',
      'food-groceries': '4100',
      transport: '1800',
      education: '2250',
      'lifestyle-leisure': '1600',
    };
    for (const [id, raw] of Object.entries(editedValues)) {
      const catInput = el.querySelector(`#ce-amount-${id}`) as HTMLInputElement;
      catInput.value = raw;
      catInput.dispatchEvent(new Event('input'));
      catInput.dispatchEvent(new Event('blur'));
    }
    const budgetInput = el.querySelector('#ce-monthly-budget') as HTMLInputElement;
    budgetInput.value = '27500';
    budgetInput.dispatchEvent(new Event('input'));
    budgetInput.dispatchEvent(new Event('blur'));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹17,873');
    expect(router.url).toContain('acc=8123');
    expect(router.url).toContain('budget=27500');

    // Save snapshot A (Vijayawada · Student)
    const saveBtn = el.querySelector('.ce-editor__actions app-button button') as HTMLButtonElement;
    saveBtn.click();
    harness.detectChanges();

    expect(el.querySelector('.ce-editor__status')?.textContent).toContain('preview session only');
    expect(el.querySelectorAll('.ce-editor__saved-item').length).toBe(1);

    // L1: Subsequent budget input edit clears stale save status immediately
    budgetInput.value = '28000';
    budgetInput.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(el.querySelector('.ce-editor__status')).toBeNull();

    // Mutate current editor to Guntur Family so we prove snapshot A stays immutable
    await router.navigateByUrl(
      '/cost-estimator?city=guntur&profile=family&lifestyle=comfortable&budget=52000',
    );
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect((el.querySelector('#ce-city-select') as HTMLSelectElement).value).toBe('guntur');
    expect((el.querySelector('#ce-profile-select') as HTMLSelectElement).value).toBe('family');
    saveBtn.click();
    harness.detectChanges();

    // L5: Accessible names distinguish saved plans cleanly using stable sequence numbers
    const loadVijayawadaBtn = el.querySelector(
      'button[aria-label="Load plan 1 for Vijayawada · Student (₹17,873 per month)"]',
    ) as HTMLButtonElement;
    const loadGunturBtn = el.querySelector(
      'button[aria-label="Load plan 2 for Guntur · Family (₹42,000 per month)"]',
    ) as HTMLButtonElement;
    expect(loadVijayawadaBtn).toBeTruthy();
    expect(loadGunturBtn).toBeTruthy();

    // H1: Load Vijayawada snapshot and assert all 5 manually edited category amounts & totals restore
    loadVijayawadaBtn.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect((el.querySelector('#ce-city-select') as HTMLSelectElement).value).toBe('vijayawada');
    expect((el.querySelector('#ce-monthly-budget') as HTMLInputElement).value).toBe('27,500');
    expect((el.querySelector('#ce-amount-accommodation') as HTMLInputElement).value).toBe('8,123');
    expect((el.querySelector('#ce-slider-accommodation') as HTMLInputElement).value).toBe('8123');
    expect((el.querySelector('#ce-amount-food-groceries') as HTMLInputElement).value).toBe('4,100');
    expect((el.querySelector('#ce-amount-transport') as HTMLInputElement).value).toBe('1,800');
    expect((el.querySelector('#ce-amount-education') as HTMLInputElement).value).toBe('2,250');
    expect((el.querySelector('#ce-amount-lifestyle-leisure') as HTMLInputElement).value).toBe(
      '1,600',
    );
    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹17,873');
    expect(el.querySelector('.ce-summary__yearly-value')?.textContent?.trim()).toBe('₹2,14,476');

    // Deep-link hydration with custom category overrides and invalid param canonicalization
    await router.navigateByUrl(
      '/cost-estimator?city=visakhapatnam&acc=9123&edu=0&food=-50&budget=-99',
    );
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect((el.querySelector('#ce-city-select') as HTMLSelectElement).value).toBe('visakhapatnam');
    expect((el.querySelector('#ce-amount-accommodation') as HTMLInputElement).value).toBe('9,123');
    expect((el.querySelector('#ce-amount-education') as HTMLInputElement).value).toBe('0');
    expect(router.url).toBe('/cost-estimator?city=visakhapatnam&acc=9123&edu=0');

    // Remove saved plans
    const removeButtons = el.querySelectorAll('.ce-editor__saved-action--remove');
    expect(removeButtons.length).toBe(2);
    (removeButtons[0] as HTMLButtonElement).click();
    harness.detectChanges();
    expect(el.querySelectorAll('.ce-editor__saved-item').length).toBe(1);
  });

  it('gives duplicate city/profile saved plans distinct, stable Load names and loads each accurately', async () => {
    const el = harness.routeNativeElement as HTMLElement;
    const saveBtn = el.querySelector('.ce-editor__actions app-button button') as HTMLButtonElement;
    const accInput = el.querySelector('#ce-amount-accommodation') as HTMLInputElement;

    // Save Plan 1: Vijayawada · Student with ₹8,123 accommodation (₹16,623/mo)
    accInput.value = '8123';
    accInput.dispatchEvent(new Event('input'));
    accInput.dispatchEvent(new Event('blur'));
    harness.detectChanges();
    saveBtn.click();
    harness.detectChanges();

    // Save Plan 2: Second Vijayawada · Student with ₹10,400 accommodation (₹18,900/mo)
    accInput.value = '10400';
    accInput.dispatchEvent(new Event('input'));
    accInput.dispatchEvent(new Event('blur'));
    harness.detectChanges();
    saveBtn.click();
    harness.detectChanges();

    // Save Plan 3: Third Vijayawada · Student with identical default ₹8,000 accommodation (₹16,500/mo)
    accInput.value = '8000';
    accInput.dispatchEvent(new Event('input'));
    accInput.dispatchEvent(new Event('blur'));
    harness.detectChanges();
    saveBtn.click();
    harness.detectChanges();

    const loadButtons = Array.from(
      el.querySelectorAll('.ce-editor__saved-action:not(.ce-editor__saved-action--remove)'),
    ) as HTMLButtonElement[];
    const loadLabels = loadButtons.map((btn) => btn.getAttribute('aria-label'));

    expect(loadLabels).toEqual([
      'Load plan 3 for Vijayawada · Student (₹16,500 per month)',
      'Load plan 2 for Vijayawada · Student (₹18,900 per month)',
      'Load plan 1 for Vijayawada · Student (₹16,623 per month)',
    ]);
    expect(new Set(loadLabels).size).toBe(3);

    // Loading Plan 1 restores ₹8,123 / ₹16,623; existing labels stay unchanged and unique
    loadButtons[2].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(accInput.value).toBe('8,123');
    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹16,623');

    // Loading Plan 2 restores ₹10,400 / ₹18,900
    loadButtons[1].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(accInput.value).toBe('10,400');
    expect(el.querySelector('.ce-summary__amount')?.textContent?.trim()).toBe('₹18,900');
  });

  it('renders Cost Estimator cleanly on SSR with preselected city option attribute', async () => {
    if (getPlatform()) {
      destroyPlatform();
    }

    const ssrHtml = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          CostEstimatorSsrOutletRootComponent,
          { providers: [provideServerRendering(), provideRouter(routes)] },
          context,
        ),
      {
        document:
          '<!doctype html><html><head></head><body><app-cost-estimator-ssr-outlet></app-cost-estimator-ssr-outlet></body></html>',
        url: '/cost-estimator?city=tirupati&profile=family',
      },
    );

    expect(ssrHtml).toContain('Your next chapter, within budget.');
    expect(ssrHtml).toContain('Where your money goes');
    expect(ssrHtml).toContain('Illustrative estimates · Sample data');
    expect(ssrHtml).toMatch(/<option[^>]+value="tirupati"[^>]+selected/i);
    expect(ssrHtml).toMatch(/<option[^>]+value="family"[^>]+selected/i);
  });
});

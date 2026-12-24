import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import { PILOT_CITIES, isKnownPilotCitySlug } from '../../shared/data/cities.data';
import { ButtonComponent } from '../../shared/ui';
import {
  COMPARISON_SERVICES_FOOTNOTE,
  ComparisonPriorityKey,
  DEFAULT_COMPARISON_CITIES,
  MAX_COMPARED_CITIES,
  MIN_COMPARED_CITIES,
  buildCompareQueryParams,
  buildComparisonSlots,
  buildCostComparisonModel,
  buildLifestyleComparisonRows,
  buildServiceComparisonRows,
  resolveComparedCitySlugs,
} from './city-comparison.data';
import {
  CityComparisonSessionService,
  SessionSavedComparison,
} from './city-comparison-session.service';
import { CitySelectorCardsComponent } from './components/city-selector-cards.component';
import { ComparisonMatrixComponent } from './components/comparison-matrix.component';
import { CostComparisonSectionComponent } from './components/cost-comparison-section.component';
import { PrioritiesBannerComponent } from './components/priorities-banner.component';

function hasSyncEpoch(info: unknown): info is { readonly csSyncEpoch: number } {
  return (
    typeof info === 'object' &&
    info !== null &&
    'csSyncEpoch' in info &&
    typeof info.csSyncEpoch === 'number'
  );
}

@Component({
  selector: 'app-city-comparison',
  imports: [
    ButtonComponent,
    CitySelectorCardsComponent,
    CostComparisonSectionComponent,
    ComparisonMatrixComponent,
    PrioritiesBannerComponent,
  ],
  templateUrl: './city-comparison.component.html',
  styleUrl: './city-comparison.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityComparisonComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sessionService = inject(CityComparisonSessionService);

  private syncEpoch = 0;
  private isDestroyed = false;

  protected readonly servicesFootnote = COMPARISON_SERVICES_FOOTNOTE;
  protected readonly selectedCitySlugs = signal<readonly string[]>(DEFAULT_COMPARISON_CITIES);
  protected readonly selectedPriority = signal<ComparisonPriorityKey>('monthly-budget');
  protected readonly actionStatusMessage = signal<string>('');
  protected readonly savedComparisons = this.sessionService.savedComparisons;

  protected readonly slots = computed(() => buildComparisonSlots(this.selectedCitySlugs()));
  protected readonly costModel = computed(() => buildCostComparisonModel(this.slots()));
  protected readonly serviceRows = computed(() => buildServiceComparisonRows(this.slots()));
  protected readonly lifestyleRows = computed(() => buildLifestyleComparisonRows(this.slots()));

  protected readonly canReset = computed(() => {
    const current = this.selectedCitySlugs();
    return (
      current.length !== DEFAULT_COMPARISON_CITIES.length ||
      current.some((slug, idx) => slug !== DEFAULT_COMPARISON_CITIES[idx])
    );
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const nav = this.router.currentNavigation();
      const syncInfo = nav?.extras?.info;

      if (
        nav?.trigger !== 'popstate' &&
        hasSyncEpoch(syncInfo) &&
        syncInfo.csSyncEpoch <= this.syncEpoch
      ) {
        return;
      }

      this.syncEpoch++;
      const rawCities = params.get('cities');
      const resolved = resolveComparedCitySlugs(rawCities);
      this.selectedCitySlugs.set(resolved);

      if (this.platform.isBrowser) {
        const canonical = buildCompareQueryParams(resolved);
        if (rawCities !== canonical.cities) {
          const expectedEpoch = this.syncEpoch;
          queueMicrotask(() => {
            if (this.isDestroyed || this.syncEpoch !== expectedEpoch) {
              return;
            }
            void this.router.navigate([], {
              relativeTo: this.route,
              queryParams: canonical,
              replaceUrl: true,
              info: { csSyncEpoch: expectedEpoch },
            });
          });
        }
      }
    });
  }

  protected onSlotCityChange(event: { readonly index: number; readonly slug: string }): void {
    const current = [...this.selectedCitySlugs()];
    if (
      event.index < 0 ||
      event.index >= current.length ||
      !isKnownPilotCitySlug(event.slug) ||
      current[event.index] === event.slug ||
      current.includes(event.slug)
    ) {
      return;
    }

    current[event.index] = event.slug;
    this.selectedCitySlugs.set(current);
    this.actionStatusMessage.set('');
    this.syncUrl(false);
  }

  protected onAddCity(): void {
    const current = this.selectedCitySlugs();
    if (current.length >= MAX_COMPARED_CITIES) {
      return;
    }

    const nextCity = PILOT_CITIES.find((city) => !current.includes(city.slug));
    if (!nextCity) {
      return;
    }

    this.selectedCitySlugs.set([...current, nextCity.slug]);
    this.actionStatusMessage.set('');
    this.syncUrl(false);
  }

  protected onRemoveSlot(index: number): void {
    const current = this.selectedCitySlugs();
    if (current.length <= MIN_COMPARED_CITIES || index < 0 || index >= current.length) {
      return;
    }

    this.selectedCitySlugs.set(current.filter((_, idx) => idx !== index));
    this.actionStatusMessage.set('');
    this.syncUrl(false);
  }

  protected onResetComparison(): void {
    this.selectedCitySlugs.set([...DEFAULT_COMPARISON_CITIES]);
    this.actionStatusMessage.set('Reset comparison to Vijayawada and Visakhapatnam.');
    this.syncUrl(false);
  }

  protected onSaveComparison(): void {
    const saved = this.sessionService.saveComparison({
      citySlugs: this.selectedCitySlugs(),
      priorityFocus: this.selectedPriority(),
    });
    this.actionStatusMessage.set(
      `Saved ${saved.savedLabel} (${saved.citySlugs.length} cities) to this preview session only. Persistent saving awaits backend integration.`,
    );
  }

  protected onApplySavedComparison(saved: SessionSavedComparison): void {
    const restored = resolveComparedCitySlugs(saved.citySlugs);
    this.selectedCitySlugs.set(restored);
    this.selectedPriority.set(saved.priorityFocus);
    this.actionStatusMessage.set(`Loaded saved preview comparison: ${saved.savedLabel}.`);
    this.syncUrl(false);
  }

  protected onRemoveSavedComparison(id: string): void {
    this.sessionService.removeComparison(id);
    this.actionStatusMessage.set('Removed comparison from preview session.');
  }

  protected onPriorityChange(priority: ComparisonPriorityKey): void {
    this.selectedPriority.set(priority);
  }

  private syncUrl(replaceUrl: boolean): void {
    this.syncEpoch++;
    const expectedEpoch = this.syncEpoch;
    const queryParams = buildCompareQueryParams(this.selectedCitySlugs());

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl,
      info: { csSyncEpoch: expectedEpoch },
    });
  }
}

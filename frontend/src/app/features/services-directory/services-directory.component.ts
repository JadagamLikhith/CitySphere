import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import { ButtonComponent, EmptyStateComponent } from '../../shared/ui';
import { ServiceListingCardComponent } from './components/service-listing-card.component';
import { ServicesControlsComponent } from './components/services-controls.component';
import { ServicesSidebarComponent } from './components/services-sidebar.component';
import {
  SAMPLE_SERVICE_LISTINGS,
  SERVICES_LISTINGS_DISCLAIMER,
  SERVICES_TRANSPARENCY_NOTE,
  SERVICE_SORT_OPTIONS,
  ServiceDistanceFilter,
  ServiceFeatureKey,
  ServicesCategoryFilter,
  ServicesCityFilter,
  ServicesSortOption,
  buildServicesQueryParams,
  filterAndSortServices,
  isValidServiceDistanceFilter,
  isValidServicesCategoryFilter,
  isValidServicesCityFilter,
  isValidServicesSortOption,
  normalizeServicesSearchQuery,
  parseFeaturesParam,
  resolveServicesCityName,
  resolveValidLocalityForCity,
} from './services-directory.data';

const SEARCH_URL_DEBOUNCE_MS = 250;

function hasSyncEpoch(info: unknown): info is { readonly csSyncEpoch: number } {
  return (
    typeof info === 'object' &&
    info !== null &&
    'csSyncEpoch' in info &&
    typeof info.csSyncEpoch === 'number'
  );
}

@Component({
  selector: 'app-services-directory',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    ServicesControlsComponent,
    ServicesSidebarComponent,
    ServiceListingCardComponent,
  ],
  templateUrl: './services-directory.component.html',
  styleUrl: './services-directory.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesDirectoryComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly resultsHeading = viewChild<ElementRef<HTMLHeadingElement>>('resultsHeading');

  private inputEpoch = 0;
  private isDestroyed = false;
  private searchSyncTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly transparencyNote = SERVICES_TRANSPARENCY_NOTE;
  protected readonly listingsDisclaimer = SERVICES_LISTINGS_DISCLAIMER;
  protected readonly sortOptions = SERVICE_SORT_OPTIONS;

  protected readonly searchQuery = signal('');
  protected readonly selectedCity = signal<ServicesCityFilter>('all');
  protected readonly selectedCategory = signal<ServicesCategoryFilter>('all');
  protected readonly selectedLocality = signal<string>('all');
  protected readonly selectedFeatures = signal<readonly ServiceFeatureKey[]>([]);
  protected readonly selectedDistance = signal<ServiceDistanceFilter>('any');
  protected readonly selectedSort = signal<ServicesSortOption>('recommended');

  protected readonly filteredServices = computed(() =>
    filterAndSortServices(SAMPLE_SERVICE_LISTINGS, {
      query: this.searchQuery(),
      city: this.selectedCity(),
      category: this.selectedCategory(),
      locality: this.selectedLocality(),
      features: this.selectedFeatures(),
      distance: this.selectedDistance(),
      sort: this.selectedSort(),
    }),
  );

  protected readonly resultsTitle = computed(() => {
    const city = this.selectedCity();
    const cityName = resolveServicesCityName(city);
    return city === 'all' ? `Services across ${cityName}` : `Services in ${cityName}`;
  });

  protected readonly resultsSubtitle = computed(() => {
    const count = this.filteredServices().length;
    const noun = count === 1 ? 'sample listing' : 'sample listings';
    return `${count} ${noun} · Illustrative preview records`;
  });

  protected readonly hasActiveFilters = computed(
    () =>
      normalizeServicesSearchQuery(this.searchQuery()).length > 0 ||
      this.selectedCity() !== 'all' ||
      this.selectedCategory() !== 'all' ||
      this.selectedLocality() !== 'all' ||
      this.selectedFeatures().length > 0 ||
      this.selectedDistance() !== 'any' ||
      this.selectedSort() !== 'recommended',
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.clearSearchTimer();
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const nav = this.router.currentNavigation();
      const syncInfo = nav?.extras?.info;

      if (hasSyncEpoch(syncInfo)) {
        if (syncInfo.csSyncEpoch < this.inputEpoch || this.searchSyncTimer !== null) {
          return;
        }
        const syncedQ = normalizeServicesSearchQuery(params.get('q') ?? '');
        if (normalizeServicesSearchQuery(this.searchQuery()) !== syncedQ) {
          this.searchQuery.set(syncedQ);
        }
        return;
      }

      this.clearSearchTimer();
      this.inputEpoch++;

      const rawQ = params.get('q');
      const rawCity = params.get('city');
      const rawCategory = params.get('category');
      const rawLocality = params.get('locality');
      const rawFeatures = params.get('features');
      const rawDistance = params.get('distance');
      const rawSort = params.get('sort');

      const nextQuery = normalizeServicesSearchQuery(rawQ ?? '');
      const nextCity: ServicesCityFilter = isValidServicesCityFilter(rawCity) ? rawCity : 'all';
      const nextCategory: ServicesCategoryFilter = isValidServicesCategoryFilter(rawCategory)
        ? rawCategory
        : 'all';
      const nextLocality = resolveValidLocalityForCity(rawLocality, nextCity);
      const nextFeatures = parseFeaturesParam(rawFeatures);
      const nextDistance: ServiceDistanceFilter = isValidServiceDistanceFilter(rawDistance)
        ? rawDistance
        : 'any';
      const nextSort: ServicesSortOption = isValidServicesSortOption(rawSort)
        ? rawSort
        : 'recommended';

      this.searchQuery.set(nextQuery);
      this.selectedCity.set(nextCity);
      this.selectedCategory.set(nextCategory);
      this.selectedLocality.set(nextLocality);
      this.selectedFeatures.set(nextFeatures);
      this.selectedDistance.set(nextDistance);
      this.selectedSort.set(nextSort);

      if (this.platform.isBrowser) {
        const canonical = buildServicesQueryParams({
          query: nextQuery,
          city: nextCity,
          category: nextCategory,
          locality: nextLocality,
          features: nextFeatures,
          distance: nextDistance,
          sort: nextSort,
        });

        const isUncanonical =
          rawQ !== canonical.q ||
          rawCity !== canonical.city ||
          rawCategory !== canonical.category ||
          rawLocality !== canonical.locality ||
          rawFeatures !== canonical.features ||
          rawDistance !== canonical.distance ||
          rawSort !== canonical.sort;

        if (isUncanonical) {
          const canonicalEpoch = this.inputEpoch;
          queueMicrotask(() => {
            if (this.isDestroyed || this.inputEpoch !== canonicalEpoch) {
              return;
            }
            void this.router.navigate([], {
              relativeTo: this.route,
              queryParams: canonical,
              replaceUrl: true,
              info: { csSyncEpoch: canonicalEpoch },
            });
          });
        }
      }
    });
  }

  protected onSearchChange(value: string): void {
    this.inputEpoch++;
    this.searchQuery.set(value);
    this.clearSearchTimer();

    const scheduledEpoch = this.inputEpoch;
    this.searchSyncTimer = setTimeout(() => {
      this.searchSyncTimer = null;
      this.syncUrlQueryParams({ replaceUrl: true, epoch: scheduledEpoch });
    }, SEARCH_URL_DEBOUNCE_MS);
  }

  protected onSearchSubmit(): void {
    this.clearSearchTimer();
    const normalized = normalizeServicesSearchQuery(this.searchQuery());
    if (this.searchQuery() !== normalized) {
      this.searchQuery.set(normalized);
    }
    this.inputEpoch++;
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
    this.resultsHeading()?.nativeElement.focus();
  }

  protected onCityChange(city: ServicesCityFilter): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedCity.set(city);
    this.selectedLocality.set(resolveValidLocalityForCity(this.selectedLocality(), city));
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onCategoryChange(category: ServicesCategoryFilter): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedCategory.set(category);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onLocalityChange(locality: string): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedLocality.set(resolveValidLocalityForCity(locality, this.selectedCity()));
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onFeatureToggle(change: {
    readonly key: ServiceFeatureKey;
    readonly checked: boolean;
  }): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    const next = new Set(this.selectedFeatures());
    if (change.checked) {
      next.add(change.key);
    } else {
      next.delete(change.key);
    }
    this.selectedFeatures.set(Array.from(next));
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onDistanceChange(distance: ServiceDistanceFilter): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedDistance.set(distance);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onSortChange(event: Event): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    const rawValue = (event.target as HTMLSelectElement).value;
    const nextSort: ServicesSortOption = isValidServicesSortOption(rawValue)
      ? rawValue
      : 'recommended';
    this.selectedSort.set(nextSort);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected resetFilters(): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.searchQuery.set('');
    this.selectedCity.set('all');
    this.selectedCategory.set('all');
    this.selectedLocality.set('all');
    this.selectedFeatures.set([]);
    this.selectedDistance.set('any');
    this.selectedSort.set('recommended');
    this.syncUrlQueryParams({ replaceUrl: true, epoch: this.inputEpoch });
  }

  protected scrollToCategoryFilters(): void {
    if (!this.platform.isBrowser) {
      return;
    }
    const target = this.document.getElementById('services-category-pills');
    if (target) {
      if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const firstPill = target.querySelector<HTMLButtonElement>('button');
      (firstPill ?? target).focus();
    }
  }

  private clearSearchTimer(): void {
    if (this.searchSyncTimer !== null) {
      clearTimeout(this.searchSyncTimer);
      this.searchSyncTimer = null;
    }
  }

  private syncUrlQueryParams(options: {
    readonly replaceUrl: boolean;
    readonly epoch: number;
  }): void {
    if (options.epoch !== this.inputEpoch) {
      return;
    }

    const desired = buildServicesQueryParams({
      query: this.searchQuery(),
      city: this.selectedCity(),
      category: this.selectedCategory(),
      locality: this.selectedLocality(),
      features: this.selectedFeatures(),
      distance: this.selectedDistance(),
      sort: this.selectedSort(),
    });

    const current = this.route.snapshot?.queryParamMap;
    if (
      current &&
      (current.get('q') ?? null) === desired.q &&
      (current.get('city') ?? null) === desired.city &&
      (current.get('category') ?? null) === desired.category &&
      (current.get('locality') ?? null) === desired.locality &&
      (current.get('features') ?? null) === desired.features &&
      (current.get('distance') ?? null) === desired.distance &&
      (current.get('sort') ?? null) === desired.sort
    ) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: desired,
      queryParamsHandling: 'merge',
      replaceUrl: options.replaceUrl,
      info: { csSyncEpoch: options.epoch },
    });
  }
}

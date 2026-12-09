import {
  ChangeDetectionStrategy,
  Component,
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
import { EmptyStateComponent, SectionHeadingComponent } from '../../shared/ui';
import {
  EXPLORER_CITIES,
  EXPLORER_DESTINATIONS,
  EXPLORER_SORT_OPTIONS,
  ExplorerDistrictFilter,
  ExplorerInterestFilter,
  ExplorerSortOption,
  buildExplorerQueryParams,
  filterAndSortExplorerCities,
  isValidDistrictFilter,
  isValidInterestFilter,
  isValidSortOption,
  normalizeExplorerSearchQuery,
} from './city-explorer.data';
import { ExplorerCityCardComponent } from './components/explorer-city-card/explorer-city-card.component';
import { ExplorerControlsComponent } from './components/explorer-controls/explorer-controls.component';
import { ExplorerDestinationCardComponent } from './components/explorer-destination-card/explorer-destination-card.component';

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
  selector: 'app-city-explorer',
  imports: [
    EmptyStateComponent,
    SectionHeadingComponent,
    ExplorerControlsComponent,
    ExplorerCityCardComponent,
    ExplorerDestinationCardComponent,
  ],
  templateUrl: './city-explorer.component.html',
  styleUrl: './city-explorer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityExplorerComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly resultsHeading = viewChild<ElementRef<HTMLHeadingElement>>('resultsHeading');

  private inputEpoch = 0;
  private isDestroyed = false;
  private searchSyncTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly searchQuery = signal('');
  protected readonly selectedDistrict = signal<ExplorerDistrictFilter>('all');
  protected readonly selectedInterest = signal<ExplorerInterestFilter>('all');
  protected readonly selectedSort = signal<ExplorerSortOption>('recommended');

  protected readonly sortOptions = EXPLORER_SORT_OPTIONS;
  protected readonly destinations = EXPLORER_DESTINATIONS;

  protected readonly filteredCities = computed(() =>
    filterAndSortExplorerCities(EXPLORER_CITIES, {
      query: this.searchQuery(),
      district: this.selectedDistrict(),
      interest: this.selectedInterest(),
      sort: this.selectedSort(),
    }),
  );

  protected readonly resultsSubtitle = computed(() => {
    const count = this.filteredCities().length;
    const noun = count === 1 ? 'city' : 'cities';
    return `${count} ${noun} to discover · Sample pilot guides`;
  });

  protected readonly hasActiveFilters = computed(
    () =>
      normalizeExplorerSearchQuery(this.searchQuery()).length > 0 ||
      this.selectedDistrict() !== 'all' ||
      this.selectedInterest() !== 'all' ||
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
        // Ignore older Router navigation echoes and preserve in-progress trailing input while typing.
        if (syncInfo.csSyncEpoch < this.inputEpoch || this.searchSyncTimer !== null) {
          return;
        }
        const syncedQ = normalizeExplorerSearchQuery(params.get('q') ?? '');
        if (normalizeExplorerSearchQuery(this.searchQuery()) !== syncedQ) {
          this.searchQuery.set(syncedQ);
        }
        return;
      }

      // External navigation (initial SSR/client load, direct link, Back/Forward).
      this.clearSearchTimer();
      this.inputEpoch++;

      const rawQ = params.get('q');
      const rawDistrict = params.get('district');
      const rawInterest = params.get('interest');
      const rawSort = params.get('sort');

      const nextQuery = normalizeExplorerSearchQuery(rawQ ?? '');
      const nextDistrict = isValidDistrictFilter(rawDistrict) ? rawDistrict : 'all';
      const nextInterest = isValidInterestFilter(rawInterest) ? rawInterest : 'all';
      const nextSort = isValidSortOption(rawSort) ? rawSort : 'recommended';

      this.searchQuery.set(nextQuery);
      this.selectedDistrict.set(nextDistrict);
      this.selectedInterest.set(nextInterest);
      this.selectedSort.set(nextSort);

      if (this.platform.isBrowser) {
        const canonical = buildExplorerQueryParams({
          query: nextQuery,
          district: nextDistrict,
          interest: nextInterest,
          sort: nextSort,
        });
        const isUncanonical =
          rawQ !== canonical.q ||
          rawDistrict !== canonical.district ||
          rawInterest !== canonical.interest ||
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
    const normalized = normalizeExplorerSearchQuery(this.searchQuery());
    if (this.searchQuery() !== normalized) {
      this.searchQuery.set(normalized);
    }
    this.inputEpoch++;
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
    this.resultsHeading()?.nativeElement.focus();
  }

  protected onDistrictChange(district: ExplorerDistrictFilter): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedDistrict.set(district);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onInterestChange(interest: ExplorerInterestFilter): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.selectedInterest.set(interest);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected onSortChange(event: Event): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    const sort = (event.target as HTMLSelectElement).value as ExplorerSortOption;
    this.selectedSort.set(sort);
    this.syncUrlQueryParams({ replaceUrl: false, epoch: this.inputEpoch });
  }

  protected resetFilters(): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.searchQuery.set('');
    this.selectedDistrict.set('all');
    this.selectedInterest.set('all');
    this.selectedSort.set('recommended');
    this.syncUrlQueryParams({ replaceUrl: true, epoch: this.inputEpoch });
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

    const desired = buildExplorerQueryParams({
      query: this.searchQuery(),
      district: this.selectedDistrict(),
      interest: this.selectedInterest(),
      sort: this.selectedSort(),
    });

    const current = this.route.snapshot?.queryParamMap;
    if (
      current &&
      (current.get('q') ?? null) === desired.q &&
      (current.get('district') ?? null) === desired.district &&
      (current.get('interest') ?? null) === desired.interest &&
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

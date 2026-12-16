import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ServiceCategorySlug } from '../../core/api/models/service.models';
import { PlatformService } from '../../core/platform/platform.service';
import {
  ButtonComponent,
  EmptyStateComponent,
  ErrorStateComponent,
  SkeletonComponent,
} from '../../shared/ui';
import {
  ALL_CITY_MAP_MARKERS,
  CITY_MAP_CITY_OPTIONS,
  CITY_MAP_TOPOLOGIES,
  CityMapCitySlug,
  CityMapDistanceFilter,
  CityMapLayerKey,
  CityMapLayerState,
  DEFAULT_CITY_MAP_CITY,
  DEFAULT_MAP_LAYERS,
  buildMapQueryParams,
  filterMapMarkers,
  getActiveReferenceAnchor,
  getLocalitiesForMapCity,
  isValidMapDistance,
  normalizeMapSearchQuery,
  parseMapCategoriesParam,
  resolveMapCityFromParams,
  resolveMapLocalityForCity,
  resolveMarkerBySlugForCity,
} from './city-map.data';
import { MapCanvasComponent } from './components/map-canvas.component';
import { MapControlsPanelComponent } from './components/map-controls-panel.component';
import { MapNearbyPanelComponent } from './components/map-nearby-panel.component';

const SEARCH_URL_DEBOUNCE_MS = 250;

function hasMapSyncEpoch(info: unknown): info is { readonly csMapSyncEpoch: number } {
  return (
    typeof info === 'object' &&
    info !== null &&
    'csMapSyncEpoch' in info &&
    typeof info.csMapSyncEpoch === 'number'
  );
}

@Component({
  selector: 'app-city-map',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    SkeletonComponent,
    MapControlsPanelComponent,
    MapNearbyPanelComponent,
    MapCanvasComponent,
  ],
  templateUrl: './city-map.component.html',
  styleUrl: './city-map.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityMapComponent {
  readonly loading = input<boolean>(false);
  readonly mapUnavailable = input<boolean>(false);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platform = inject(PlatformService);
  private readonly destroyRef = inject(DestroyRef);

  private inputEpoch = 0;
  private isDestroyed = false;
  private searchSyncTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly cityOptions = CITY_MAP_CITY_OPTIONS;

  protected readonly selectedCity = signal<CityMapCitySlug>(DEFAULT_CITY_MAP_CITY);
  protected readonly searchQuery = signal('');
  protected readonly selectedCategories = signal<readonly ServiceCategorySlug[]>([]);
  protected readonly selectedLocality = signal<string>('all');
  protected readonly selectedDistance = signal<CityMapDistanceFilter>('any');
  protected readonly selectedSlug = signal<string | null>(null);
  protected readonly hasDismissedDetail = signal(false);
  protected readonly layers = signal<CityMapLayerState>(DEFAULT_MAP_LAYERS);
  protected readonly mapStatusNotice = signal<string | null>(null);

  protected readonly topology = computed(() => CITY_MAP_TOPOLOGIES[this.selectedCity()]);
  protected readonly localities = computed(() => getLocalitiesForMapCity(this.selectedCity()));
  protected readonly referenceAnchor = computed(() =>
    getActiveReferenceAnchor(this.selectedCity(), this.selectedLocality()),
  );

  protected readonly filteredMarkers = computed(() =>
    filterMapMarkers(ALL_CITY_MAP_MARKERS, {
      city: this.selectedCity(),
      query: this.searchQuery(),
      categories: this.selectedCategories(),
      locality: this.selectedLocality(),
      distance: this.selectedDistance(),
      layers: this.layers(),
    }),
  );

  protected readonly activeSelectedMarker = computed(() => {
    const visible = this.filteredMarkers();
    if (visible.length === 0) {
      return null;
    }

    const explicit = this.selectedSlug();
    if (explicit) {
      return visible.find((m) => m.slug === explicit) ?? null;
    }

    if (this.hasDismissedDetail()) {
      return null;
    }

    return visible[0] ?? null;
  });

  protected readonly hasActiveFilters = computed(
    () =>
      normalizeMapSearchQuery(this.searchQuery()).length > 0 ||
      this.selectedCategories().length > 0 ||
      this.selectedLocality() !== 'all' ||
      this.selectedDistance() !== 'any',
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.clearSearchTimer();
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const nav = this.router.currentNavigation();
      const syncInfo = nav?.extras?.info;

      if (hasMapSyncEpoch(syncInfo)) {
        if (syncInfo.csMapSyncEpoch < this.inputEpoch || this.searchSyncTimer !== null) {
          return;
        }
        const syncedQ = normalizeMapSearchQuery(params.get('q') ?? '');
        if (normalizeMapSearchQuery(this.searchQuery()) !== syncedQ) {
          this.searchQuery.set(syncedQ);
        }
        return;
      }

      this.clearSearchTimer();
      this.inputEpoch++;

      const rawCity = params.get('city');
      const rawQ = params.get('q');
      const rawCategory = params.get('category');
      const rawLocality = params.get('locality');
      const rawDistance = params.get('distance');
      const rawPlace = params.get('place');
      const rawService = params.get('service');

      const nextCity = resolveMapCityFromParams({
        cityParam: rawCity,
        placeParam: rawPlace,
        serviceParam: rawService,
      });
      const nextQ = normalizeMapSearchQuery(rawQ ?? '');
      const nextCategories = parseMapCategoriesParam(rawCategory);
      const nextLocality = resolveMapLocalityForCity(rawLocality, nextCity);
      const nextDistance: CityMapDistanceFilter = isValidMapDistance(rawDistance)
        ? rawDistance
        : 'any';

      const requestedMarkerSlug = rawPlace || rawService;
      const resolvedMarker = resolveMarkerBySlugForCity(requestedMarkerSlug, nextCity);

      this.selectedCity.set(nextCity);
      this.searchQuery.set(nextQ);
      this.selectedCategories.set(nextCategories);
      this.selectedLocality.set(nextLocality);
      this.selectedDistance.set(nextDistance);
      this.selectedSlug.set(resolvedMarker?.slug ?? null);
      this.hasDismissedDetail.set(false);
      this.mapStatusNotice.set(null);

      if (this.platform.isBrowser) {
        const canonical = buildMapQueryParams({
          city: nextCity,
          query: nextQ,
          categories: nextCategories,
          locality: nextLocality,
          distance: nextDistance,
          selectedSlug: resolvedMarker?.slug ?? null,
          selectedKind: resolvedMarker?.kind ?? null,
        });

        const isUncanonical =
          rawCity !== canonical.city ||
          rawQ !== canonical.q ||
          rawCategory !== canonical.category ||
          rawLocality !== canonical.locality ||
          rawDistance !== canonical.distance ||
          rawPlace !== canonical.place ||
          rawService !== canonical.service;

        if (isUncanonical) {
          const canonicalEpoch = this.inputEpoch;
          queueMicrotask(() => {
            if (!this.isDestroyed && this.inputEpoch === canonicalEpoch) {
              void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: canonical,
                replaceUrl: true,
                info: { csMapSyncEpoch: canonicalEpoch },
              });
            }
          });
        }
      }
    });
  }

  protected onCityChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) {
      return;
    }
    const nextCity = resolveMapCityFromParams({
      cityParam: target.value,
      placeParam: null,
      serviceParam: null,
    });
    this.selectedCity.set(nextCity);
    this.selectedLocality.set('all');
    this.selectedSlug.set(null);
    this.hasDismissedDetail.set(false);
    this.mapStatusNotice.set(null);
    this.syncStateToUrl(false);
  }

  protected onSearchChange(value: string): void {
    this.inputEpoch++;
    this.searchQuery.set(value);
    this.scheduleSearchUrlSync();
  }

  protected onCategoryToggle(slug: ServiceCategorySlug): void {
    this.selectedCategories.update((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
    this.selectedSlug.set(null);
    this.hasDismissedDetail.set(false);
    this.syncStateToUrl(false);
  }

  protected onLocalityChange(localitySlug: string): void {
    this.selectedLocality.set(resolveMapLocalityForCity(localitySlug, this.selectedCity()));
    this.selectedSlug.set(null);
    this.hasDismissedDetail.set(false);
    this.syncStateToUrl(false);
  }

  protected onDistanceChange(distance: CityMapDistanceFilter): void {
    this.selectedDistance.set(distance);
    this.syncStateToUrl(false);
  }

  protected onApplyFilters(): void {
    this.clearSearchTimer();
    const normalized = normalizeMapSearchQuery(this.searchQuery());
    this.searchQuery.set(normalized);
    this.syncStateToUrl(false);
    const count = this.filteredMarkers().length;
    this.mapStatusNotice.set(
      `Showing ${count} ${count === 1 ? 'location' : 'locations'} in ${this.topology().cityName}.`,
    );
  }

  protected onResetFilters(): void {
    this.clearSearchTimer();
    this.inputEpoch++;
    this.searchQuery.set('');
    this.selectedCategories.set([]);
    this.selectedLocality.set('all');
    this.selectedDistance.set('any');
    this.selectedSlug.set(null);
    this.hasDismissedDetail.set(false);
    this.layers.set(DEFAULT_MAP_LAYERS);
    this.mapStatusNotice.set(null);
    this.syncStateToUrl(false);
  }

  protected onSelectMarker(slug: string): void {
    const marker = this.filteredMarkers().find((m) => m.slug === slug);
    if (!marker) {
      return;
    }
    this.hasDismissedDetail.set(false);
    this.selectedSlug.set(marker.slug);
    this.syncStateToUrl(false);
  }

  protected onDismissMarker(): void {
    this.selectedSlug.set(null);
    this.hasDismissedDetail.set(true);
    this.syncStateToUrl(false);
  }

  protected onToggleLayer(layer: CityMapLayerKey): void {
    this.layers.update((current) => ({
      ...current,
      [layer]: !current[layer],
    }));
  }

  protected onUseMyLocation(): void {
    const anchor = this.referenceAnchor();
    this.mapStatusNotice.set(
      `Centered on ${anchor.name} reference point. Live GPS positioning is not active in preview.`,
    );
  }

  protected onResetMapView(): void {
    const count = this.filteredMarkers().length;
    this.mapStatusNotice.set(
      `Reset map zoom and position for ${this.topology().cityName}. ${count} matching ${count === 1 ? 'location' : 'locations'} shown.`,
    );
  }

  private scheduleSearchUrlSync(): void {
    this.clearSearchTimer();
    const scheduledEpoch = this.inputEpoch;
    this.searchSyncTimer = setTimeout(() => {
      this.searchSyncTimer = null;
      if (!this.isDestroyed && this.inputEpoch === scheduledEpoch) {
        this.syncStateToUrl(true);
      }
    }, SEARCH_URL_DEBOUNCE_MS);
  }

  private clearSearchTimer(): void {
    if (this.searchSyncTimer !== null) {
      clearTimeout(this.searchSyncTimer);
      this.searchSyncTimer = null;
    }
  }

  private syncStateToUrl(replaceUrl: boolean): void {
    const syncEpoch = ++this.inputEpoch;
    const selected = this.selectedSlug()
      ? resolveMarkerBySlugForCity(this.selectedSlug(), this.selectedCity())
      : undefined;

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: buildMapQueryParams({
        city: this.selectedCity(),
        query: this.searchQuery(),
        categories: this.selectedCategories(),
        locality: this.selectedLocality(),
        distance: this.selectedDistance(),
        selectedSlug: selected?.slug ?? null,
        selectedKind: selected?.kind ?? null,
      }),
      replaceUrl,
      info: { csMapSyncEpoch: syncEpoch },
    });
  }
}

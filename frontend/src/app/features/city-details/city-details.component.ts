import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import { SectionHeadingComponent } from '../../shared/ui';
import { NotFoundComponent } from '../not-found/not-found.component';
import {
  CITY_DETAIL_TABS,
  CITY_SERVICE_CATEGORIES,
  CityDetailsSectionId,
  getCityDetailsGuide,
} from './city-details.data';
import { CityBannerComponent } from './components/city-banner.component';
import { CityLocalitiesInsightsComponent } from './components/city-localities-insights.component';
import { CityPlaceCardComponent } from './components/city-place-card.component';

@Component({
  selector: 'app-city-details',
  imports: [
    RouterLink,
    SectionHeadingComponent,
    CityBannerComponent,
    CityPlaceCardComponent,
    CityLocalitiesInsightsComponent,
    NotFoundComponent,
  ],
  templateUrl: './city-details.component.html',
  styleUrl: './city-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityDetailsComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(PlatformService);
  private readonly route = inject(ActivatedRoute, { optional: true });
  private readonly routeParamMap = this.route ? toSignal(this.route.paramMap) : signal(null);

  readonly slug = input<string | null>(null);

  protected readonly tabs = CITY_DETAIL_TABS;
  protected readonly categories = CITY_SERVICE_CATEGORIES;

  protected readonly resolvedSlug = computed(
    () => this.slug() ?? this.routeParamMap()?.get('slug') ?? null,
  );
  protected readonly cityGuide = computed(() => getCityDetailsGuide(this.resolvedSlug()));
  protected readonly activeSection = signal<CityDetailsSectionId>('overview');
  private readonly savedCitySlugs = signal<ReadonlySet<string>>(new Set());
  protected readonly saveStatusMessage = signal('');

  protected readonly isSaved = computed(() => {
    const guide = this.cityGuide();
    if (!guide) {
      return false;
    }
    return this.savedCitySlugs().has(guide.canonical.slug);
  });

  protected toggleSavedCity(citySlug: string, cityName: string): void {
    const next = new Set(this.savedCitySlugs());
    if (next.has(citySlug)) {
      next.delete(citySlug);
      this.saveStatusMessage.set(`${cityName} removed from preview saved cities.`);
    } else {
      next.add(citySlug);
      this.saveStatusMessage.set(`${cityName} saved for this preview session.`);
    }
    this.savedCitySlugs.set(next);
  }

  protected selectSection(event: Event, sectionId: CityDetailsSectionId): void {
    this.activeSection.set(sectionId);
    if (!this.platform.isBrowser) {
      return;
    }

    event.preventDefault();
    const target = this.document.getElementById(`city-${sectionId}`);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

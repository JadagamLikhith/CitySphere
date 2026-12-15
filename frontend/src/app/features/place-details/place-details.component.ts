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
import { ActivatedRoute } from '@angular/router';
import { PlatformService } from '../../core/platform/platform.service';
import { SkeletonComponent } from '../../shared/ui';
import { NotFoundComponent } from '../not-found/not-found.component';
import { PlaceGalleryComponent } from './components/place-gallery.component';
import { PlaceHeaderComponent } from './components/place-header.component';
import { PlaceLocationComponent } from './components/place-location.component';
import { PlaceOverviewFacilitiesComponent } from './components/place-overview-facilities.component';
import { PlaceReviewsComponent } from './components/place-reviews.component';
import { PlaceSidebarComponent } from './components/place-sidebar.component';
import { PLACE_SECTION_TABS, PlaceSectionId, getPlaceDetailsRecord } from './place-details.data';

@Component({
  selector: 'app-place-details',
  imports: [
    SkeletonComponent,
    PlaceHeaderComponent,
    PlaceGalleryComponent,
    PlaceOverviewFacilitiesComponent,
    PlaceLocationComponent,
    PlaceReviewsComponent,
    PlaceSidebarComponent,
    NotFoundComponent,
  ],
  templateUrl: './place-details.component.html',
  styleUrl: './place-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceDetailsComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(PlatformService);
  private readonly route = inject(ActivatedRoute, { optional: true });
  private readonly routeParamMap = this.route ? toSignal(this.route.paramMap) : signal(null);

  readonly slug = input<string | null>(null);
  readonly loading = input<boolean>(false);

  protected readonly tabs = PLACE_SECTION_TABS;
  protected readonly activeSection = signal<PlaceSectionId>('overview');
  private readonly savedPlaceSlugs = signal<ReadonlySet<string>>(new Set());
  protected readonly saveStatusMessage = signal('');

  protected readonly resolvedSlug = computed(
    () => this.slug() ?? this.routeParamMap()?.get('slug') ?? null,
  );
  protected readonly placeDetail = computed(() => getPlaceDetailsRecord(this.resolvedSlug()));

  protected readonly isSaved = computed(() => {
    const place = this.placeDetail();
    return place ? this.savedPlaceSlugs().has(place.slug) : false;
  });

  protected toggleSavedPlace(slug: string, name: string): void {
    const next = new Set(this.savedPlaceSlugs());
    if (next.has(slug)) {
      next.delete(slug);
      this.saveStatusMessage.set(`${name} removed from saved favourites.`);
    } else {
      next.add(slug);
      this.saveStatusMessage.set(`${name} saved to favourites for this session.`);
    }
    this.savedPlaceSlugs.set(next);
  }

  protected selectSection(event: Event, sectionId: PlaceSectionId): void {
    this.activeSection.set(sectionId);
    if (!this.platform.isBrowser) {
      return;
    }

    event.preventDefault();
    const target = this.document.getElementById(`place-${sectionId}`);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

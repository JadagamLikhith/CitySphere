import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '../../../shared/ui';
import {
  CityMapLocalityAnchor,
  CityMapMarkerItem,
  getIllustrativeDistanceLabel,
} from '../city-map.data';

@Component({
  selector: 'app-map-detail-card',
  imports: [RouterLink, BadgeComponent],
  templateUrl: './map-detail-card.component.html',
  styleUrl: './map-detail-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapDetailCardComponent {
  readonly marker = input.required<CityMapMarkerItem>();
  readonly referenceAnchor = input.required<CityMapLocalityAnchor>();

  readonly dismiss = output<void>();

  private readonly directionsShownForSlug = signal<string | null>(null);

  protected readonly directionsOpen = computed(
    () => this.directionsShownForSlug() === this.marker().slug,
  );

  protected readonly distanceLabel = computed(() =>
    getIllustrativeDistanceLabel(this.marker(), this.referenceAnchor()),
  );

  protected toggleDirections(): void {
    const slug = this.marker().slug;
    this.directionsShownForSlug.update((current) => (current === slug ? null : slug));
  }
}

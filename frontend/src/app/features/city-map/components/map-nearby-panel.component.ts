import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  CityMapLocalityAnchor,
  CityMapMarkerItem,
  getIllustrativeDistanceLabel,
} from '../city-map.data';

@Component({
  selector: 'app-map-nearby-panel',
  templateUrl: './map-nearby-panel.component.html',
  styleUrl: './map-nearby-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapNearbyPanelComponent {
  readonly referenceAnchor = input.required<CityMapLocalityAnchor>();
  readonly visibleMarkers = input.required<readonly CityMapMarkerItem[]>();
  readonly selectedMarkerSlug = input<string | null>(null);

  readonly selectMarker = output<string>();

  protected getItemMeta(item: CityMapMarkerItem): string {
    const anchor = this.referenceAnchor();
    return `${item.categoryLabel} · ${getIllustrativeDistanceLabel(item, anchor).replace('Sample corridor · ', '')}`;
  }
}

import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ServiceCategorySlug } from '../../../core/api/models/service.models';
import { CityMapLayerKey, CityMapLayerState } from '../city-map.data';

@Component({
  selector: 'app-map-overlays',
  templateUrl: './map-overlays.component.html',
  styleUrl: './map-overlays.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapOverlaysComponent {
  readonly visibleCount = input.required<number>();
  readonly selectedCategories = input.required<readonly ServiceCategorySlug[]>();
  readonly citySubtitleLabel = input.required<string>();
  readonly scaleBarLabel = input.required<string>();
  readonly mapStatusNotice = input<string | null>(null);
  readonly layers = input.required<CityMapLayerState>();
  readonly canZoomIn = input.required<boolean>();
  readonly canZoomOut = input.required<boolean>();

  readonly centerOnAnchor = output<void>();
  readonly resetView = output<void>();
  readonly zoomIn = output<void>();
  readonly zoomOut = output<void>();
  readonly resetViewport = output<void>();
  readonly layerToggle = output<CityMapLayerKey>();

  protected readonly layersMenuOpen = signal(false);

  protected readonly resultsSummaryLabel = computed(() => {
    const cats = this.selectedCategories();
    if (cats.length === 0) {
      return 'All categories';
    }
    if (cats.length === 1) {
      return cats[0].replace('-', ' & ');
    }
    return `${cats.length} categories`;
  });

  protected toggleLayersMenu(): void {
    this.layersMenuOpen.update((v) => !v);
  }
}

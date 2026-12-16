import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ServiceCategorySlug } from '../../../core/api/models/service.models';
import {
  CITY_MAP_DISTANCE_OPTIONS,
  CityMapCityTopology,
  CityMapDistanceFilter,
  CityMapLayerKey,
  CityMapLayerState,
  CityMapLocalityAnchor,
  CityMapMarkerItem,
} from '../city-map.data';
import { MapDetailCardComponent } from './map-detail-card.component';
import { MapOverlaysComponent } from './map-overlays.component';

const ZOOM_STEPS = [0.85, 1, 1.25, 1.5] as const;

@Component({
  selector: 'app-map-canvas',
  imports: [MapDetailCardComponent, MapOverlaysComponent],
  templateUrl: './map-canvas.component.html',
  styleUrl: './map-canvas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapCanvasComponent {
  readonly topology = input.required<CityMapCityTopology>();
  readonly visibleMarkers = input.required<readonly CityMapMarkerItem[]>();
  readonly selectedMarker = input<CityMapMarkerItem | null>(null);
  readonly selectedCategories = input.required<readonly ServiceCategorySlug[]>();
  readonly selectedDistance = input.required<CityMapDistanceFilter>();
  readonly referenceAnchor = input.required<CityMapLocalityAnchor>();
  readonly layers = input.required<CityMapLayerState>();
  readonly mapStatusNotice = input<string | null>(null);

  readonly markerSelect = output<string>();
  readonly markerDismiss = output<void>();
  readonly layerToggle = output<CityMapLayerKey>();
  readonly useMyLocation = output<void>();
  readonly resetView = output<void>();

  protected readonly zoomIndex = signal(1);
  protected readonly panX = signal(0);
  protected readonly panY = signal(0);

  private dragActive = false;
  private dragStartClientX = 0;
  private dragStartClientY = 0;
  private dragOriginX = 0;
  private dragOriginY = 0;

  protected readonly zoomScale = computed(() => ZOOM_STEPS[this.zoomIndex()] ?? 1);
  protected readonly canZoomIn = computed(() => this.zoomIndex() < ZOOM_STEPS.length - 1);
  protected readonly canZoomOut = computed(() => this.zoomIndex() > 0);

  protected readonly worldTransform = computed(
    () => `translate(${this.panX()}px, ${this.panY()}px) scale(${this.zoomScale()})`,
  );

  protected readonly markerInverseTransform = computed(
    () => `translate(-50%, -50%) scale(${Number((1 / this.zoomScale()).toFixed(3))})`,
  );

  protected readonly scaleBarLabel = computed(() => {
    const z = this.zoomScale();
    if (z <= 0.85) {
      return '~600 m (illustrative)';
    }
    if (z >= 1.5) {
      return '~330 m (illustrative)';
    }
    if (z >= 1.25) {
      return '~400 m (illustrative)';
    }
    return '~500 m (illustrative)';
  });

  protected readonly radiusCirclePx = computed<number | null>(() => {
    const dist = this.selectedDistance();
    if (dist === 'any') {
      return null;
    }
    return CITY_MAP_DISTANCE_OPTIONS.find((opt) => opt.value === dist)?.maxSchematicPx ?? null;
  });

  protected zoomIn(): void {
    this.zoomIndex.update((i) => Math.min(ZOOM_STEPS.length - 1, i + 1));
  }

  protected zoomOut(): void {
    this.zoomIndex.update((i) => Math.max(0, i - 1));
  }

  protected resetViewport(): void {
    this.zoomIndex.set(1);
    this.panX.set(0);
    this.panY.set(0);
  }

  protected centerOnAnchor(): void {
    const anchor = this.referenceAnchor();
    const offsetX = Math.max(-180, Math.min(180, Math.round((460 - anchor.x) * 0.45)));
    const offsetY = Math.max(-180, Math.min(180, Math.round((550 - anchor.y) * 0.35)));
    this.panX.set(offsetX);
    this.panY.set(offsetY);
    this.useMyLocation.emit();
  }

  protected onResetViewClick(): void {
    this.resetViewport();
    this.resetView.emit();
  }

  protected onPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('button, a, input, label, app-map-detail-card, app-map-overlays')
    ) {
      return;
    }
    this.dragActive = true;
    this.dragStartClientX = event.clientX;
    this.dragStartClientY = event.clientY;
    this.dragOriginX = this.panX();
    this.dragOriginY = this.panY();
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragActive) {
      return;
    }
    const dx = event.clientX - this.dragStartClientX;
    const dy = event.clientY - this.dragStartClientY;
    this.panX.set(Math.max(-220, Math.min(220, Math.round(this.dragOriginX + dx))));
    this.panY.set(Math.max(-220, Math.min(220, Math.round(this.dragOriginY + dy))));
  }

  protected onPointerUp(): void {
    this.dragActive = false;
  }

  protected getPinAlign(marker: CityMapMarkerItem): 'left' | 'right' | 'center' {
    if (marker.x <= 290) {
      return 'left';
    }
    if (marker.x >= 620) {
      return 'right';
    }
    return 'center';
  }

  protected markerLeftPct(marker: CityMapMarkerItem): string {
    return `${(marker.x / 920) * 100}%`;
  }

  protected markerTopPct(marker: CityMapMarkerItem): string {
    return `${(marker.y / 1100) * 100}%`;
  }

  protected anchorLeftPct(): string {
    return `${(this.referenceAnchor().x / 920) * 100}%`;
  }

  protected anchorTopPct(): string {
    return `${(this.referenceAnchor().y / 1100) * 100}%`;
  }
}

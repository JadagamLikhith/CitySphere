import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ServiceCategorySlug } from '../../../core/api/models/service.models';
import { CanonicalLocalityRecord } from '../../../shared/data/cities.data';
import { ButtonComponent } from '../../../shared/ui';
import {
  CITY_MAP_CATEGORY_FILTERS,
  CITY_MAP_DISTANCE_OPTIONS,
  CityMapDistanceFilter,
  CityMapLocalityAnchor,
} from '../city-map.data';

@Component({
  selector: 'app-map-controls-panel',
  imports: [ButtonComponent],
  templateUrl: './map-controls-panel.component.html',
  styleUrl: './map-controls-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapControlsPanelComponent {
  readonly searchQuery = input.required<string>();
  readonly selectedCategories = input.required<readonly ServiceCategorySlug[]>();
  readonly selectedLocality = input.required<string>();
  readonly selectedDistance = input.required<CityMapDistanceFilter>();
  readonly localities = input.required<readonly CanonicalLocalityRecord[]>();
  readonly referenceAnchor = input.required<CityMapLocalityAnchor>();
  readonly hasActiveFilters = input<boolean>(false);

  readonly searchChange = output<string>();
  readonly categoryToggle = output<ServiceCategorySlug>();
  readonly localityChange = output<string>();
  readonly distanceChange = output<CityMapDistanceFilter>();
  readonly applyFilters = output<void>();
  readonly resetFilters = output<void>();

  protected readonly categories = CITY_MAP_CATEGORY_FILTERS;
  protected readonly distanceOptions = CITY_MAP_DISTANCE_OPTIONS;

  protected isCategorySelected(slug: ServiceCategorySlug): boolean {
    return this.selectedCategories().includes(slug);
  }

  protected onSearchInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.searchChange.emit(target.value);
    }
  }

  protected onLocalitySelect(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.localityChange.emit(target.value);
    }
  }

  protected onFormSubmit(event: Event): void {
    event.preventDefault();
    this.applyFilters.emit();
  }
}

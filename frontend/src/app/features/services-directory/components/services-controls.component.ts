import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonComponent } from '../../../shared/ui';
import {
  SERVICE_CATEGORY_FILTER_OPTIONS,
  SERVICE_CITY_OPTIONS,
  ServicesCategoryFilter,
  ServicesCityFilter,
} from '../services-directory.data';

@Component({
  selector: 'app-services-controls',
  imports: [ButtonComponent],
  templateUrl: './services-controls.component.html',
  styleUrl: './services-controls.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesControlsComponent {
  readonly searchQuery = input.required<string>();
  readonly selectedCity = input.required<ServicesCityFilter>();
  readonly selectedCategory = input.required<ServicesCategoryFilter>();
  readonly hasActiveFilters = input.required<boolean>();

  readonly searchChange = output<string>();
  readonly searchSubmit = output<void>();
  readonly cityChange = output<ServicesCityFilter>();
  readonly categoryChange = output<ServicesCategoryFilter>();
  readonly resetRequested = output<void>();

  protected readonly cityOptions = SERVICE_CITY_OPTIONS;
  protected readonly categoryOptions = SERVICE_CATEGORY_FILTER_OPTIONS;

  protected onSearchInput(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.searchSubmit.emit();
  }

  protected onCitySelectChange(event: Event): void {
    this.cityChange.emit((event.target as HTMLSelectElement).value as ServicesCityFilter);
  }
}

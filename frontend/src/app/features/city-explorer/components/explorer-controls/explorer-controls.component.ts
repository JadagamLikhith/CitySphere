import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui';
import {
  EXPLORER_DISTRICT_OPTIONS,
  EXPLORER_INTEREST_OPTIONS,
  ExplorerDistrictFilter,
  ExplorerInterestFilter,
} from '../../city-explorer.data';

@Component({
  selector: 'app-explorer-controls',
  imports: [ButtonComponent],
  templateUrl: './explorer-controls.component.html',
  styleUrl: './explorer-controls.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorerControlsComponent {
  readonly searchQuery = input.required<string>();
  readonly selectedDistrict = input.required<ExplorerDistrictFilter>();
  readonly selectedInterest = input.required<ExplorerInterestFilter>();
  readonly hasActiveFilters = input<boolean>(false);

  readonly searchChange = output<string>();
  readonly searchSubmit = output<void>();
  readonly districtChange = output<ExplorerDistrictFilter>();
  readonly interestChange = output<ExplorerInterestFilter>();
  readonly resetRequested = output<void>();

  protected readonly districtOptions = EXPLORER_DISTRICT_OPTIONS;
  protected readonly interestOptions = EXPLORER_INTEREST_OPTIONS;

  protected onSearchInput(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }

  protected onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.searchSubmit.emit();
  }

  protected onDistrictChange(event: Event): void {
    this.districtChange.emit((event.target as HTMLSelectElement).value as ExplorerDistrictFilter);
  }

  protected onInterestSelectChange(event: Event): void {
    this.interestChange.emit((event.target as HTMLSelectElement).value as ExplorerInterestFilter);
  }
}

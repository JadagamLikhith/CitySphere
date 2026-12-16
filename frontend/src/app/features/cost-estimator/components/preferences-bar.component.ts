import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  ESTIMATOR_CITY_OPTIONS,
  ESTIMATOR_LIFESTYLE_OPTIONS,
  ESTIMATOR_PROFILE_OPTIONS,
  EstimatorLifestyle,
  EstimatorPurposeProfile,
  isValidEstimatorCity,
  isValidEstimatorLifestyle,
  isValidEstimatorProfile,
} from '../cost-estimator.data';

@Component({
  selector: 'app-preferences-bar',
  templateUrl: './preferences-bar.component.html',
  styleUrl: './preferences-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesBarComponent {
  readonly selectedCity = input.required<string>();
  readonly selectedProfile = input.required<EstimatorPurposeProfile>();
  readonly selectedLifestyle = input.required<EstimatorLifestyle>();
  readonly budgetInputText = input.required<string>();
  readonly budgetError = input<string | null>(null);

  readonly cityChange = output<string>();
  readonly profileChange = output<EstimatorPurposeProfile>();
  readonly lifestyleChange = output<EstimatorLifestyle>();
  readonly budgetInputChange = output<string>();
  readonly budgetInputBlur = output<void>();

  protected readonly cityOptions = ESTIMATOR_CITY_OPTIONS;
  protected readonly profileOptions = ESTIMATOR_PROFILE_OPTIONS;
  protected readonly lifestyleOptions = ESTIMATOR_LIFESTYLE_OPTIONS;

  protected onCitySelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isValidEstimatorCity(value)) {
      this.cityChange.emit(value);
    }
  }

  protected onProfileSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isValidEstimatorProfile(value)) {
      this.profileChange.emit(value);
    }
  }

  protected onLifestyleSelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isValidEstimatorLifestyle(value)) {
      this.lifestyleChange.emit(value);
    }
  }

  protected onBudgetInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.budgetInputChange.emit(value);
  }
}

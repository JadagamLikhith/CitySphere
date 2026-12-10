import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getCityLocalities } from '../../../shared/data/cities.data';
import { CardComponent, CheckboxComponent, RadioComponent } from '../../../shared/ui';
import {
  SERVICE_DISTANCE_OPTIONS,
  SERVICE_FEATURE_OPTIONS,
  ServiceDistanceFilter,
  ServiceFeatureKey,
  ServicesCityFilter,
} from '../services-directory.data';

@Component({
  selector: 'app-services-sidebar',
  imports: [RouterLink, CardComponent, CheckboxComponent, RadioComponent],
  templateUrl: './services-sidebar.component.html',
  styleUrl: './services-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesSidebarComponent {
  readonly selectedCity = input.required<ServicesCityFilter>();
  readonly selectedLocality = input.required<string>();
  readonly selectedFeatures = input.required<readonly ServiceFeatureKey[]>();
  readonly selectedDistance = input.required<ServiceDistanceFilter>();

  readonly localityChange = output<string>();
  readonly featureToggled = output<{
    readonly key: ServiceFeatureKey;
    readonly checked: boolean;
  }>();
  readonly distanceChange = output<ServiceDistanceFilter>();
  readonly resetRequested = output<void>();

  protected readonly featureOptions = SERVICE_FEATURE_OPTIONS;
  protected readonly distanceOptions = SERVICE_DISTANCE_OPTIONS;

  protected readonly localityOptions = computed(() => getCityLocalities(this.selectedCity()));

  protected onLocalityValueChange(value: string | null): void {
    this.localityChange.emit(value ?? 'all');
  }

  protected onDistanceValueChange(value: ServiceDistanceFilter | null): void {
    this.distanceChange.emit(value ?? 'any');
  }
}

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui';
import { CityDetailsGuide, CityDetailsSectionId, CitySectionTab } from '../city-details.data';

@Component({
  selector: 'app-city-banner',
  imports: [RouterLink, ButtonComponent],
  templateUrl: './city-banner.component.html',
  styleUrl: './city-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityBannerComponent {
  readonly guide = input.required<CityDetailsGuide>();
  readonly tabs = input.required<readonly CitySectionTab[]>();
  readonly activeSection = input.required<CityDetailsSectionId>();
  readonly isSaved = input<boolean>(false);
  readonly saveStatusMessage = input<string>('');

  readonly saveToggled = output<void>();
  readonly sectionSelected = output<{
    readonly event: Event;
    readonly sectionId: CityDetailsSectionId;
  }>();
}

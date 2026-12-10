import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComponent, SectionHeadingComponent } from '../../../shared/ui';
import { CityDetailsGuide } from '../city-details.data';

@Component({
  selector: 'app-city-localities-insights',
  imports: [RouterLink, CardComponent, SectionHeadingComponent],
  templateUrl: './city-localities-insights.component.html',
  styleUrl: './city-localities-insights.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityLocalitiesInsightsComponent {
  readonly guide = input.required<CityDetailsGuide>();
}

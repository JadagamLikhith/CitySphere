import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPARISON_COST_FOOTNOTE, CostComparisonModel } from '../city-comparison.data';
import { formatInr } from '../../cost-estimator/cost-estimator.data';

@Component({
  selector: 'app-cost-comparison-section',
  imports: [RouterLink],
  templateUrl: './cost-comparison-section.component.html',
  styleUrl: './cost-comparison-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostComparisonSectionComponent {
  readonly costModel = input.required<CostComparisonModel>();
  readonly primaryCitySlug = input.required<string>();

  protected readonly footnote = COMPARISON_COST_FOOTNOTE;
  protected readonly formatInr = formatInr;
}

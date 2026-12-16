import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CardComponent } from '../../../shared/ui';
import {
  CostEstimateSummary,
  DONUT_RADIUS,
  ESTIMATOR_SUMMARY_FOOTNOTE,
  formatInr,
} from '../cost-estimator.data';

@Component({
  selector: 'app-estimate-summary',
  imports: [CardComponent],
  templateUrl: './estimate-summary.component.html',
  styleUrl: './estimate-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstimateSummaryComponent {
  readonly summary = input.required<CostEstimateSummary>();

  protected readonly donutRadius = DONUT_RADIUS;
  protected readonly footnote = ESTIMATOR_SUMMARY_FOOTNOTE;
  protected readonly formatInr = formatInr;

  protected readonly donutTitleCount = computed(() => {
    const count = this.summary().activeCategoryCount;
    return `${count} ${count === 1 ? 'category' : 'categories'}`;
  });

  protected readonly donutAriaLabel = computed(() => {
    const s = this.summary();
    if (s.totalMonthlyInr === 0) {
      return `Monthly expense breakdown chart for ${s.cityName}: total is ₹0 across all categories.`;
    }
    const breakdown = s.items
      .filter((item) => item.amountInr > 0)
      .map((item) => `${item.legendLabel} ${item.sharePercent}% (${formatInr(item.amountInr)})`)
      .join(', ');
    return `Monthly expense breakdown for ${s.cityName}, total ${formatInr(s.totalMonthlyInr)}: ${breakdown}.`;
  });
}

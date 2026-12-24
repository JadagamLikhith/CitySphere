import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  COMPARISON_PRIORITY_OPTIONS,
  ComparisonCitySlot,
  ComparisonPriorityKey,
  CostComparisonModel,
  buildPriorityHighlightText,
} from '../city-comparison.data';

@Component({
  selector: 'app-priorities-banner',
  imports: [RouterLink],
  templateUrl: './priorities-banner.component.html',
  styleUrl: './priorities-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrioritiesBannerComponent {
  readonly slots = input.required<readonly ComparisonCitySlot[]>();
  readonly costModel = input.required<CostComparisonModel>();
  readonly selectedPriority = input.required<ComparisonPriorityKey>();

  readonly priorityChange = output<ComparisonPriorityKey>();

  protected readonly priorityOptions = COMPARISON_PRIORITY_OPTIONS;

  protected readonly highlightText = computed(() =>
    buildPriorityHighlightText(this.selectedPriority(), this.slots(), this.costModel()),
  );
}

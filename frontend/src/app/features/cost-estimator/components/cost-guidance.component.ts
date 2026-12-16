import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardComponent } from '../../../shared/ui';
import { COST_GUIDANCE_CARDS } from '../cost-estimator.data';

@Component({
  selector: 'app-cost-guidance',
  imports: [CardComponent],
  templateUrl: './cost-guidance.component.html',
  styleUrl: './cost-guidance.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostGuidanceComponent {
  protected readonly cards = COST_GUIDANCE_CARDS;
}

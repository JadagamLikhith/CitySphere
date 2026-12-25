import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import { formatInr } from '../../cost-estimator/cost-estimator.data';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-budget-plans',
  imports: [RouterLink, ButtonComponent, EmptyStateComponent],
  templateUrl: './dashboard-budget-plans.component.html',
  styleUrl: './dashboard-budget-plans.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardBudgetPlansComponent {
  protected readonly dashboardSession = inject(UserDashboardSessionService);
  readonly headingLevel = input<'h1' | 'h2'>('h2');

  protected formatAmount(amountInr: number): string {
    return formatInr(amountInr);
  }

  protected onDelete(id: string): void {
    this.dashboardSession.deleteBudgetPlan(id);
  }

  protected onRestoreSamples(): void {
    this.dashboardSession.restoreSampleBudgetPlans();
  }
}

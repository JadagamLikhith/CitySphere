import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-activity-list',
  imports: [RouterLink],
  templateUrl: './dashboard-activity-list.component.html',
  styleUrl: './dashboard-activity-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardActivityListComponent {
  protected readonly dashboardSession = inject(UserDashboardSessionService);
  readonly headingLevel = input<'h1' | 'h2'>('h2');
}

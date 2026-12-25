import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DASHBOARD_INTEREST_OPTIONS,
  DashboardInterestKey,
  getPilotCityOptions,
} from '../user-dashboard.data';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-saved-cities',
  imports: [RouterLink],
  templateUrl: './dashboard-saved-cities.component.html',
  styleUrl: './dashboard-saved-cities.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSavedCitiesComponent {
  protected readonly dashboardSession = inject(UserDashboardSessionService);

  readonly headingLevel = input<'h1' | 'h2'>('h2');

  protected readonly cityOptions = getPilotCityOptions();
  protected readonly interestOptions = DASHBOARD_INTEREST_OPTIONS;

  protected onPreferredCityChange(event: Event): void {
    const slug = (event.target as HTMLSelectElement).value;
    this.dashboardSession.setPreferredCity(slug);
  }

  protected onToggleInterest(key: DashboardInterestKey): void {
    this.dashboardSession.toggleInterest(key);
  }

  protected onToggleSavedCity(slug: string): void {
    this.dashboardSession.toggleSavedCity(slug);
  }
}

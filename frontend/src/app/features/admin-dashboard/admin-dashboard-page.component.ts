import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ADMIN_DEMO_BANNER_TEXT, AdminSectionKey } from './admin-dashboard.data';
import { AdminDashboardSessionService } from './admin-dashboard-session.service';
import { AdminAnalyticsComponent } from './components/admin-analytics.component';
import { AdminBudgetDataComponent } from './components/admin-budget-data.component';
import { AdminCitiesComponent } from './components/admin-cities.component';
import { AdminConfirmDialogComponent } from './components/admin-confirm-dialog.component';
import { AdminOverviewComponent } from './components/admin-overview.component';
import { AdminReportsComponent } from './components/admin-reports.component';
import { AdminServicesComponent } from './components/admin-services.component';
import { AdminSettingsComponent } from './components/admin-settings.component';
import { AdminUsersComponent } from './components/admin-users.component';
import { AdminVerificationComponent } from './components/admin-verification.component';

@Component({
  selector: 'app-admin-dashboard-page',
  imports: [
    AdminOverviewComponent,
    AdminCitiesComponent,
    AdminServicesComponent,
    AdminVerificationComponent,
    AdminUsersComponent,
    AdminReportsComponent,
    AdminBudgetDataComponent,
    AdminAnalyticsComponent,
    AdminSettingsComponent,
    AdminConfirmDialogComponent,
  ],
  templateUrl: './admin-dashboard-page.component.html',
  styleUrl: './admin-dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPageComponent {
  readonly sectionKey = input<AdminSectionKey>('overview');

  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly demoBannerText = ADMIN_DEMO_BANNER_TEXT;

  protected onConfirmDialog(): void {
    const req = this.adminSession.confirmRequest();
    this.adminSession.closeConfirm();
    req?.onConfirm();
  }
}

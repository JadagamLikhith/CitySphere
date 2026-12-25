import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui';
import { ADMIN_REGISTRATION_TREND, computeCityListingChart } from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-overview',
  imports: [RouterLink, ButtonComponent],
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminOverviewComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly registrationTrend = ADMIN_REGISTRATION_TREND;

  protected readonly cityDistribution = computed(() =>
    computeCityListingChart(this.adminSession.services()),
  );

  protected readonly metrics = computed(() => [
    {
      label: 'Pilot cities',
      value: String(this.adminSession.cities().length),
      hint: 'Canonical Andhra Pradesh pilot',
    },
    {
      label: 'Sample listings',
      value: String(this.adminSession.services().length),
      hint: 'Linked to /places/:slug previews',
    },
    {
      label: 'Sample verified',
      value: String(this.adminSession.verifiedServiceCount()),
      hint: 'Workflow status only (demo)',
    },
    {
      label: 'Pending verification',
      value: String(this.adminSession.pendingVerificationCount()),
      hint: 'Fictional review queue items',
    },
    {
      label: 'Open reports',
      value: String(this.adminSession.openReportCount()),
      hint: 'Illustrative moderation queue',
    },
    {
      label: 'Sample accounts',
      value: String(this.adminSession.users().length),
      hint: 'Fictional user directory rows',
    },
  ]);

  protected readonly recentActivity = computed(() => this.adminSession.auditLog().slice(0, 4));

  protected onExportSnapshot(): void {
    this.adminSession.announce(
      'Snapshot export is simulated in this UI prototype. Connect to the Node.js backend to download real reports.',
    );
  }
}

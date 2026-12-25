import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  ADMIN_ANALYTICS_PERIOD_OPTIONS,
  ADMIN_POPULAR_SEARCHES,
  AdminAnalyticsPeriod,
  computeAnalyticsData,
} from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-analytics',
  templateUrl: './admin-analytics.component.html',
  styleUrl: './admin-analytics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminAnalyticsComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly periodOptions = ADMIN_ANALYTICS_PERIOD_OPTIONS;
  protected readonly popularSearches = ADMIN_POPULAR_SEARCHES;
  protected readonly period = signal<AdminAnalyticsPeriod>('jan-2026');

  protected readonly analytics = computed(() => computeAnalyticsData(this.period()));

  protected readonly verificationBars = computed(() => {
    const total = Math.max(1, this.adminSession.services().length);
    const verified = this.adminSession.verifiedServiceCount();
    const pending = this.adminSession.services().filter((s) => s.status === 'pending').length;
    const draft = total - verified - pending;
    return [
      {
        label: 'Verified (sample)',
        value: verified,
        percent: Math.round((verified / total) * 100),
      },
      { label: 'Pending review', value: pending, percent: Math.round((pending / total) * 100) },
      { label: 'Draft', value: draft, percent: Math.round((draft / total) * 100) },
    ];
  });

  protected readonly reportBars = computed(() => {
    const total = Math.max(1, this.adminSession.reports().length);
    const resolved = this.adminSession.reports().filter((r) => r.status === 'resolved').length;
    const open = total - resolved;
    return [
      { label: 'Resolved', value: resolved, percent: Math.round((resolved / total) * 100) },
      { label: 'Open / in review', value: open, percent: Math.round((open / total) * 100) },
    ];
  });

  protected onPeriodChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    if (val === 'q4-2025' || val === 'last-6m') {
      this.period.set(val);
      return;
    }
    this.period.set('jan-2026');
  }
}

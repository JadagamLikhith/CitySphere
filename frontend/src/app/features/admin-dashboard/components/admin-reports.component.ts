import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BadgeComponent, ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import { AdminReportRecord, AdminReportStatus } from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-reports',
  imports: [FormsModule, RouterLink, BadgeComponent, ButtonComponent, EmptyStateComponent],
  templateUrl: './admin-reports.component.html',
  styleUrl: './admin-reports.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminReportsComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<'all' | AdminReportStatus>('all');
  protected readonly selectedId = signal<string>(this.adminSession.reports()[0]?.id ?? '');
  protected readonly draftStatus = signal<AdminReportStatus>('open');
  protected readonly draftNote = signal('');

  protected readonly filteredReports = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.adminSession.reports().filter((r) => {
      const okStatus = status === 'all' || r.status === status;
      const okQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.listingName.toLowerCase().includes(q) ||
        r.issueType.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  });

  protected readonly selectedReport = computed<AdminReportRecord | null>(() => {
    const id = this.selectedId();
    return (
      this.adminSession.reports().find((r) => r.id === id) ?? this.adminSession.reports()[0] ?? null
    );
  });

  constructor() {
    const first = this.selectedReport();
    if (first) {
      this.draftStatus.set(first.status);
      this.draftNote.set(first.adminNote);
    }
  }

  protected onSelectReport(report: AdminReportRecord): void {
    this.selectedId.set(report.id);
    this.draftStatus.set(report.status);
    this.draftNote.set(report.adminNote);
  }

  protected onStatusFilterChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(
      val === 'open' || val === 'in-review' || val === 'resolved' ? val : 'all',
    );
  }

  protected onDraftStatusChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.draftStatus.set(val === 'in-review' || val === 'resolved' ? val : 'open');
  }

  protected onSaveUpdate(): void {
    const report = this.selectedReport();
    if (!report) {
      return;
    }
    const nextStatus = this.draftStatus();
    this.adminSession.openConfirm({
      title: `Save update for ${report.id}?`,
      description: `Set fictional report "${report.issueType}" on ${report.listingName} to "${nextStatus}" in this preview session.`,
      confirmLabel: 'Save update',
      confirmVariant: 'primary',
      onConfirm: () => this.adminSession.updateReport(report.id, nextStatus, this.draftNote()),
    });
  }

  protected onRulesNotice(): void {
    this.adminSession.announce(
      'Demo triage rules: review sample listing accuracy notes and record a clear resolution summary before closing.',
    );
  }
}

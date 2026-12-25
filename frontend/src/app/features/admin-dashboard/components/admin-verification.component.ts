import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BadgeComponent,
  ButtonComponent,
  CheckboxComponent,
  EmptyStateComponent,
} from '../../../shared/ui';
import { AdminVerificationRecord, AdminVerificationStatus } from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-verification',
  imports: [FormsModule, BadgeComponent, ButtonComponent, CheckboxComponent, EmptyStateComponent],
  templateUrl: './admin-verification.component.html',
  styleUrl: './admin-verification.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminVerificationComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<'all' | AdminVerificationStatus>('all');
  protected readonly selectedId = signal<string>(
    this.adminSession.verificationQueue()[0]?.id ?? '',
  );
  protected readonly draftNameMatch = signal(true);
  protected readonly draftAddressMatch = signal(true);
  protected readonly draftNote = signal('');

  protected readonly filteredQueue = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.adminSession.verificationQueue().filter((item) => {
      const okStatus = status === 'all' || item.queueStatus === status;
      const okQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.placeName.toLowerCase().includes(q) ||
        item.cityName.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  });

  protected readonly selectedItem = computed<AdminVerificationRecord | null>(() => {
    const id = this.selectedId();
    return (
      this.adminSession.verificationQueue().find((item) => item.id === id) ??
      this.adminSession.verificationQueue()[0] ??
      null
    );
  });

  constructor() {
    const first = this.selectedItem();
    if (first) {
      this.loadDraft(first);
    }
  }

  private loadDraft(item: AdminVerificationRecord): void {
    this.draftNameMatch.set(item.checklistNameMatch);
    this.draftAddressMatch.set(item.checklistAddressMatch);
    this.draftNote.set(item.adminNote);
  }

  protected onSelectItem(item: AdminVerificationRecord): void {
    this.selectedId.set(item.id);
    this.loadDraft(item);
  }

  protected onStatusFilterChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    const valid: readonly AdminVerificationStatus[] = [
      'pending',
      'in-review',
      'awaiting-info',
      'approved',
      'rejected',
    ];
    this.statusFilter.set(
      valid.includes(val as AdminVerificationStatus) ? (val as AdminVerificationStatus) : 'all',
    );
  }

  protected badgeVariant(
    status: AdminVerificationStatus,
  ): 'success' | 'warning' | 'danger' | 'neutral' {
    if (status === 'approved') {
      return 'success';
    }
    if (status === 'rejected') {
      return 'danger';
    }
    return 'warning';
  }

  protected onDecide(decision: AdminVerificationStatus): void {
    const item = this.selectedItem();
    if (!item) {
      return;
    }
    const labelMap: Record<AdminVerificationStatus, string> = {
      approved: 'Approve',
      rejected: 'Reject',
      'awaiting-info': 'Request info',
      'in-review': 'Mark in review',
      pending: 'Move to pending',
    };
    this.adminSession.openConfirm({
      title: `${labelMap[decision]} ${item.id}?`,
      description: `Apply "${decision}" to sample request "${item.placeName}" (${item.cityName}) and append an entry to the session audit log.`,
      confirmLabel: labelMap[decision],
      confirmVariant: decision === 'rejected' ? 'danger' : 'primary',
      onConfirm: () =>
        this.adminSession.decideVerification(
          item.id,
          decision,
          this.draftNote(),
          this.draftNameMatch(),
          this.draftAddressMatch(),
        ),
    });
  }

  protected onPolicyNotice(): void {
    this.adminSession.announce(
      'Demo verification policy: review business name and address evidence before approving sample listings. No real documents are stored.',
    );
  }
}

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BadgeComponent, ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import { AdminUserRecord, AdminUserStatus } from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule, BadgeComponent, ButtonComponent, EmptyStateComponent],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsersComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<'all' | AdminUserStatus>('all');
  protected readonly selectedId = signal<string>(this.adminSession.users()[0]?.id ?? '');

  protected readonly filteredUsers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.adminSession.users().filter((u) => {
      const okStatus = status === 'all' || u.status === status;
      const okQuery =
        !q ||
        u.id.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        u.cityName.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  });

  protected readonly selectedUser = computed<AdminUserRecord | null>(() => {
    const id = this.selectedId();
    return this.adminSession.users().find((u) => u.id === id) ?? null;
  });

  protected onStatusFilterChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(
      val === 'active' || val === 'flagged' || val === 'suspended' ? val : 'all',
    );
  }

  protected onToggleSuspend(user: AdminUserRecord): void {
    const next: AdminUserStatus = user.status === 'suspended' ? 'active' : 'suspended';
    this.adminSession.openConfirm({
      title: `${next === 'suspended' ? 'Suspend' : 'Restore'} ${user.fullName}?`,
      description: `Change fictional account ${user.id} to "${next}" status for this preview session only.`,
      confirmLabel: next === 'suspended' ? 'Suspend account' : 'Restore account',
      confirmVariant: next === 'suspended' ? 'danger' : 'primary',
      onConfirm: () => this.adminSession.updateUserStatus(user.id, next),
    });
  }

  protected onExportNotice(): void {
    this.adminSession.announce(
      'CSV export is disabled in this UI prototype. Fictional sample accounts cannot be exported.',
    );
  }
}

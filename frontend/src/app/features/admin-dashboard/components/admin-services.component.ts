import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ServiceCategorySlug } from '../../../core/api/models/service.models';
import { BadgeComponent, ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import {
  ADMIN_CATEGORY_FILTER_OPTIONS,
  AdminListingStatus,
  AdminServiceRecord,
} from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-services',
  imports: [FormsModule, RouterLink, BadgeComponent, ButtonComponent, EmptyStateComponent],
  templateUrl: './admin-services.component.html',
  styleUrl: './admin-services.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminServicesComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);
  protected readonly categories = ADMIN_CATEGORY_FILTER_OPTIONS;

  protected readonly searchQuery = signal('');
  protected readonly selectedCategory = signal<'all' | ServiceCategorySlug>('all');
  protected readonly statusFilter = signal<'all' | AdminListingStatus>('all');
  protected readonly selectedId = signal<string | null>(
    this.adminSession.services()[0]?.id ?? null,
  );

  protected readonly filteredServices = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.statusFilter();
    return this.adminSession.services().filter((item) => {
      const okCat = cat === 'all' || item.category === cat;
      const okStatus = status === 'all' || item.status === status;
      const okQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.cityName.toLowerCase().includes(q);
      return okCat && okStatus && okQuery;
    });
  });

  protected readonly selectedService = computed<AdminServiceRecord | null>(() => {
    const id = this.selectedId();
    return this.adminSession.services().find((s) => s.id === id) ?? null;
  });

  protected onStatusFilterChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(val === 'verified' || val === 'pending' || val === 'draft' ? val : 'all');
  }

  protected onMarkStatus(item: AdminServiceRecord, next: AdminListingStatus): void {
    this.adminSession.openConfirm({
      title: `Set ${item.id} as ${next}?`,
      description: `Update sample listing "${item.name}" to ${next} status in this preview session.`,
      confirmLabel: `Mark ${next}`,
      confirmVariant: 'primary',
      onConfirm: () => this.adminSession.updateServiceStatus(item.id, next),
    });
  }

  protected onAddListingNotice(): void {
    this.adminSession.announce(
      'Creating new service listings is disabled in this UI prototype. Existing entries link to Services Directory sample records.',
    );
  }
}

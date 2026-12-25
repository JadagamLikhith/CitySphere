import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BadgeComponent, ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import { AdminCityRecord, AdminCityStatus } from '../admin-dashboard.data';
import { AdminDashboardSessionService } from '../admin-dashboard-session.service';

@Component({
  selector: 'app-admin-cities',
  imports: [FormsModule, BadgeComponent, ButtonComponent, EmptyStateComponent],
  templateUrl: './admin-cities.component.html',
  styleUrl: './admin-cities.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminCitiesComponent {
  protected readonly adminSession = inject(AdminDashboardSessionService);

  protected readonly searchQuery = signal('');
  protected readonly districtFilter = signal('all');
  protected readonly sortOrder = signal<'name-asc' | 'listings-desc'>('name-asc');
  protected readonly selectedSlug = signal<string>('vijayawada');

  protected readonly draftName = signal('Vijayawada');
  protected readonly draftDistrict = signal('NTR district');
  protected readonly draftTags = signal('Riverfront · Culture');
  protected readonly draftDescription = signal('Riverside energy. Everyday opportunity.');
  protected readonly draftStatus = signal<AdminCityStatus>('published');

  protected readonly filteredCities = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const district = this.districtFilter();
    const list = this.adminSession.cities().filter((city) => {
      const matchesDistrict = district === 'all' || city.districtKey === district;
      const matchesQuery =
        !q ||
        city.name.toLowerCase().includes(q) ||
        city.district.toLowerCase().includes(q) ||
        city.localityNames.toLowerCase().includes(q);
      return matchesDistrict && matchesQuery;
    });
    return [...list].sort((a, b) =>
      this.sortOrder() === 'listings-desc'
        ? b.sampleListingCount - a.sampleListingCount
        : a.name.localeCompare(b.name),
    );
  });

  protected readonly selectedCity = computed<AdminCityRecord | null>(() => {
    const list = this.adminSession.cities();
    return list.find((c) => c.slug === this.selectedSlug()) ?? list[0] ?? null;
  });

  constructor() {
    const first = this.selectedCity();
    if (first) {
      this.loadDraft(first);
    }
  }

  private loadDraft(city: AdminCityRecord): void {
    this.draftName.set(city.name);
    this.draftDistrict.set(city.district);
    this.draftTags.set(city.tagsLabel);
    this.draftDescription.set(city.description);
    this.draftStatus.set(city.status);
  }

  protected onSelectCity(city: AdminCityRecord): void {
    this.selectedSlug.set(city.slug);
    this.loadDraft(city);
  }

  protected onDistrictChange(event: Event): void {
    this.districtFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.sortOrder.set(value === 'listings-desc' ? 'listings-desc' : 'name-asc');
  }

  protected onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.draftStatus.set(value === 'draft' ? 'draft' : 'published');
  }

  protected onCancelEdit(): void {
    const city = this.selectedCity();
    if (city) {
      this.loadDraft(city);
      this.adminSession.announce(`Reverted unsaved edits for ${city.name}.`);
    }
  }

  protected onSaveCity(): void {
    const city = this.selectedCity();
    if (!city) {
      return;
    }
    this.adminSession.updateCity(city.slug, {
      name: this.draftName(),
      district: this.draftDistrict(),
      tagsLabel: this.draftTags(),
      description: this.draftDescription(),
      status: this.draftStatus(),
    });
  }

  protected onAddCityNotice(): void {
    this.adminSession.announce(
      'Adding new cities is disabled in this UI prototype. Only the 4 canonical pilot cities are editable in memory.',
    );
  }
}

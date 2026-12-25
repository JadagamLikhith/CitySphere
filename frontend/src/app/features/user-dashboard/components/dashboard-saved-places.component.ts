import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent, EmptyStateComponent } from '../../../shared/ui';
import { DASHBOARD_SAVED_CATEGORY_OPTIONS, SavedPlaceCategoryKey } from '../user-dashboard.data';
import { UserDashboardSessionService } from '../user-dashboard-session.service';

@Component({
  selector: 'app-dashboard-saved-places',
  imports: [RouterLink, ButtonComponent, EmptyStateComponent],
  templateUrl: './dashboard-saved-places.component.html',
  styleUrl: './dashboard-saved-places.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSavedPlacesComponent {
  protected readonly dashboardSession = inject(UserDashboardSessionService);

  readonly selectedCategory = input<SavedPlaceCategoryKey>('all');
  readonly headingLevel = input<'h1' | 'h2'>('h2');
  readonly categoryChange = output<SavedPlaceCategoryKey>();

  protected readonly filterPills = computed(() => {
    const all = this.dashboardSession.savedPlaces();
    return DASHBOARD_SAVED_CATEGORY_OPTIONS.map((opt) => ({
      ...opt,
      count:
        opt.key === 'all' ? all.length : all.filter((item) => item.category === opt.key).length,
    }));
  });

  protected readonly filteredPlaces = computed(() => {
    const key = this.selectedCategory();
    const all = this.dashboardSession.savedPlaces();
    return key === 'all' ? all : all.filter((item) => item.category === key);
  });

  protected onRemovePlace(slug: string): void {
    this.dashboardSession.removeSavedPlace(slug);
  }

  protected onRestoreSamples(): void {
    this.dashboardSession.restoreSampleSavedPlaces();
    this.categoryChange.emit('all');
  }
}

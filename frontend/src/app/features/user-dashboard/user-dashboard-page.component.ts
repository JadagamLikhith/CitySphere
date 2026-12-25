import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { DashboardActivityListComponent } from './components/dashboard-activity-list.component';
import { DashboardBudgetPlansComponent } from './components/dashboard-budget-plans.component';
import { DashboardProfileCardComponent } from './components/dashboard-profile-card.component';
import { DashboardSavedCitiesComponent } from './components/dashboard-saved-cities.component';
import { DashboardSavedPlacesComponent } from './components/dashboard-saved-places.component';
import { DashboardSettingsPanelComponent } from './components/dashboard-settings-panel.component';
import { SavedPlaceCategoryKey, isValidSavedPlaceCategory } from './user-dashboard.data';

export type UserDashboardSectionKey =
  'profile' | 'saved-places' | 'saved-cities' | 'budget-plans' | 'activity' | 'settings';

@Component({
  selector: 'app-user-dashboard-page',
  imports: [
    DashboardProfileCardComponent,
    DashboardSavedPlacesComponent,
    DashboardSavedCitiesComponent,
    DashboardBudgetPlansComponent,
    DashboardActivityListComponent,
    DashboardSettingsPanelComponent,
  ],
  templateUrl: './user-dashboard-page.component.html',
  styleUrl: './user-dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly sectionKey = input<UserDashboardSectionKey>('profile');
  protected readonly selectedCategory = signal<SavedPlaceCategoryKey>('all');

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const cat = params.get('category');
      this.selectedCategory.set(isValidSavedPlaceCategory(cat) ? cat : 'all');
    });
  }

  protected onCategoryChange(category: SavedPlaceCategoryKey): void {
    this.selectedCategory.set(category);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category === 'all' ? null : category },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}

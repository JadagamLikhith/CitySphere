import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../core/auth/auth-session.service';
import { DashboardActivityListComponent } from './components/dashboard-activity-list.component';
import { DashboardBudgetPlansComponent } from './components/dashboard-budget-plans.component';
import { DashboardProfileCardComponent } from './components/dashboard-profile-card.component';
import { DashboardSavedCitiesComponent } from './components/dashboard-saved-cities.component';
import { DashboardSavedPlacesComponent } from './components/dashboard-saved-places.component';
import { DashboardSettingsPanelComponent } from './components/dashboard-settings-panel.component';
import {
  SavedPlaceCategoryKey,
  buildRecentlyViewedItems,
  buildRecommendedForCity,
  getPilotCityOptions,
  isValidSavedPlaceCategory,
} from './user-dashboard.data';
import { UserDashboardSessionService } from './user-dashboard-session.service';

@Component({
  selector: 'app-user-dashboard-overview',
  imports: [
    RouterLink,
    DashboardProfileCardComponent,
    DashboardSavedPlacesComponent,
    DashboardSavedCitiesComponent,
    DashboardBudgetPlansComponent,
    DashboardActivityListComponent,
    DashboardSettingsPanelComponent,
  ],
  templateUrl: './user-dashboard-overview.component.html',
  styleUrl: './user-dashboard-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardOverviewComponent {
  protected readonly authSession = inject(AuthSessionService);
  protected readonly dashboardSession = inject(UserDashboardSessionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly cityOptions = getPilotCityOptions();
  protected readonly recentlyViewed = buildRecentlyViewedItems();
  protected readonly selectedCategory = signal<SavedPlaceCategoryKey>('all');

  protected readonly firstName = computed(() => {
    const full = this.authSession.user()?.fullName?.trim() || 'Ananya';
    return full.split(/\s+/)[0] || 'Ananya';
  });

  protected readonly recommendedPlaces = computed(() =>
    buildRecommendedForCity(this.dashboardSession.preferredCitySlug()),
  );

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const cat = params.get('category');
      this.selectedCategory.set(isValidSavedPlaceCategory(cat) ? cat : 'all');
    });
  }

  protected onPreferredCityChange(event: Event): void {
    const slug = (event.target as HTMLSelectElement).value;
    this.dashboardSession.setPreferredCity(slug);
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

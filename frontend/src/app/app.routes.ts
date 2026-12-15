import { CanMatchFn, ResolveFn, Routes } from '@angular/router';
import {
  adminPlaceholderMatchGuard,
  authPlaceholderMatchGuard,
  guestPlaceholderMatchGuard,
} from './core/auth/route.guards';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';
import { UserDashboardLayoutComponent } from './layouts/user-dashboard-layout/user-dashboard-layout.component';
import {
  getCanonicalPlaceSummary,
  getPilotCityBySlug,
  isKnownPilotCitySlug,
  isKnownPlaceRouteSlug,
} from './shared/data/cities.data';

const validCitySlugMatchGuard: CanMatchFn = (_route, segments) =>
  isKnownPilotCitySlug(segments[1]?.path);

const validPlaceSlugMatchGuard: CanMatchFn = (_route, segments) =>
  isKnownPlaceRouteSlug(segments[1]?.path);

const cityDetailsTitleResolver: ResolveFn<string> = (route) => {
  const city = getPilotCityBySlug(route.paramMap.get('slug'));
  return city ? `${city.name} — CitySphere` : 'City Details — CitySphere';
};

const placeDetailsTitleResolver: ResolveFn<string> = (route) => {
  const canonical = getCanonicalPlaceSummary(route.paramMap.get('slug'));
  if (canonical) {
    return `${canonical.title} — CitySphere`;
  }
  return 'Sample Service Preview — CitySphere';
};

export const routes: Routes = [
  {
    path: 'auth',
    component: AuthLayoutComponent,
    canMatch: [guestPlaceholderMatchGuard],
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'dashboard',
    component: UserDashboardLayoutComponent,
    canMatch: [authPlaceholderMatchGuard],
    loadChildren: () =>
      import('./features/user-dashboard/user-dashboard.routes').then(
        (m) => m.USER_DASHBOARD_ROUTES,
      ),
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canMatch: [adminPlaceholderMatchGuard],
    loadChildren: () =>
      import('./features/admin-dashboard/admin-dashboard.routes').then(
        (m) => m.ADMIN_DASHBOARD_ROUTES,
      ),
  },
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'CitySphere — Discover Your City',
        data: { showFooter: true },
        loadChildren: () => import('./features/home/home.routes').then((m) => m.HOME_ROUTES),
      },
      {
        path: 'explore',
        title: 'City Explorer — CitySphere',
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/city-explorer/city-explorer.routes').then(
            (m) => m.CITY_EXPLORER_ROUTES,
          ),
      },
      {
        path: 'cities/:slug',
        title: cityDetailsTitleResolver,
        canMatch: [validCitySlugMatchGuard],
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/city-details/city-details.routes').then((m) => m.CITY_DETAILS_ROUTES),
      },
      {
        path: 'services',
        title: 'Services Directory — CitySphere',
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/services-directory/services-directory.routes').then(
            (m) => m.SERVICES_DIRECTORY_ROUTES,
          ),
      },
      {
        path: 'places/:slug',
        title: placeDetailsTitleResolver,
        canMatch: [validPlaceSlugMatchGuard],
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/place-details/place-details.routes').then(
            (m) => m.PLACE_DETAILS_ROUTES,
          ),
      },
      {
        path: 'map',
        title: 'Interactive City Map — CitySphere',
        data: { showFooter: false },
        loadChildren: () =>
          import('./features/city-map/city-map.routes').then((m) => m.CITY_MAP_ROUTES),
      },
      {
        path: 'cost-estimator',
        title: 'City Cost Estimator — CitySphere',
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/cost-estimator/cost-estimator.routes').then(
            (m) => m.COST_ESTIMATOR_ROUTES,
          ),
      },
      {
        path: 'compare',
        title: 'City Comparison — CitySphere',
        data: { showFooter: true },
        loadChildren: () =>
          import('./features/city-comparison/city-comparison.routes').then(
            (m) => m.CITY_COMPARISON_ROUTES,
          ),
      },
      {
        path: 'assistant',
        title: 'AI City Assistant — CitySphere',
        data: { showFooter: false },
        loadChildren: () =>
          import('./features/ai-assistant/ai-assistant.routes').then((m) => m.AI_ASSISTANT_ROUTES),
      },
      {
        path: '**',
        title: 'Page Not Found — CitySphere',
        data: { showFooter: true },
        loadComponent: () =>
          import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];

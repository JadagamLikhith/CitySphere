import { Routes } from '@angular/router';

export const USER_DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'overview',
  },
  {
    path: 'overview',
    title: 'Dashboard — CitySphere',
    loadComponent: () =>
      import('./user-dashboard-overview.component').then((m) => m.UserDashboardOverviewComponent),
  },
  {
    path: 'profile',
    title: 'Profile Information — CitySphere',
    data: { sectionKey: 'profile' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
  {
    path: 'saved-places',
    title: 'Saved Places — CitySphere',
    data: { sectionKey: 'saved-places' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
  {
    path: 'saved-cities',
    title: 'Saved Cities — CitySphere',
    data: { sectionKey: 'saved-cities' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
  {
    path: 'budget-plans',
    title: 'My Budget Plans — CitySphere',
    data: { sectionKey: 'budget-plans' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
  {
    path: 'activity',
    title: 'Recent Activity — CitySphere',
    data: { sectionKey: 'activity' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
  {
    path: 'settings',
    title: 'Account Settings — CitySphere',
    data: { sectionKey: 'settings' },
    loadComponent: () =>
      import('./user-dashboard-page.component').then((m) => m.UserDashboardPageComponent),
  },
];

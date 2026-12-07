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
    data: { sectionTitle: 'Dashboard overview' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'profile',
    title: 'Profile Information — CitySphere',
    data: { sectionTitle: 'Profile information' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'saved-places',
    title: 'Saved Places — CitySphere',
    data: { sectionTitle: 'Saved places' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'saved-cities',
    title: 'Saved Cities — CitySphere',
    data: { sectionTitle: 'Saved cities' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'budget-plans',
    title: 'My Budget Plans — CitySphere',
    data: { sectionTitle: 'My budget plans' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'activity',
    title: 'Recent Activity — CitySphere',
    data: { sectionTitle: 'Recent activity' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
  {
    path: 'settings',
    title: 'Account Settings — CitySphere',
    data: { sectionTitle: 'Account settings' },
    loadComponent: () =>
      import('./user-dashboard-section.component').then((m) => m.UserDashboardSectionComponent),
  },
];

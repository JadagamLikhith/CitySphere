import { Routes } from '@angular/router';

export const ADMIN_DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'overview',
  },
  {
    path: 'overview',
    title: 'Admin Overview — CitySphere',
    data: { sectionKey: 'overview' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'cities',
    title: 'City Management — CitySphere',
    data: { sectionKey: 'cities' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'services',
    title: 'Service Listings — CitySphere',
    data: { sectionKey: 'services' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'verification',
    title: 'Verification — CitySphere',
    data: { sectionKey: 'verification' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'users',
    title: 'User Management — CitySphere',
    data: { sectionKey: 'users' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'reports',
    title: 'User Reports — CitySphere',
    data: { sectionKey: 'reports' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'budget-data',
    title: 'Budget Data — CitySphere',
    data: { sectionKey: 'budget-data' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'analytics',
    title: 'Analytics — CitySphere',
    data: { sectionKey: 'analytics' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'settings',
    title: 'Admin Settings — CitySphere',
    data: { sectionKey: 'settings' },
    loadComponent: () =>
      import('./admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
];

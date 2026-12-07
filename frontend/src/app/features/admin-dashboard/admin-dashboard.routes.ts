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
    data: { sectionCode: '01', sectionTitle: 'Admin overview' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'cities',
    title: 'City Management — CitySphere',
    data: { sectionCode: '02', sectionTitle: 'City management' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'services',
    title: 'Service Listings — CitySphere',
    data: { sectionCode: '03', sectionTitle: 'Service listings' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'verification',
    title: 'Verification — CitySphere',
    data: { sectionCode: '04', sectionTitle: 'Verification management' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'users',
    title: 'User Management — CitySphere',
    data: { sectionCode: '05', sectionTitle: 'User management' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'reports',
    title: 'User Reports — CitySphere',
    data: { sectionCode: '06', sectionTitle: 'User reports' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'budget-data',
    title: 'Budget Data — CitySphere',
    data: { sectionCode: '07', sectionTitle: 'Budget data management' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'analytics',
    title: 'Analytics — CitySphere',
    data: { sectionCode: '08', sectionTitle: 'Analytics' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
  {
    path: 'settings',
    title: 'Admin Settings — CitySphere',
    data: { sectionCode: '09', sectionTitle: 'Admin settings' },
    loadComponent: () =>
      import('./admin-dashboard-section.component').then((m) => m.AdminDashboardSectionComponent),
  },
];

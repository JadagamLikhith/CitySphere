import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    title: 'Login — CitySphere',
    loadComponent: () => import('./login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Create Account — CitySphere',
    data: {
      screenLabel: 'Screen 10 · Registration (Prototype)',
      title: 'Create your CitySphere account',
      description: 'Route shell ready for Phase 5 form implementation.',
      backLink: '/auth/login',
      backLabel: 'Back to login',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
  {
    path: 'forgot-password',
    title: 'Forgot Password — CitySphere',
    data: {
      screenLabel: 'Screen 10 · Password Recovery (Prototype)',
      title: 'Reset your password',
      description: 'Route shell ready for Phase 5 form implementation.',
      backLink: '/auth/login',
      backLabel: 'Back to login',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

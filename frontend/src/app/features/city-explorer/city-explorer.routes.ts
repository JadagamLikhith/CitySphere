import { Routes } from '@angular/router';

export const CITY_EXPLORER_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 02 · City Explorer',
      title: 'City Explorer',
      description: 'Route shell ready for Phase 4 implementation.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

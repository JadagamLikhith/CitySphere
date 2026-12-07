import { Routes } from '@angular/router';

export const CITY_COMPARISON_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 08 · City Comparison',
      title: 'City Comparison',
      description: 'Route shell ready for Phase 4 implementation.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

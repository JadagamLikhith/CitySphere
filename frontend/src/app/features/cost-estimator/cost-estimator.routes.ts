import { Routes } from '@angular/router';

export const COST_ESTIMATOR_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 07 · City Cost Estimator',
      title: 'City Cost Estimator',
      description: 'Route shell ready for Phase 4 implementation.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

import { Routes } from '@angular/router';

export const SERVICES_DIRECTORY_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 04 · Services Directory',
      title: 'Services Directory',
      description: 'Route shell ready for Phase 4 implementation.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

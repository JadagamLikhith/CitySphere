import { Routes } from '@angular/router';

export const CITY_MAP_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 06 · Interactive City Map',
      title: 'Interactive City Map',
      description: 'Full-viewport workspace route shell (footer hidden). Ready for Phase 4.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

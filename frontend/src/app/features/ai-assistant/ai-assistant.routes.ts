import { Routes } from '@angular/router';

export const AI_ASSISTANT_ROUTES: Routes = [
  {
    path: '',
    data: {
      screenLabel: 'Screen 09 · AI City Assistant',
      title: 'AI City Assistant',
      description: 'Full-viewport workspace route shell (footer hidden). Ready for Phase 4.',
    },
    loadComponent: () =>
      import('../../shared/components/route-placeholder/route-placeholder.component').then(
        (m) => m.RoutePlaceholderComponent,
      ),
  },
];

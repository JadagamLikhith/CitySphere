import { Routes } from '@angular/router';

export const SERVICES_DIRECTORY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./services-directory.component').then((m) => m.ServicesDirectoryComponent),
  },
];

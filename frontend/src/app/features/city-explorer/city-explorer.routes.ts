import { Routes } from '@angular/router';

export const CITY_EXPLORER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./city-explorer.component').then((m) => m.CityExplorerComponent),
  },
];

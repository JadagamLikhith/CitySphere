import { Routes } from '@angular/router';

export const CITY_COMPARISON_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./city-comparison.component').then((m) => m.CityComparisonComponent),
  },
];

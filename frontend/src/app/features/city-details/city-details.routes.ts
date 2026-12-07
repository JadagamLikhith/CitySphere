import { Routes } from '@angular/router';

export const CITY_DETAILS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./city-details.component').then((m) => m.CityDetailsComponent),
  },
];

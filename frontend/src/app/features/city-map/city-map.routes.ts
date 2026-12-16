import { Routes } from '@angular/router';

export const CITY_MAP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./city-map.component').then((m) => m.CityMapComponent),
  },
];

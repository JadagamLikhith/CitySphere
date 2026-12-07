import { Routes } from '@angular/router';

export const PLACE_DETAILS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./place-details.component').then((m) => m.PlaceDetailsComponent),
  },
];

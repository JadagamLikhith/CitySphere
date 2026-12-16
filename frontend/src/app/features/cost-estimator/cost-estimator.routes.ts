import { Routes } from '@angular/router';

export const COST_ESTIMATOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./cost-estimator.component').then((m) => m.CostEstimatorComponent),
  },
];

import { Routes } from '@angular/router';
import {
  AUTH_SHOWCASE_FORGOT,
  AUTH_SHOWCASE_LOGIN,
  AUTH_SHOWCASE_REGISTER,
} from './auth-forms.data';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    title: 'Login — CitySphere',
    data: { authShowcase: AUTH_SHOWCASE_LOGIN },
    loadComponent: () => import('./login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Create Account — CitySphere',
    data: { authShowcase: AUTH_SHOWCASE_REGISTER },
    loadComponent: () => import('./register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'forgot-password',
    title: 'Forgot Password — CitySphere',
    data: { authShowcase: AUTH_SHOWCASE_FORGOT },
    loadComponent: () =>
      import('./forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
];

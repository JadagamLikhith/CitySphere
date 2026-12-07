import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router, UrlSegment, UrlTree } from '@angular/router';
import { PlatformService } from '../platform/platform.service';
import { AuthSessionService } from './auth-session.service';

function buildReturnUrl(segments: readonly UrlSegment[]): string {
  const path = segments.map((segment) => segment.path).join('/');
  return path ? `/${path}` : '/';
}

function evaluateAuthGuard(returnUrl: string): boolean | UrlTree {
  const session = inject(AuthSessionService);
  const router = inject(Router);

  if (session.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl },
  });
}

function evaluateAdminGuard(returnUrl: string): boolean | UrlTree {
  const session = inject(AuthSessionService);
  const router = inject(Router);

  if (!session.isAuthenticated()) {
    return router.createUrlTree(['/auth/login'], {
      queryParams: { returnUrl },
    });
  }

  if (session.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/dashboard']);
}

function evaluateGuestGuard(): boolean | UrlTree {
  const session = inject(AuthSessionService);
  const router = inject(Router);

  if (!session.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([session.isAdmin() ? '/admin' : '/dashboard']);
}

/**
 * Placeholder route guards backed by demo-only AuthSessionService state.
 * Real access control must be enforced on the future Node.js backend.
 */
export const authPlaceholderGuard: CanActivateFn = (_route, state) => evaluateAuthGuard(state.url);

export const authPlaceholderMatchGuard: CanMatchFn = (_route, segments) => {
  const platform = inject(PlatformService);
  if (!platform.isBrowser) {
    return false;
  }
  return evaluateAuthGuard(buildReturnUrl(segments));
};

export const adminPlaceholderGuard: CanActivateFn = (_route, state) =>
  evaluateAdminGuard(state.url);

export const adminPlaceholderMatchGuard: CanMatchFn = (_route, segments) => {
  const platform = inject(PlatformService);
  if (!platform.isBrowser) {
    return false;
  }
  return evaluateAdminGuard(buildReturnUrl(segments));
};

export const guestPlaceholderGuard: CanActivateFn = () => evaluateGuestGuard();

export const guestPlaceholderMatchGuard: CanMatchFn = () => evaluateGuestGuard();

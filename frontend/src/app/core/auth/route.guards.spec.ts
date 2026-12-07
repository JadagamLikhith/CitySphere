import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  PartialMatchRouteSnapshot,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { AuthSessionService } from './auth-session.service';
import {
  adminPlaceholderGuard,
  adminPlaceholderMatchGuard,
  authPlaceholderGuard,
  authPlaceholderMatchGuard,
  guestPlaceholderGuard,
  guestPlaceholderMatchGuard,
} from './route.guards';

describe('Prototype auth & match placeholder route guards', () => {
  let session: AuthSessionService;
  let router: Router;
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyConfigRoute = {} as Route;
  const dummyPartialSnapshot = {} as PartialMatchRouteSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    session = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
    session.clearSession();
  });

  it('authPlaceholderGuard and authPlaceholderMatchGuard redirect guests to /auth/login with returnUrl', () => {
    const activateResult = TestBed.runInInjectionContext(() =>
      authPlaceholderGuard(dummyRoute, { url: '/dashboard/saved-places' } as RouterStateSnapshot),
    );
    expect(activateResult instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(activateResult as UrlTree)).toBe(
      '/auth/login?returnUrl=%2Fdashboard%2Fsaved-places',
    );

    const matchResult = TestBed.runInInjectionContext(() =>
      authPlaceholderMatchGuard(
        dummyConfigRoute,
        [new UrlSegment('dashboard', {}), new UrlSegment('saved-places', {})],
        dummyPartialSnapshot,
      ),
    );
    expect(matchResult instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(matchResult as UrlTree)).toBe(
      '/auth/login?returnUrl=%2Fdashboard%2Fsaved-places',
    );
  });

  it('authPlaceholderGuard allows authenticated demo user and admin', () => {
    session.enterDemoUserSession();
    expect(
      TestBed.runInInjectionContext(() =>
        authPlaceholderGuard(dummyRoute, { url: '/dashboard' } as RouterStateSnapshot),
      ),
    ).toBe(true);

    session.enterDemoAdminSession();
    expect(
      TestBed.runInInjectionContext(() =>
        authPlaceholderMatchGuard(
          dummyConfigRoute,
          [new UrlSegment('dashboard', {})],
          dummyPartialSnapshot,
        ),
      ),
    ).toBe(true);
  });

  it('adminPlaceholderGuard and adminPlaceholderMatchGuard enforce admin role', () => {
    const guestResult = TestBed.runInInjectionContext(() =>
      adminPlaceholderGuard(dummyRoute, { url: '/admin/cities' } as RouterStateSnapshot),
    );
    expect(router.serializeUrl(guestResult as UrlTree)).toBe(
      '/auth/login?returnUrl=%2Fadmin%2Fcities',
    );

    session.enterDemoUserSession();
    const userMatchResult = TestBed.runInInjectionContext(() =>
      adminPlaceholderMatchGuard(
        dummyConfigRoute,
        [new UrlSegment('admin', {}), new UrlSegment('cities', {})],
        dummyPartialSnapshot,
      ),
    );
    expect(router.serializeUrl(userMatchResult as UrlTree)).toBe('/dashboard');

    session.enterDemoAdminSession();
    expect(
      TestBed.runInInjectionContext(() =>
        adminPlaceholderMatchGuard(
          dummyConfigRoute,
          [new UrlSegment('admin', {}), new UrlSegment('cities', {})],
          dummyPartialSnapshot,
        ),
      ),
    ).toBe(true);
  });

  it('guestPlaceholderGuard and guestPlaceholderMatchGuard redirect authenticated sessions', () => {
    expect(
      TestBed.runInInjectionContext(() =>
        guestPlaceholderGuard(dummyRoute, { url: '/auth/login' } as RouterStateSnapshot),
      ),
    ).toBe(true);

    session.enterDemoUserSession();
    const userResult = TestBed.runInInjectionContext(() =>
      guestPlaceholderMatchGuard(
        dummyConfigRoute,
        [new UrlSegment('auth', {}), new UrlSegment('login', {})],
        dummyPartialSnapshot,
      ),
    );
    expect(router.serializeUrl(userResult as UrlTree)).toBe('/dashboard');

    session.enterDemoAdminSession();
    const adminResult = TestBed.runInInjectionContext(() =>
      guestPlaceholderGuard(dummyRoute, { url: '/auth/login' } as RouterStateSnapshot),
    );
    expect(router.serializeUrl(adminResult as UrlTree)).toBe('/admin');
  });
});

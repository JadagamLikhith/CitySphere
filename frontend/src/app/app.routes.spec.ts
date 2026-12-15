import { TestBed } from '@angular/core/testing';
import { Route, Router, Routes, provideRouter } from '@angular/router';
import { RenderMode } from '@angular/ssr';
import { routes } from './app.routes';
import { serverRoutes } from './app.routes.server';
import { AuthSessionService } from './core/auth/auth-session.service';

async function collectClientRoutePaths(routeList: Routes, parentPath = ''): Promise<string[]> {
  const paths: string[] = [];

  for (const route of routeList) {
    const segment = route.path ?? '';
    if (segment === '**') {
      continue;
    }

    const fullPath = [parentPath, segment].filter(Boolean).join('/');
    if (route.component || route.loadComponent || route.redirectTo !== undefined) {
      paths.push(fullPath);
    }

    if (route.children) {
      paths.push(...(await collectClientRoutePaths(route.children, fullPath)));
    }

    if (route.loadChildren) {
      const loaded = await route.loadChildren();
      if (Array.isArray(loaded)) {
        paths.push(...(await collectClientRoutePaths(loaded, fullPath)));
      }
    }
  }

  return Array.from(new Set(paths));
}

function matchesServerPattern(clientPath: string, serverPattern: string): boolean {
  if (serverPattern === clientPath) {
    return true;
  }
  if (serverPattern.endsWith('/**')) {
    const prefix = serverPattern.slice(0, -3);
    return clientPath === prefix || clientPath.startsWith(`${prefix}/`);
  }
  return false;
}

describe('CitySphere routing & SSR route configuration', () => {
  let router: Router;
  let session: AuthSessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    router = TestBed.inject(Router);
    session = TestBed.inject(AuthSessionService);
    session.clearSession();
  });

  it('resolves all public routes, nested auth routes, and unknown fallback', async () => {
    for (const url of [
      '/',
      '/explore',
      '/cities/vijayawada',
      '/cities/visakhapatnam',
      '/cities/guntur',
      '/cities/tirupati',
      '/cities/unknown-city',
      '/services',
      '/places/prakasam-barrage',
      '/places/vijayawada-hospitals-sample',
      '/places/unknown-place',
      '/map',
      '/cost-estimator',
      '/compare',
      '/assistant',
      '/auth/login',
      '/auth/register',
      '/auth/forgot-password',
      '/unknown-city-path',
    ]) {
      const navigated = await router.navigateByUrl(url);
      expect(navigated).toBe(true);
      expect(router.url).toBe(url);
    }
  });

  it('redirects unauthenticated /dashboard and /admin access via canMatch before loading lazy modules', async () => {
    expect(await router.navigateByUrl('/dashboard/saved-places')).toBe(true);
    expect(router.url).toBe('/auth/login?returnUrl=%2Fdashboard%2Fsaved-places');

    expect(await router.navigateByUrl('/admin/verification')).toBe(true);
    expect(router.url).toBe('/auth/login?returnUrl=%2Fadmin%2Fverification');
  });

  it('navigates nested /dashboard and /admin routes when demo session is active', async () => {
    session.enterDemoUserSession();
    expect(await router.navigateByUrl('/dashboard/saved-places')).toBe(true);
    expect(router.url).toBe('/dashboard/saved-places');

    session.enterDemoAdminSession();
    expect(await router.navigateByUrl('/admin/verification')).toBe(true);
    expect(router.url).toBe('/admin/verification');
  });

  it('matches every registered client route to an explicit non-fallback server route', async () => {
    const clientPaths = await collectClientRoutePaths(routes);
    const nonFallbackServerRoutes = serverRoutes.filter((r) => r.path !== '**');

    expect(clientPaths.length).toBeGreaterThan(20);
    for (const clientPath of clientPaths) {
      const matched = nonFallbackServerRoutes.find((sr) =>
        matchesServerPattern(clientPath, sr.path),
      );
      expect(matched, `Missing server route coverage for '${clientPath}'`).toBeDefined();
    }
  });

  it('configures SSR on /map, /assistant, /auth and Client mode on /dashboard and /admin plus 404 fallback', () => {
    const modeByPath = new Map(serverRoutes.map((r) => [r.path, r]));

    expect(modeByPath.get('')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('explore')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('cities/:slug')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('places/:slug')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('map')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('assistant')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('auth/**')?.renderMode).toBe(RenderMode.Server);
    expect(modeByPath.get('dashboard/**')?.renderMode).toBe(RenderMode.Client);
    expect(modeByPath.get('admin/**')?.renderMode).toBe(RenderMode.Client);

    const wildcard = modeByPath.get('**');
    expect(wildcard?.renderMode).toBe(RenderMode.Server);
    expect(wildcard && 'status' in wildcard ? wildcard.status : undefined).toBe(404);
  });
});

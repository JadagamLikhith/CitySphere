import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Public discovery & planning routes (SSR with per-request CSP nonce)
  { path: '', renderMode: RenderMode.Server },
  { path: 'explore', renderMode: RenderMode.Server },
  { path: 'cities/:slug', renderMode: RenderMode.Server },
  { path: 'services', renderMode: RenderMode.Server },
  { path: 'places/:slug', renderMode: RenderMode.Server },
  { path: 'map', renderMode: RenderMode.Server },
  { path: 'cost-estimator', renderMode: RenderMode.Server },
  { path: 'compare', renderMode: RenderMode.Server },
  { path: 'assistant', renderMode: RenderMode.Server },

  // Authentication routes (SSR with per-request CSP nonce)
  { path: 'auth', renderMode: RenderMode.Server },
  { path: 'auth/**', renderMode: RenderMode.Server },

  // Protected/demo workspaces (client-rendered; future child routes inherit automatically)
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'dashboard/**', renderMode: RenderMode.Client },
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },

  // Unknown URLs handled by Angular NotFoundComponent with HTTP 404
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

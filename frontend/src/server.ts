import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { NextFunction, Request, Response } from 'express';
import { basename, join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
const isProd = process.env['NODE_ENV'] === 'production';

const envAllowedHosts = process.env['NG_ALLOWED_HOSTS']
  ?.split(',')
  .map((host) => host.trim())
  .filter(Boolean);

const angularApp = new AngularNodeAppEngine(
  envAllowedHosts?.length
    ? { allowedHosts: envAllowedHosts }
    : isProd
      ? undefined
      : { allowedHosts: ['localhost', '127.0.0.1'] },
);

const app = express();
app.disable('x-powered-by');

if (process.env['TRUST_PROXY'] === 'true') {
  app.set('trust proxy', 1);
}

const apiOrigin = process.env['API_ORIGIN']?.trim();
const connectSrc = [
  "'self'",
  ...(apiOrigin ? [apiOrigin] : isProd ? [] : ['http://localhost:3000']),
].join(' ');

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: https:",
  "font-src 'self' https://fonts.gstatic.com data:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "script-src 'self' 'unsafe-inline'",
  `connect-src ${connectSrc}`,
].join('; ');

/**
 * Security headers applied to all SSR and static responses.
 * Note: style-src and script-src permit 'unsafe-inline' to stay compatible with
 * Angular SSR critical CSS inlining (beasties onload media swap) and hydration event replay.
 */
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', contentSecurityPolicy);

  if (isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
});

/**
 * Health check endpoint for load balancers and CI/container probes.
 */
app.get('/healthz', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

const HASHED_ASSET_PATTERN = /[-.][0-9a-zA-Z]{8,}\.(js|css|woff2?|svg|png|jpe?g|webp|avif)$/;

/**
 * Serve static browser artifacts with immutable caching for hashed bundles
 * and short revalidation for unhashed files (favicon, robots, etc.).
 */
app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      const fileName = basename(filePath);
      if (HASHED_ASSET_PATTERN.test(fileName)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      }
    },
  }),
);

/**
 * Render all application routes (including 404 NotFoundComponent) via Angular SSR.
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  angularApp
    .handle(req)
    .then((response) => {
      if (!response) {
        next();
        return;
      }

      if (!response.headers.has('Cache-Control')) {
        res.setHeader('Cache-Control', 'no-cache');
      }

      return writeResponseToNodeResponse(response, res);
    })
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`CitySphere SSR server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

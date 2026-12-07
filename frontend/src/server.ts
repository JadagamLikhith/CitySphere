import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { NextFunction, Request, Response } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
const serverDistFolder = import.meta.dirname;
const isProd = process.env['NODE_ENV'] === 'production';

/**
 * Resolves and validates allowed SSR hostnames.
 * In production, NG_ALLOWED_HOSTS is required and wildcard '*' is rejected.
 */
export function resolveAllowedHosts(
  rawHosts: string | undefined,
  productionMode: boolean,
): string[] {
  const hosts = (rawHosts ?? '')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);

  if (hosts.includes('*')) {
    throw new Error(
      'Wildcard "*" is not permitted in NG_ALLOWED_HOSTS. Specify explicit hostnames.',
    );
  }

  if (productionMode && hosts.length === 0) {
    throw new Error(
      'NG_ALLOWED_HOSTS must be set to a comma-separated list of allowed hostnames when NODE_ENV=production.',
    );
  }

  return hosts.length > 0 ? hosts : ['localhost', '127.0.0.1'];
}

/**
 * Computes the SHA-256 CSP source hash for Angular's static event-dispatch contract script.
 * In production builds, reads the built index.server.html alongside server.mjs.
 * In development (`ng serve`), falls back to @angular/core/event-dispatch-contract.min.js.
 */
function getEventDispatchScriptHash(): string | null {
  let scriptContent: string | null = null;

  const indexServerPath = join(serverDistFolder, 'index.server.html');
  if (existsSync(indexServerPath)) {
    const html = readFileSync(indexServerPath, 'utf-8');
    const match = html.match(
      /<script[^>]*id="ng-event-dispatch-contract"[^>]*>([\s\S]*?)<\/script>/i,
    );
    scriptContent = match?.[1] ?? null;
  } else if (!isProd) {
    try {
      const require = createRequire(import.meta.url);
      const contractPath = require.resolve('@angular/core/event-dispatch-contract.min.js');
      scriptContent = readFileSync(contractPath, 'utf-8');
    } catch {
      scriptContent = null;
    }
  }

  if (!scriptContent) {
    return null;
  }

  const digest = createHash('sha256')
    .update(scriptContent.replace(/\r\n?/g, '\n'), 'utf-8')
    .digest('base64');
  return `'sha256-${digest}'`;
}

const isStandaloneServerEntry = isMainModule(import.meta.url) || Boolean(process.env['pm_id']);
const envHostsRaw = process.env['NG_ALLOWED_HOSTS'];

let allowedHosts: string[];
if (isStandaloneServerEntry || envHostsRaw !== undefined || !isProd) {
  allowedHosts = resolveAllowedHosts(envHostsRaw, isProd);
} else {
  // During build-time CLI route extraction (where isMainModule is false), avoid crashing if NG_ALLOWED_HOSTS is unset.
  allowedHosts = [];
}

const angularApp = new AngularNodeAppEngine({ allowedHosts });
const eventDispatchHash = getEventDispatchScriptHash();

const app = express();
app.disable('x-powered-by');

if (process.env['TRUST_PROXY'] === 'true') {
  app.set('trust proxy', 1);
}

const apiOrigin = process.env['API_ORIGIN']?.trim();
const imageOrigin = process.env['IMAGE_ORIGIN']?.trim();
const connectSrc = [
  "'self'",
  ...(apiOrigin ? [apiOrigin] : isProd ? [] : ['http://localhost:3000', 'ws://localhost:*']),
].join(' ');
const imgSrc = ["'self'", 'data:', ...(imageOrigin ? [imageOrigin] : [])].join(' ');

function buildCspHeader(nonce: string): string {
  const scriptSrcParts = ["'self'", `'nonce-${nonce}'`];
  if (eventDispatchHash) {
    scriptSrcParts.push(eventDispatchHash);
  }

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `img-src ${imgSrc}`,
    "font-src 'self' https://fonts.gstatic.com data:",
    // 'unsafe-inline' remains on style-src for Angular's runtime inline style bindings
    // and build-time inlined Google Font @font-face blocks.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src ${scriptSrcParts.join(' ')}`,
    `connect-src ${connectSrc}`,
  ].join('; ');
}

/**
 * Security headers + per-request CSP nonce applied to every request.
 * Compression is intentionally delegated to deployment/reverse-proxy (Brotli/gzip).
 */
app.use((_req: Request, res: Response, next: NextFunction) => {
  const cspNonce = randomBytes(16).toString('base64');
  res.locals['cspNonce'] = cspNonce;

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', buildCspHeader(cspNonce));

  if (isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
});

app.get('/healthz', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

const HASHED_ASSET_PATTERN = /[-.][0-9a-zA-Z]{8,}\.(js|css|woff2?|svg|png|jpe?g|webp|avif)$/;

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

app.use((req: Request, res: Response, next: NextFunction) => {
  const cspNonce = typeof res.locals['cspNonce'] === 'string' ? res.locals['cspNonce'] : undefined;

  angularApp
    .handle(req, cspNonce ? { cspNonce } : undefined)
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

if (isStandaloneServerEntry) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`CitySphere SSR server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

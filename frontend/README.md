# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Production SSR & Deployment Requirements

- **Required `NG_ALLOWED_HOSTS`:** When running `dist/frontend/server/server.mjs` with `NODE_ENV=production`, set `NG_ALLOWED_HOSTS` to a comma-separated list of permitted hostnames (for example, `NG_ALLOWED_HOSTS=citysphere.example,www.citysphere.example`). Wildcard `*` is rejected, and omitting `NG_ALLOWED_HOSTS` fails startup fast.
- **Optional Runtime Origins:** Set `API_ORIGIN` / `IMAGE_ORIGIN` if the future backend or asset CDN is served from a separate origin, and `TRUST_PROXY=true` when deployed behind a reverse proxy.
- **Compression (Deployment Layer):** Response compression (Brotli/gzip) is intentionally handled by the reverse proxy or CDN rather than custom Node.js middleware. Verify after deployment with:
  ```bash
  curl -I -H "Accept-Encoding: br, gzip" https://<your-host>/
  ```
  Confirm `Content-Encoding: br` (or `gzip`) and `Vary: Accept-Encoding` in the response headers.

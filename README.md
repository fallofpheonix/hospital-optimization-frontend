# Hospital Optimization Frontend

React, TypeScript, and Vite frontend for the Hospital Optimization Platform.

## Requirements

- Node.js 20.19+ (the repository pins 22.23.3 in `.nvmrc`)
- The API gateway at `https://hospital-optimization-backend-api-gateway.onrender.com` or a local gateway

## Run locally

```sh
npm ci
npm run dev
```

Vite serves the app at `http://localhost:5173`. Set `VITE_API_BASE_URL` to override the API gateway, for example:

```sh
VITE_API_BASE_URL=http://localhost:3000 npm run dev
```

The first account can be registered from the login screen when the database has no users. The backend restricts initial signup to one account and assigns it the ADMIN role.

## Build and checks

```sh
npm run build
npm run lint
npm run check:api
```

`npm run check:api` checks the configured gateway health, dashboard access, and browser CORS preflight. The credential-gated `npm run e2e:api` performs mutating integration operations; see [the integration checklist](docs/integration-test-checklist.md) before running it against shared data.

## Deployment

Build with `npm ci && npm run build`; serve the generated `dist/` directory with an SPA fallback to `index.html`. Set `VITE_API_BASE_URL` at build time when deploying against a non-default gateway.

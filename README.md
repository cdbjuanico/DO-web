# Business Web App

Starter environment for a product storefront and order-management application.

## Stack

- **Client:** React and Vite
- **Server:** Node.js and Express
- **Database:** Not configured yet

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
Copy-Item server/.env.example server/.env
npm run dev
```

The client runs at <http://localhost:5173>. The Express API runs at
<http://localhost:5000>, and its health endpoint is <http://localhost:5000/api/health>.
Vite proxies `/api` requests to the API server during development.

## Scripts

- `npm run dev` — start the client and API in development mode
- `npm run build` — build the client for production
- `npm run build:vercel` — build the Vercel storefront with online ordering disabled
- `npm start` — start the API server

No database driver or connection is included. Database selection and configuration
can be added once the database choice is finalized.

## Deploying to Vercel

Import the repository into Vercel with the repository root as the project root.
The included `vercel.json` defines two Vercel Services in one project:

- **client** builds the Vite app from `client/` and serves the storefront routes.
- **server** runs the Express app from `server/src/vercel.js`; public `/api/*`
  requests route to this service.

No environment variables are required for the storefront deployment.

The Vercel client build hides order links and the order form. `POST /api/orders`
returns `503` until durable order storage is configured. The local JSONL file
store is for development only; Vercel Services have ephemeral filesystems, so it
must not be used for production orders. After choosing a durable store, enable
the order form and replace the disabled order-storage path.

Vercel Services are in beta. For local service routing, install the Vercel CLI
and run `vercel dev --local` from the repository root.

## Orders

The order form posts to the Express API. Until a database is selected, submitted
orders in local development are appended to `server/data/orders.jsonl` on the
server machine. This ignored file is temporary development storage. Ham orders
save a separate quantity for each selected size, so one order can include multiple
ham sizes.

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
- `npm run build:vercel` — build the static Vercel POC
- `npm start` — start the API server

No database driver or connection is included. Database selection and configuration
can be added once the database choice is finalized.

## Deploying to Vercel

Import the repository into Vercel with the repository root as the project root.
The included `vercel.json` builds and serves the Vite client as a static
single-page app. React Router handles page navigation in the browser, and Vercel
rewrites direct requests to `/products` and `/order` to the app entry point.
The Express server is not part of the Vercel deployment.

The order form uses a client-only demo confirmation in the Vercel build. Demo
submissions are not sent or saved. Local development continues to post orders to
Express and store them in the JSONL file described below. No environment
variables are required for the Vercel POC.

## Orders

The order form posts to the Express API. Until a database is selected, submitted
orders in local development are appended to `server/data/orders.jsonl` on the
server machine. This ignored file is temporary development storage. Ham orders
save a separate quantity for each selected size, so one order can include multiple
ham sizes.

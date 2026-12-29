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
- `npm start` — start the API server

No database driver or connection is included. Database selection and configuration
can be added once the database choice is finalized.

## Orders

The order form posts to the Express API. Until a database is selected, submitted
orders are appended to `server/data/orders.jsonl` on the server machine. This local
file is ignored by Git and is intended as temporary, single-server storage; back it
up and do not expose it publicly. Replace this storage layer with the selected
database before deploying multiple server instances. Ham orders save a separate
quantity for each selected size, so one order can include multiple ham sizes.

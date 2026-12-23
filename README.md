# StockFlow

StockFlow is a single-user inventory dashboard built with React, TypeScript, Tailwind CSS, Express and PostgreSQL. Add products, adjust quantities, search by SKU, filter low stock and export the current view as CSV.

## Run with PostgreSQL on Windows

Install Node.js 24 and start Docker Desktop with Linux containers. Open a terminal in the project folder on the `postgres-crud` branch.

```sh
npm install
npm run local
```

Open [StockFlow](http://127.0.0.1:3000). A new database starts empty. Add a product, refresh the page and edit the quantity. A quantity of 1–5 marks the product as low stock. A quantity of zero marks it as out of stock.

The first run generates a local password in the ignored `.env` file, starts PostgreSQL 17 on loopback port 55432, builds the dashboard and starts the API on loopback port 3000. Keep the terminal open. To stop, press Ctrl+C and run `docker compose stop`. Use `npm run local` to restart. Keep your `.env` and Docker volume for future sessions.

## Use your own PostgreSQL database

Use a fresh project folder without the Docker-generated configuration. Set `DATABASE_URL` in a private `.env` file to the URL of a dedicated PostgreSQL database. The database role must be able to create the products table in the public schema. Run `npm install`, `npm run build`, then `npm start`. The server reads the connection string. Keep it out of Git, Vite client variables and the browser.

## How storage works

React calls the Express API. Each write is validated on the server and uses parameterized SQL. The product ID stays the same if its SKU changes. A unique constraint prevents duplicate SKUs. The version number prevents an outdated tab from overwriting or deleting a newer record. Reload the list if another tab has changed it.

| Operation | HTTP request | Body |
| --- | --- | --- |
| List | GET /api/products | None |
| Read | GET /api/products/:id | None |
| Create | POST /api/products | sku, name, category, price, quantity |
| Update | PUT /api/products/:id | All product fields and current version |
| Delete | DELETE /api/products/:id | Current version |

The full-stack app is for local use and has no user accounts. Keep the API private. GitHub Pages serves a separate browser-only demo. Its existing data stays in the browser and is never uploaded. The PostgreSQL app uses browser storage for the theme only. If the API is unavailable the app shows an error.

## Tests

- `npm test` runs inventory and validation tests.
- `npm run test:db` checks HTTP requests against a running PostgreSQL database.
- `npm run test:ui` checks the built dashboard with Chrome and PostgreSQL. Run `npm run build` first.

The integration tests use temporary schemas and require permission to create them. Use the local development database. The GitHub test workflow uses a disposable database and does not publish the site.

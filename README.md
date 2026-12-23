# StockFlow

A small inventory dashboard built with React, TypeScript, Tailwind CSS and Vite.

## View your project

- **[Live website](https://wardalabs.github.io/StockFlow/)** — Uses browser storage.
- **[PostgreSQL version](https://github.com/wardalabs/StockFlow/archive/refs/heads/postgres-crud.zip)** — Download and extract the ZIP, then follow the [setup instructions](https://github.com/wardalabs/StockFlow/blob/postgres-crud/README.md#run-with-postgresql-on-windows) to run it locally.

## Run locally

Install Node.js 24, open a terminal in the folder containing package.json and run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for the inventory logic tests and `npm run build` for type checking and a production build.

## Try it

- Add a product with a unique SKU. Choose an existing category or type a new one. Categories disappear when their last product is removed or reassigned.
- Change the quantity to 5 for a low-stock alert or 0 for an out-of-stock alert.
- Search by product name or SKU, filter by category and status, and export the visible rows as CSV. Dashboard totals always include all products.
- Reload to see your changes. Data lives in localStorage in this browser only. Clearing site data restores the sample inventory. Prices are in CAD.

## Project files

- `src/main.tsx` contains the dashboard and product form.
- `src/inventory.ts` contains the product type, sample data, filters, stock rules and CSV formatting.
- `src/style.css` contains Tailwind styles.

## GitHub

Upload the extracted project contents with package.json at the repository root. Include package-lock.json after installation. Leave out node_modules and dist.

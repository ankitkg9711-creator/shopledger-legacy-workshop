# ShopLedger

## Stack

ShopLedger runs on Node.js using CommonJS, Express 4, and `body-parser` for JSON requests. The browser UI uses plain HTML, CSS, and JavaScript. The app persists state in a local JSON file using synchronous filesystem calls.

## Module map

- `server.js` serves the UI, mounts the routers under `/api`, and serves printable order invoices.
- `public/` contains the billing desk, order register, Khata ledger, and audit UI.
- `routes/` contains the products and coupons, orders, customers and settlements, and reports routers. The reports router also handles cart pricing previews and admin export.
- `lib/` handles orders, inventory, pricing, tax, coupons, the Khata ledger, invoices, reports, dates, and JSON storage.
- `config.js` defines the port, shop details, tax settings, inventory settings, coupons, and export key.
- `data/db.json` holds products, orders, customers, settlements, audit entries, and ID counters.

## Commands

- `npm start` runs `node server.js`. The port defaults to 3000 and can be set with `PORT`.
- `npm test` is a placeholder that prints `Error: no test specified` and exits with status 1.

## Rules

- Write characterization tests before changing behaviour.
- Change only the module or modules the ticket is about.
- Tests must never access `data/db.json`.
- Add no dependencies.

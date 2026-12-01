# Repository Guidelines

## Project Structure

ShopLedger is an Express point of sale, Khata credit ledger, and GST invoicing app. `server.js` serves the browser UI from `public/`, mounts the routers in `routes/` under `/api`, and serves printable invoices at `/orders/:id/invoice`. Keep HTTP handling in the routers and business rules in `lib/`. Browser assets live in `public/index.html`, `public/js/`, and `public/css/`. See `docs/architecture.svg` for the order flow.

## Local Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` unless you set `PORT`.
- `node --check routes/orders.js` checks JavaScript syntax. Substitute the file you changed.
- `npm test` currently exits with an error because the test script is a placeholder. The app has no build step.

## Coding Style

Match the surrounding JavaScript. Use two-space indentation, single-quoted strings, semicolons, descriptive camelCase names, and CommonJS modules on the server. Use lowercase filenames such as `pricing.js` and `invoice.js`. The browser uses plain JavaScript. The project has no configured linter or formatter.

## Testing and Data

There is no configured test framework, test naming convention, or coverage threshold. For order changes, exercise the cart preview, order submission, and printable invoice with a mixed-GST cart and a coupon. Record expected and actual subtotal, discount, GST, and grand total. For stock or Khata changes, verify the affected quantities and balances through order placement and cancellation.

`lib/store.js` rewrites `data/db.json` when orders or settlements change. Use a disposable checkout with sample data for write-path testing. Keep real customer records, credentials, and incidental database changes out of commits.

## Commits and Pull Requests

Recent commits use short, lowercase summaries such as `express routes for products and orders`. Keep pull requests focused. Describe the behavior change and how you verified it, link the issue when available, and include before-and-after screenshots for visible UI or invoice changes.

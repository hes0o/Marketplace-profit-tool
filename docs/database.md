# Database v1

| Table | What it stores |
| --- | --- |
| `stores` | A user's Trendyol stores, connection status, and last sync time. |
| `products` | Store catalog entries keyed by barcode, with VAT and an optional cost. |
| `orders` | Order packages keyed by Trendyol shipment package ID within each store. |
| `order_items` | Package lines with the Trendyol line ID, barcode, quantity, price, and commission. |
| `returns` | Trendyol return claims, with an optional link to the returned order item. |
| `cost_settings` | One set of shipping, packaging, withholding, and VAT defaults per store. |
| `sync_runs` | Sync attempt timestamps, outcomes, imported order counts, and error messages. |

Each table has an owner. Row Level Security restricts reads and writes to that owner, and foreign keys require related records to share the same owner and store. Money is stored as `numeric(12,2)`. The mapping follows [Trendyol API research](trendyol-api.md). Keep the Trendyol order number for display and use the shipment package ID for imports. Verify the claim-to-line identifier mapping with stage data before implementing return imports.

## Rebuild and seed locally

Open Docker Desktop and run these commands from the repository root. The reset rebuilds the local database and removes existing local data and users.

```sh
pnpm install
pnpm supabase start
pnpm supabase db reset
```

Create an ignored `.env.local` in the **repository root** for the seed script. Copy the local API URL and local Secret or Service Role key from the CLI into these variables.

```dotenv
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=
```

The web app keeps its separate `apps/web/.env.local` with the publishable key. Keep the privileged key out of browser code, `NEXT_PUBLIC_` variables, and Git.

```sh
pnpm seed
pnpm db:types
```

Open [local Studio](http://127.0.0.1:54323) to see the demo store, five products, 20 orders with line items, and two returns. Two products intentionally have no cost. The local test login is `test@example.com` with password `test1234`. Re-running the seed refreshes the demo rows. Run `pnpm db:types` after any migration changes to regenerate the shared types.

## Verify access rules

Use the local publishable key with the demo user's session to query `orders`. It should return 20 rows after a clean reset and seed. Create a second local account, sign in as that account, and query `orders` again. The second session should return zero rows. The privileged seed key bypasses RLS, so use the publishable key and each user's own session for this check.

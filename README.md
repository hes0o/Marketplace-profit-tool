# Marketplace Profit Tool

- A tool that shows Trendyol sellers their true net profit per order and per product, after commission, shipping, returns and VAT.

- Trendyol satıcılarına komisyon, kargo, iade ve KDV sonrası sipariş ve ürün bazında gerçek net karı gösteren bir araç.

## Team / Ekip
- Ayham (team lead / ekip lideri)
- Khaled

## Status / Durum
- Phase P0 (setup). Goal: a working first version by December 31, 2026.

- P0 aşaması (hazırlık). Hedef: 31 Aralık 2026'ya kadar çalışan ilk sürüm.

## Rules / Kurallar
-  One task = one branch = one Pull Request. No direct pushes to `main`.
-  Bir görev = bir dal (branch) = bir Pull Request. `main` dalına doğrudan push yapılmaz.


## How to run / Nasıl çalıştırılır

1. Install Node.js 22 LTS or newer and pnpm (`npm install -g pnpm`).
2. Clone the repo and open the folder.
3. Run `pnpm install`.
4. Run `pnpm dev`.
5. Open http://localhost:3000 and you should see "Hello from shared".

TR: Node.js 22 LTS veya üstünü ve pnpm'i kurun, `pnpm install` ardından `pnpm dev` çalıştırın, sonra http://localhost:3000 adresini açın.

## Supabase development / Supabase geliştirme

1. Install and open Docker Desktop, then run `pnpm install` and `pnpm supabase start` from the repository root. The first start downloads the container images.
2. Open Studio at the URL printed by the CLI (normally http://localhost:54323).
3. Copy `apps/web/.env.example` to `apps/web/.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` to the local API URL (normally `http://127.0.0.1:54321`) and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the local publishable or anon key from the CLI. Keep the service-role key, secret key and database password out of both the app and Git.
4. Run `pnpm dev` and visit http://localhost:3000. The home page shows **Supabase connected** when the Auth health endpoint responds successfully.
5. Run `pnpm supabase stop` and reload the page. It should show **Supabase unavailable**. Run `pnpm supabase start` to resume local development.

For the hosted setup, the repository owner creates `marketplace-profit-tool` in Central EU (Frankfurt) and stores its database password in the team's password manager. With access to the hosted project, use `pnpm supabase login` and `pnpm supabase link --project-ref <project-ref>` from the repository root. Keep the web app on local Supabase during development.

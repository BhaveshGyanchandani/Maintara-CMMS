# Maintara

A CMMS (computerised maintenance management system): work orders, assets,
preventive maintenance and spare parts, for one company, with invite-only accounts.

## Run locally

Needs Node 22+ and Docker.

```powershell
npm install
npm run setup:env    # writes .env with random local secrets
npm run db:up        # PostgreSQL on 127.0.0.1:5440
npm run db:migrate
```

Then **either** start a real company:

```powershell
npm run create-admin -- you@company.com "Company name"
```

**or** load sample data (only into an empty local database). Accounts are
`admin@`, `manager@`, `technician@` and `viewer@example.test`; the password is
`SEED_PASSWORD` in `.env`.

```powershell
npm run db:seed
```

```powershell
npm run dev          # http://localhost:3217
```

`npm test` runs against a separate `maintara_test` database, which it wipes.

## Google sign-in (optional)

People with an account can also sign in with Google, using the same email address.
Google never creates accounts: an invitation is still needed first.

1. In Google Cloud Console, create an OAuth client of type **Web application**.
2. Add these authorised redirect URIs:
   - `http://localhost:3217/api/auth/callback/google`
   - `https://<your-domain>/api/auth/callback/google`
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` and on the host, then restart or redeploy.

## Roles

See `src/lib/permissions.ts`. The server checks them in `src/lib/service/`.

## Layout

- `src/db/` – schema; `drizzle/` – migrations (`npm run db:generate` after changes)
- `src/lib/service/` – every change to data
- `src/app/` – pages

## Not built yet

Email, uploads, reports, a mobile app and hosting. Before hosting: set
`BETTER_AUTH_URL` to the public HTTPS address, use new secrets, and check that
sign-in rate limiting suits your setup (it is held in memory per server).

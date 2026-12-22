# NuxtBase Starter

Minimal **Nuxt 4 + Vuetify 4 + PocketBase + Pinia ORM** starter with **Playwright** and admin user management ready out of the box.

## Quick Start

```bash
# 1. Create a new app (auto-creates .env from .env.example during install)
npx nuxi@latest init -t gh:engoyan/nuxt-base/starter my-app --packageManager pnpm --gitInit --no-modules
cd my-app

# 2. Start PocketBase + Nuxt together in one terminal
pnpm dev:all
# (Or run individually: `pnpm pb` and `pnpm dev`)

# 3. Run Playwright E2E smoke test
pnpm test
```

## Auth & Admin Defaults

- **Public signup is disabled by default** (`nuxtBase.signup: false` in `app/app.config.ts`).
- Sign in at `/login` (users) or `/admin/login` (PocketBase superusers).
- Manage users at `/admin/users` (create with generated password, edit, verify, reset password, delete).

## Adding Models & Realtime Sync

Create models extending `BaseModel` in `app/models/` and list them in `app/plugins/sync-collections.client.js`.

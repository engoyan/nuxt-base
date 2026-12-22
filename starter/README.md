# NuxtBase Starter

Minimal **Nuxt 4 + Vuetify 4 + PocketBase + Pinia ORM** starter with **Playwright** ready out of the box.

## Quick Start

```bash
# 1. Create a new app
npx nuxi@latest init -t gh:engoyan/nuxt-base/starter my-app --packageManager pnpm --gitInit
cd my-app

# 2. Configure environment
cp .env.example .env

# 3. Start PocketBase (optional until you add collections)
pnpm pb

# 4. Start Nuxt dev server
pnpm dev

# 5. Run Playwright E2E smoke test
pnpm test
```

## Adding Models & Realtime Sync

Create models extending `BaseModel` in `app/models/` and list them in `app/plugins/sync-collections.client.js`.

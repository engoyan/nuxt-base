// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from "url";
const currentDir = fileURLToPath(new URL(".", import.meta.url));

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  modules: [],
  vite: {
    resolve: {
      dedupe: ["pinia-orm", "pinia", "vue"],
    },
    optimizeDeps: {
      include: ["pocketbase"],
    },
  },
  alias: {
    "#base-model": currentDir + "app/models/BaseModel.js",
  },
  imports: {
    dirs: ["models"],
  },
  runtimeConfig: {
    pocketbase: {
      adminEmail: process.env.NUXT_POCKETBASE_ADMIN_EMAIL || "",
      adminPassword: process.env.NUXT_POCKETBASE_ADMIN_PASSWORD || "",
    },
    public: {
      pocketbase: {
        port: process.env.NUXT_PUBLIC_POCKETBASE_PORT || "",
        host: process.env.NUXT_PUBLIC_POCKETBASE_HOST || "",
      },
    },
  },
});

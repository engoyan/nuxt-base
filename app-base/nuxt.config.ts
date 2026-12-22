// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const isLocal = process.env.NUXT_BASE_LOCAL === "1";

function resolveLayer(
  subpath: string,
  requiredDep: string,
): string | [string, { install: boolean }] {
  if (isLocal) return `../${subpath}`;
  const remote = `github:engoyan/nuxt-base/${subpath}`;
  if (process.env.NUXT_LAYER_UPDATE === "1") return [remote, { install: true }];

  const c12Root = join(process.cwd(), "node_modules/.c12");
  if (existsSync(c12Root)) {
    for (const dir of readdirSync(c12Root)) {
      const full = join(c12Root, dir);
      const pkgPath = join(full, "package.json");
      if (!existsSync(pkgPath) || !existsSync(join(full, "node_modules", requiredDep))) continue;
      try {
        if (JSON.parse(readFileSync(pkgPath, "utf-8")).name === `nuxt-base-${subpath}`) {
          return full;
        }
      } catch {}
    }
  }
  return [remote, { install: true }];
}

export default defineNuxtConfig({
  extends: [
    resolveLayer("vuetify", "vite-plugin-vuetify"),
    resolveLayer("orm", "@pinia-orm/nuxt"),
    resolveLayer("pb", "pocketbase"),
  ],
  compatibilityDate: "2025-07-15",
  experimental: {
    watcher: "parcel",
  },
  vite: {
    server: {
      watch: {
        ignored: [
          "**/.pb_data/**",
          "**/pb_data/**",
          "**/pb_migrations/**",
          "**/playwright-report/**",
          "**/test-results/**",
        ],
        usePolling: false,
      },
    },
  },
  runtimeConfig: {
    apiAuth: {
      publicPrefixes: [],
      publicGetPrefixes: [],
    },
  },
});

// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const isLocal = process.env.NUXT_BASE_LOCAL === "1";
const c12Root = join(process.cwd(), "node_modules/.c12");

function hasInstalledLayerPkg(pkgName: string): boolean {
  if (process.env.NUXT_LAYER_INSTALL === "1" || !existsSync(c12Root)) return false;
  try {
    return readdirSync(c12Root).some((dir) =>
      existsSync(join(c12Root, dir, "node_modules", pkgName)),
    );
  } catch {
    return false;
  }
}

const layer = (subpath: string, checkPkg: string): string | [string, { install: boolean }] =>
  isLocal
    ? `../${subpath}`
    : [`github:engoyan/nuxt-base/${subpath}`, { install: !hasInstalledLayerPkg(checkPkg) }];

export default defineNuxtConfig({
  extends: [
    layer("vuetify", "vite-plugin-vuetify"),
    layer("orm", "@pinia-orm/nuxt"),
    layer("pb", "pocketbase"),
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

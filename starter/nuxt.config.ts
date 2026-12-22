// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function resolveAppBase(): string | [string, { install: boolean }] {
  const remote = "github:engoyan/nuxt-base/app-base";
  if (process.env.NUXT_LAYER_UPDATE === "1") return [remote, { install: true }];

  const c12Root = join(process.cwd(), "node_modules/.c12");
  if (existsSync(c12Root)) {
    for (const dir of readdirSync(c12Root)) {
      const full = join(c12Root, dir);
      const pkgPath = join(full, "package.json");
      if (!existsSync(pkgPath) || !existsSync(join(full, "node_modules"))) continue;
      try {
        if (JSON.parse(readFileSync(pkgPath, "utf-8")).name === "nuxt-base-app-base") {
          return full;
        }
      } catch {}
    }
  }
  return [remote, { install: true }];
}

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  extends: [resolveAppBase()],

  imports: {
    dirs: ["models"],
  },

  ignore: [
    ".pb_data/**",
    "pb_data/**",
    "pb_migrations/**",
    "playwright-report/**",
    "test-results/**",
  ],
});

// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const c12Root = join(process.cwd(), "node_modules/.c12");
const hasCachedLayers =
  process.env.NUXT_LAYER_INSTALL !== "1" &&
  existsSync(c12Root) &&
  readdirSync(c12Root).length >= 4;

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  extends: [
    ["github:engoyan/nuxt-base/app-base", { install: !hasCachedLayers }],
  ],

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

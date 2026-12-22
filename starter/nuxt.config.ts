// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  extends: [
    ["github:engoyan/nuxt-base/app-base", { install: true }],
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

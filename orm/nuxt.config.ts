// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  modules: [
    "@pinia/nuxt",
    "@pinia-orm/nuxt",
  ],
  imports: {
    dirs: ["models"],
  },
  vite: {
    optimizeDeps: {
      include: ["pinia", "pinia-orm"],
    },
  },
});

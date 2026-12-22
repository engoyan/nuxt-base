import vuetify, { transformAssetUrls } from "vite-plugin-vuetify";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  css: [
    "@mdi/font/css/materialdesignicons.min.css",
    "vuetify/styles",
  ],
  build: {
    transpile: ["vuetify"],
  },
  modules: [
    (_options, nuxt) => {
      nuxt.hooks.hook("vite:extendConfig", (config) => {
        config.plugins = config.plugins || [];
        config.plugins.push(
          vuetify({
            autoImport: {
              labs: true,
            },
          }),
        );
      });
    },
  ],
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
    define: {
      "process.env.DEBUG": false,
    },
    resolve: {
      dedupe: ["sass-embedded", "vuetify"],
    },
  },
});

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  // ssr: false,
  css: [
    "@mdi/font/css/materialdesignicons.min.css",
    "vuetify/styles",
  ],
  build: {
    transpile: ["vuetify"],
  },
  vite: {
    define: {
      "process.env.DEBUG": false,
    },
    resolve: {
      dedupe: ["sass-embedded"],
    },
    optimizeDeps: {
      include: ["sass-embedded"],
    },
    css: {
      preprocessorOptions: {
        scss: {
          // Use scss-embedded's modern compiler API
          api: "modern-compiler",
        },
        sass: {
          // Use sass-embedded's modern compiler API
          api: "modern-compiler",
        },
      },
    },
  },
});

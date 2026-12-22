<template>
  <v-container max-width="720" class="py-10">
    <v-card variant="outlined" rounded="lg" class="pa-6">
      <div class="d-flex align-center ga-3 mb-3">
        <v-icon color="primary" size="28">mdi-rocket-launch-outline</v-icon>
        <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
      </div>
      <p class="text-body-2 text-medium-emphasis mb-5">
        Built with Nuxt 4, Vuetify 4, PocketBase, and Pinia ORM via <code>nuxt-base/app-base</code>.
      </p>

      <div class="d-flex flex-wrap ga-2">
        <v-btn color="primary" variant="flat" to="/admin" prepend-icon="mdi-shield-crown">
          Open Admin
        </v-btn>
        <v-btn
          variant="tonal"
          :href="pbAdminUrl"
          target="_blank"
          prepend-icon="mdi-database"
        >
          PocketBase UI
        </v-btn>
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
const appConfig = useAppConfig();
const runtimeConfig = useRuntimeConfig();

const title = computed(() => appConfig.nuxtBase?.title || "NuxtBase App");
const pbAdminUrl = computed(() => {
  const pb = runtimeConfig.public.pocketbase || {};
  const host = pb.host || "http://127.0.0.1";
  const port = pb.port || "8090";
  return `${host}:${port}/_/`;
});
</script>

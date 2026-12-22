<template>
  <v-container max-width="720" class="py-12">
    <v-card flat rounded="xl" class="pa-7 starter-surface">
      <div class="d-flex align-center ga-3 mb-3">
        <v-avatar size="42" color="primary" variant="tonal" rounded="lg">
          <v-icon size="22">mdi-rocket-launch-outline</v-icon>
        </v-avatar>
        <div>
          <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
          <div class="text-caption text-medium-emphasis">Nuxt 4 · Vuetify 4 · PocketBase · Pinia ORM</div>
        </div>
      </div>
      <p class="text-body-2 text-medium-emphasis mt-3 mb-6">
        Powered by <code>nuxt-base/app-base</code> with invite-only authentication and user management.
      </p>

      <div class="d-flex flex-wrap ga-2">
        <v-btn color="primary" variant="flat" rounded="lg" to="/admin" prepend-icon="mdi-shield-crown" class="text-none font-weight-medium">
          Open Admin
        </v-btn>
        <v-btn
          variant="tonal"
          rounded="lg"
          :href="pbAdminUrl"
          target="_blank"
          prepend-icon="mdi-database"
          class="text-none font-weight-medium"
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

<style scoped>
.starter-surface {
  background: rgb(var(--v-theme-surface));
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.05),
    0 8px 24px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
</style>

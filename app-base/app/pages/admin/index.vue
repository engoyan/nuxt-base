<template>
  <div class="pa-2">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Dashboard</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          {{ config.nuxtBase?.title || "NuxtBase" }} Admin Overview
        </p>
      </div>
      <div class="d-flex ga-2">
        <v-btn
          color="primary"
          variant="flat"
          to="/admin/users"
          prepend-icon="mdi-account-group"
        >
          Manage Users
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
    </div>

    <v-row dense class="mb-6">
      <v-col cols="12" sm="6" md="4">
        <StatsCard
          label="Users"
          :value="userCount"
          icon="mdi-account-group"
          color="primary"
          :loading="loading"
        />
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <StatsCard
          label="Public Signup"
          :value="config.nuxtBase?.signup ? 'Enabled' : 'Disabled'"
          :icon="config.nuxtBase?.signup ? 'mdi-account-plus' : 'mdi-lock-outline'"
          :color="config.nuxtBase?.signup ? 'warning' : 'success'"
        />
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <StatsCard
          label="PocketBase"
          :value="pbHealthy ? 'Connected' : 'Offline'"
          icon="mdi-database-check-outline"
          :color="pbHealthy ? 'success' : 'error'"
          :loading="loading"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Admin Dashboard" });

const config = useAppConfig();
const runtimeConfig = useRuntimeConfig();

const loading = ref(true);
const userCount = ref(0);
const pbHealthy = ref(false);

const pbAdminUrl = computed(() => {
  const pb = runtimeConfig.public.pocketbase || {};
  return `${pb.host || "http://127.0.0.1"}:${pb.port || "8090"}/_/`;
});

onMounted(async () => {
  const pb = usePocketBase();
  try {
    await pb.health.check();
    pbHealthy.value = true;
    const list = await pb.collection("users").getList(1, 1);
    userCount.value = list.totalItems;
  } catch {
    pbHealthy.value = false;
  } finally {
    loading.value = false;
  }
});
</script>

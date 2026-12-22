<template>
  <v-container fluid class="pa-2 pa-md-4" style="max-width: 1200px">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="d-flex align-center ga-2">
          <h1 class="text-h5 font-weight-bold">Dashboard</h1>
          <v-chip
            size="x-small"
            :color="pbHealthy ? 'success' : loading ? 'default' : 'error'"
            variant="tonal"
            :prepend-icon="pbHealthy ? 'mdi-circle-medium' : 'mdi-alert-circle-outline'"
          >
            {{ loading ? "Checking…" : pbHealthy ? "PocketBase Online" : "PocketBase Offline" }}
          </v-chip>
        </div>
        <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
          {{ config.nuxtBase?.title || "NuxtBase" }}
          <span v-if="currentUser?.email"> · Signed in as {{ currentUser.email }}</span>
        </p>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          to="/admin/users?new=1"
          prepend-icon="mdi-account-plus-outline"
        >
          New User
        </v-btn>
        <v-btn
          variant="tonal"
          rounded="lg"
          :href="pbAdminUrl"
          target="_blank"
          prepend-icon="mdi-database-outline"
          append-icon="mdi-open-in-new"
        >
          PocketBase
        </v-btn>
      </div>
    </div>

    <!-- KPI Row -->
    <v-row dense class="mb-6">
      <v-col cols="12" sm="6" md="4">
        <v-card variant="outlined" rounded="xl" class="pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-3">
            <span class="text-overline text-medium-emphasis">Users</span>
            <v-avatar size="36" color="primary" variant="tonal" rounded="lg">
              <v-icon size="20">mdi-account-group-outline</v-icon>
            </v-avatar>
          </div>
          <div class="text-h4 font-weight-bold mb-1">
            <v-progress-circular v-if="loading" indeterminate size="24" width="2" color="primary" />
            <span v-else>{{ totalUsers }}</span>
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ verifiedUsers }} verified · {{ Math.max(0, totalUsers - verifiedUsers) }} unverified
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4">
        <v-card variant="outlined" rounded="xl" class="pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-3">
            <span class="text-overline text-medium-emphasis">Auth Policy</span>
            <v-avatar
              size="36"
              :color="signupEnabled ? 'warning' : 'success'"
              variant="tonal"
              rounded="lg"
            >
              <v-icon size="20">{{ signupEnabled ? "mdi-account-plus-outline" : "mdi-shield-lock-outline" }}</v-icon>
            </v-avatar>
          </div>
          <div class="text-h6 font-weight-bold mb-1">
            {{ signupEnabled ? "Open Registration" : "Invite-Only" }}
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ signupEnabled ? "Public signup is enabled" : "Public signup disabled · Admin-managed" }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="12" md="4">
        <v-card variant="outlined" rounded="xl" class="pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-3">
            <span class="text-overline text-medium-emphasis">Backend</span>
            <v-avatar
              size="36"
              :color="pbHealthy ? 'success' : 'error'"
              variant="tonal"
              rounded="lg"
            >
              <v-icon size="20">mdi-database-check-outline</v-icon>
            </v-avatar>
          </div>
          <div class="text-h6 font-weight-bold mb-1">
            {{ pbHealthy ? "Connected" : "Unreachable" }}
          </div>
          <div class="text-caption text-medium-emphasis text-truncate">
            {{ pbOrigin }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Bottom Grid: Recent Users + Quick Links -->
    <v-row dense>
      <v-col cols="12" md="8">
        <v-card variant="outlined" rounded="xl" class="h-100">
          <div class="d-flex align-center justify-space-between px-5 py-4 border-b">
            <div>
              <div class="text-subtitle-1 font-weight-bold">Recent Users</div>
              <div class="text-caption text-medium-emphasis">Latest accounts in PocketBase</div>
            </div>
            <v-btn
              size="small"
              variant="text"
              color="primary"
              to="/admin/users"
              append-icon="mdi-arrow-right"
              class="text-none"
            >
              Manage all
            </v-btn>
          </div>

          <v-list v-if="recentUsers.length" lines="two" class="py-1">
            <v-list-item
              v-for="u in recentUsers"
              :key="u.id"
              :title="u.name || u.email"
              :subtitle="u.name ? u.email : formatDate(u.created)"
              to="/admin/users"
            >
              <template #prepend>
                <v-avatar size="36" color="primary" variant="tonal">
                  <v-img v-if="avatarUrl(u)" :src="avatarUrl(u)" />
                  <span v-else class="text-caption font-weight-bold">{{ initials(u) }}</span>
                </v-avatar>
              </template>
              <template #append>
                <v-chip
                  size="x-small"
                  :color="u.verified ? 'success' : 'warning'"
                  variant="tonal"
                >
                  {{ u.verified ? "Verified" : "Pending" }}
                </v-chip>
              </template>
            </v-list-item>
          </v-list>

          <div v-else-if="!loading" class="pa-8 text-center">
            <v-icon size="36" color="medium-emphasis" class="mb-2">mdi-account-outline</v-icon>
            <div class="text-body-2 text-medium-emphasis mb-3">No users created yet.</div>
            <v-btn
              size="small"
              color="primary"
              variant="tonal"
              rounded="lg"
              to="/admin/users?new=1"
              prepend-icon="mdi-account-plus-outline"
            >
              Create First User
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card variant="outlined" rounded="xl" class="h-100">
          <div class="px-5 py-4 border-b">
            <div class="text-subtitle-1 font-weight-bold">Quick Actions</div>
            <div class="text-caption text-medium-emphasis">Common admin shortcuts</div>
          </div>
          <v-list nav density="comfortable" class="pa-3">
            <v-list-item
              rounded="lg"
              to="/admin/users"
              prepend-icon="mdi-account-group-outline"
              title="User Management"
              subtitle="Create, verify & reset passwords"
            />
            <v-list-item
              rounded="lg"
              to="/admin/docs"
              prepend-icon="mdi-book-open-variant-outline"
              title="App Documentation"
              subtitle="Inspect layers & collections"
            />
            <v-list-item
              rounded="lg"
              :href="pbAdminUrl"
              target="_blank"
              prepend-icon="mdi-database-cog-outline"
              title="PocketBase Admin UI"
              subtitle="Collections, rules & logs"
              append-icon="mdi-open-in-new"
            />
            <v-list-item
              rounded="lg"
              to="/"
              prepend-icon="mdi-home-outline"
              title="View Public App"
              subtitle="Return to main storefront"
            />
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Admin Dashboard" });

const config = useAppConfig();
const runtimeConfig = useRuntimeConfig();
const { record: currentUser } = useCurrentUser();
const pb = usePocketBase();

const loading = ref(true);
const totalUsers = ref(0);
const verifiedUsers = ref(0);
const recentUsers = ref([]);
const pbHealthy = ref(false);

const signupEnabled = computed(() => config.nuxtBase?.signup === true);
const pbOrigin = computed(() => {
  const cfg = runtimeConfig.public.pocketbase || {};
  return `${cfg.host || "http://127.0.0.1"}:${cfg.port || "8090"}`;
});
const pbAdminUrl = computed(() => `${pbOrigin.value}/_/`);

function avatarUrl(user) {
  if (!user?.avatar) return null;
  return pb.files.getURL(user, user.avatar, { thumb: "80x80" });
}

function initials(user) {
  const label = user.name || user.email || "?";
  const parts = label.split(/[\s@.]+/).filter(Boolean);
  return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : label[0].toUpperCase();
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

onMounted(async () => {
  try {
    await pb.health.check();
    pbHealthy.value = true;
    const all = await pb.collection("users").getFullList({ sort: "-created" });
    totalUsers.value = all.length;
    verifiedUsers.value = all.filter((u) => u.verified).length;
    recentUsers.value = all.slice(0, 5);
  } catch {
    pbHealthy.value = false;
  } finally {
    loading.value = false;
  }
});
</script>

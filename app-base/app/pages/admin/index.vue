<template>
  <v-container fluid class="pa-0 mx-auto" style="max-width: 1160px">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-7">
      <div>
        <div class="d-flex align-center ga-3">
          <h1 class="text-h5 font-weight-bold tracking-tight">Dashboard</h1>
          <v-chip
            size="small"
            :color="pbHealthy ? 'success' : loading ? 'default' : 'error'"
            variant="tonal"
            class="font-weight-medium"
          >
            <template #prepend>
              <span
                class="status-dot mr-2"
                :class="pbHealthy ? 'bg-success' : loading ? 'bg-grey' : 'bg-error'"
              />
            </template>
            {{ loading ? "Checking…" : pbHealthy ? "PocketBase Online" : "PocketBase Offline" }}
          </v-chip>
        </div>
        <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
          {{ config.nuxtBase?.title || "NuxtBase" }}
          <span v-if="currentUser?.email"> · Signed in as {{ currentUser.email }}</span>
        </p>
      </div>

      <div class="d-flex flex-wrap align-center ga-2">
        <v-btn
          variant="tonal"
          rounded="lg"
          :href="pbAdminUrl"
          target="_blank"
          prepend-icon="mdi-database-outline"
          append-icon="mdi-open-in-new"
          class="text-none font-weight-medium"
        >
          PocketBase
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          to="/admin/users?new=1"
          prepend-icon="mdi-account-plus-outline"
          class="text-none font-weight-medium"
        >
          New User
        </v-btn>
      </div>
    </div>

    <!-- KPI Row -->
    <v-row class="mb-5">
      <v-col cols="12" sm="6" md="4">
        <v-card flat rounded="xl" class="admin-surface pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-4">
            <span class="text-caption font-weight-semibold text-uppercase text-medium-emphasis kpi-label">
              Total Users
            </span>
            <v-avatar size="38" color="primary" variant="tonal" rounded="lg">
              <v-icon size="20">mdi-account-group-outline</v-icon>
            </v-avatar>
          </div>
          <div class="text-h4 font-weight-bold mb-1 tabular-nums">
            <v-progress-circular v-if="loading" indeterminate size="24" width="2" color="primary" />
            <span v-else>{{ totalUsers }}</span>
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ verifiedUsers }} verified · {{ Math.max(0, totalUsers - verifiedUsers) }} unverified
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4">
        <v-card flat rounded="xl" class="admin-surface pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-4">
            <span class="text-caption font-weight-semibold text-uppercase text-medium-emphasis kpi-label">
              Auth Policy
            </span>
            <v-avatar
              size="38"
              :color="signupEnabled ? 'warning' : 'success'"
              variant="tonal"
              rounded="lg"
            >
              <v-icon size="20">
                {{ signupEnabled ? "mdi-account-plus-outline" : "mdi-shield-lock-outline" }}
              </v-icon>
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
        <v-card flat rounded="xl" class="admin-surface pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-4">
            <span class="text-caption font-weight-semibold text-uppercase text-medium-emphasis kpi-label">
              Backend
            </span>
            <v-avatar
              size="38"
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

    <!-- Bottom Grid: Recent Users + Quick Actions -->
    <v-row>
      <v-col cols="12" md="8">
        <v-card flat rounded="xl" class="admin-surface h-100 overflow-hidden">
          <div class="d-flex align-center justify-space-between px-6 py-4 soft-divider-b">
            <div>
              <div class="text-subtitle-1 font-weight-bold">Recent Users</div>
              <div class="text-caption text-medium-emphasis">Live-synced from PocketBase via Pinia ORM</div>
            </div>
            <v-btn
              size="small"
              variant="tonal"
              color="primary"
              rounded="lg"
              to="/admin/users"
              append-icon="mdi-arrow-right"
              class="text-none font-weight-medium"
            >
              Manage all
            </v-btn>
          </div>

          <v-list v-if="recentUsers.length" lines="two" class="pa-2">
            <v-list-item
              v-for="u in recentUsers"
              :key="u.id"
              :title="u.name || u.email"
              :subtitle="u.name ? u.email : formatDate(u.created)"
              to="/admin/users"
              rounded="lg"
              class="mb-1"
            >
              <template #prepend>
                <v-avatar size="38" color="primary" variant="tonal" class="mr-1">
                  <v-img v-if="u.avatarUrl" :src="u.avatarUrl" cover />
                  <span v-else class="text-caption font-weight-bold">{{ initials(u) }}</span>
                </v-avatar>
              </template>
              <template #append>
                <v-chip
                  size="small"
                  :color="u.verified ? 'success' : 'warning'"
                  variant="tonal"
                  class="font-weight-medium"
                >
                  {{ u.verified ? "Verified" : "Pending" }}
                </v-chip>
              </template>
            </v-list-item>
          </v-list>

          <div v-else-if="!loading" class="pa-10 text-center">
            <v-avatar size="52" color="primary" variant="tonal" class="mb-3">
              <v-icon size="24">mdi-account-outline</v-icon>
            </v-avatar>
            <div class="text-subtitle-2 font-weight-semibold mb-1">No users yet</div>
            <div class="text-body-2 text-medium-emphasis mb-5">
              Create your first user account so they can sign in.
            </div>
            <v-btn
              color="primary"
              variant="flat"
              rounded="lg"
              to="/admin/users?new=1"
              prepend-icon="mdi-account-plus-outline"
              class="text-none font-weight-medium"
            >
              Create First User
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card flat rounded="xl" class="admin-surface h-100 overflow-hidden">
          <div class="px-6 py-4 soft-divider-b">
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
              class="mb-1"
            />
            <v-list-item
              rounded="lg"
              to="/admin/docs"
              prepend-icon="mdi-book-open-variant-outline"
              title="App Documentation"
              subtitle="Inspect layers & collections"
              class="mb-1"
            />
            <v-list-item
              rounded="lg"
              :href="pbAdminUrl"
              target="_blank"
              prepend-icon="mdi-database-cog-outline"
              title="PocketBase Admin UI"
              subtitle="Collections, rules & logs"
              append-icon="mdi-open-in-new"
              class="mb-1"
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
import User from "../../models/User";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Admin Dashboard" });

const config = useAppConfig();
const runtimeConfig = useRuntimeConfig();
const { record: currentUser } = useCurrentUser();
const pb = usePocketBase();
const userRepo = useRepo(User);

const loading = ref(true);
const pbHealthy = ref(false);

// Reactive Pinia ORM queries (auto-synced with PocketBase via sync-manager)
const allUsers = computed(() =>
  [...userRepo.all()].sort((a, b) => (b.created || "").localeCompare(a.created || "")),
);
const totalUsers = computed(() => allUsers.value.length);
const verifiedUsers = computed(() => allUsers.value.filter((u) => u.verified).length);
const recentUsers = computed(() => allUsers.value.slice(0, 5));

const signupEnabled = computed(() => config.nuxtBase?.signup === true);
const pbOrigin = computed(() => {
  const cfg = runtimeConfig.public.pocketbase || {};
  return `${cfg.host || "http://127.0.0.1"}:${cfg.port || "8090"}`;
});
const pbAdminUrl = computed(() => `${pbOrigin.value}/_/`);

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
  } catch {
    pbHealthy.value = false;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.admin-surface {
  background: rgb(var(--v-theme-surface));
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 4px 16px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
.soft-divider-b {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
.kpi-label {
  letter-spacing: 0.06em;
}
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
.tracking-tight {
  letter-spacing: -0.02em;
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  display: inline-block;
}
</style>

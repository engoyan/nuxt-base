<template>
  <ClientOnly>
    <template v-if="mounted && isLoggedIn">
      <v-menu location="bottom end" :close-on-content-click="false" :offset="4">
        <template #activator="{ props: menuProps }">
          <v-btn icon variant="text" v-bind="menuProps">
            <v-avatar size="32" :color="avatarUrl ? undefined : 'primary'">
              <v-img v-if="avatarUrl" :src="avatarUrl" />
              <span v-else class="text-body-2 font-weight-medium">{{ initials }}</span>
            </v-avatar>
          </v-btn>
        </template>

        <v-card min-width="240" max-width="280" rounded="lg">
          <!-- User info header -->
          <v-card-text class="pb-2">
            <div class="d-flex align-center">
              <v-avatar size="44" :color="avatarUrl ? undefined : 'primary'" class="me-3">
                <v-img v-if="avatarUrl" :src="avatarUrl" />
                <span v-else class="text-body-1 font-weight-medium">{{ initials }}</span>
              </v-avatar>
              <div>
                <div class="text-body-2 font-weight-bold">{{ displayName }}</div>
                <div
                  v-if="record?.email && displayName !== record.email"
                  class="text-caption text-medium-emphasis"
                >
                  {{ record.email }}
                </div>
                <v-chip
                  :color="isAdmin ? 'warning' : 'info'"
                  size="x-small"
                  label
                  class="mt-1"
                >
                  {{ isAdmin ? "Admin" : "User" }}
                </v-chip>
              </div>
            </div>
          </v-card-text>

          <v-divider />

          <!-- Navigation -->
          <v-list density="compact" nav>
            <v-list-item
              v-if="isAdmin"
              to="/admin"
              prepend-icon="mdi-view-dashboard-outline"
              title="Admin Dashboard"
            />
            <v-list-item
              :to="profileUrl"
              prepend-icon="mdi-account-outline"
              title="Profile"
            />
            <!-- Theme: follows the OS unless a mode is chosen explicitly -->
            <v-list-item prepend-icon="mdi-theme-light-dark">
              <v-list-item-title class="d-flex align-center">
                <span class="mr-3">Theme</span>
                <v-btn-toggle :model-value="themePreference" density="compact" variant="outlined" divided mandatory class="ml-auto" @update:model-value="setTheme">
                  <v-btn v-for="o in themeOptions" :key="o.value" :value="o.value" :icon="o.icon" size="x-small" v-tooltip="o.label" />
                </v-btn-toggle>
              </v-list-item-title>
            </v-list-item>
          </v-list>

          <v-divider />

          <!-- Logout -->
          <v-list density="compact" nav>
            <v-list-item
              prepend-icon="mdi-logout"
              title="Logout"
              @click="doLogout"
            />
          </v-list>
        </v-card>
      </v-menu>
    </template>
  </ClientOnly>
</template>

<script setup>

const props = defineProps({
  logoutTo: { type: String, default: "/admin/login" },
  profileUrl: { type: String, default: null },
});

const config = useAppConfig();
const { record, isLoggedIn, isAdmin, displayName, avatarUrl, initials } = useCurrentUser();
const pb = usePocketBase();

const mounted = ref(false);
onMounted(() => { mounted.value = true; });

const profileUrl = computed(() => props.profileUrl || config.nuxtBase?.profileUrl || "/profile");
const { preference: themePreference, set: setTheme, options: themeOptions } = useThemePreference();

function doLogout() {
  pb.authStore.clear();
  navigateTo(props.logoutTo);
}
</script>

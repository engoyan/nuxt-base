<template>
  <template v-if="mounted && isLoggedIn">
    <v-menu location="bottom end" :close-on-content-click="false">
      <template #activator="{ props: menuProps }">
        <v-btn icon variant="text" v-bind="menuProps">
          <v-avatar size="32" :color="avatarUrl ? undefined : 'primary'">
            <v-img v-if="avatarUrl" :src="avatarUrl" />
            <span v-else class="text-body-2 font-weight-medium">{{ initials }}</span>
          </v-avatar>
        </v-btn>
      </template>

      <v-card min-width="256" rounded="xl" flat class="menu-surface">
        <v-card-text class="pb-0">
          <div class="d-flex align-center mb-2">
            <v-avatar size="40" :color="avatarUrl ? undefined : 'primary'" class="me-3">
              <v-img v-if="avatarUrl" :src="avatarUrl" />
              <span v-else class="text-body-1 font-weight-medium">{{ initials }}</span>
            </v-avatar>
            <div>
              <div class="text-body-2 font-weight-medium">{{ displayName }}</div>
              <div v-if="record?.email && displayName !== record.email" class="text-caption text-medium-emphasis">
                {{ record.email }}
              </div>
            </div>
          </div>
        </v-card-text>

        <v-divider />

        <v-list density="compact" nav>
          <v-list-item
            :to="profileUrl"
            prepend-icon="mdi-account-outline"
            title="Profile"
          />

          <!-- Theme: follows the OS unless a mode is chosen explicitly -->
          <v-list-item prepend-icon="mdi-theme-light-dark" title="Theme" rounded="lg">
            <template #append>
              <ThemeToggle />
            </template>
          </v-list-item>
        </v-list>

        <v-divider />

        <v-list density="compact" nav>
          <v-list-item
            prepend-icon="mdi-logout"
            title="Logout"
            @click="logout"
          />
        </v-list>
      </v-card>
    </v-menu>
  </template>

  <v-btn v-else variant="text" to="/login" prepend-icon="mdi-login">
    Login
  </v-btn>
</template>

<script setup>

const config = useAppConfig();
const { record, isLoggedIn, displayName, avatarUrl, initials, logout } = useCurrentUser();

const mounted = ref(false);
onMounted(() => { mounted.value = true; });

const profileUrl = computed(() => config.nuxtBase?.profileUrl || "/profile");
</script>

<style scoped>
.menu-surface {
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 12px 32px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.07);
}
</style>

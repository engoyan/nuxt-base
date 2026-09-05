<template>
  <v-app>
    <v-app-bar flat density="compact" color="surface">
      <v-btn
        icon="mdi-arrow-left"
        variant="text"
        @click="goBack"
      />
      <v-app-bar-title class="text-body-1">
        <slot name="title" />
      </v-app-bar-title>
      <template #append>
        <div class="d-flex align-center mr-3">
          <slot name="app-bar-append">
            <AdminUserMenu />
          </slot>
        </div>
      </template>
    </v-app-bar>

    <v-main>
      <slot>
        <NuxtPage />
      </slot>
    </v-main>
  </v-app>
</template>

<script setup>
const router = useRouter();

function goBack() {
  if (window.history.length > 1) {
    router.back();
  } else {
    navigateTo("/admin");
  }
}
</script>

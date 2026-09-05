<template>
  <v-app>
    <LoginForm
      collection="admin"
      :login-images="config?.nuxtBase?.loginImages"
      :login-image="config?.nuxtBase?.loginImage"
      image-position="right"
      :image-overlay-items="[config.nuxtBase?.title || 'App', 'Admin Login']"
    />
  </v-app>
</template>

<script setup>
const config = useAppConfig();

useHead({
  title: "Admin Login",
});

definePageMeta({
  layout: false,
});
</script>

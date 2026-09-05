<template>
  <LoginForm
    :login-images="config?.nuxtBase?.loginImages"
    :login-image="config?.nuxtBase?.loginImage"
    image-position="right"
    collection="admin"
    :image-overlay-items="[config.nuxtBase?.title || 'App', 'Admin Login']"
  />
</template>

<script setup>
const config = useAppConfig();

useHead({
  title: "Admin Login",
});

definePageMeta({
  layout: "blank",
});
</script>

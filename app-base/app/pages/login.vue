<template>
  <LoginForm
    :login-images="config?.nuxtBase?.loginImages"
    :login-image="config?.nuxtBase?.loginImage"
    image-position="right"
    :image-overlay-items="[config.nuxtBase?.title || 'App', 'Login']"
  />
</template>

<script setup>
const config = useAppConfig();

useHead({
  title: "Login",
});

definePageMeta({
  layout: "blank",
});
</script>

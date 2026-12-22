<template>
  <div
    class="theme-toggle d-inline-flex align-center pa-1 rounded-lg"
    role="radiogroup"
    aria-label="Theme preference"
  >
    <v-icon-btn
      v-for="o in options"
      :key="o.value"
      :icon="o.icon"
      :active="preference === o.value"
      :aria-label="o.label"
      :aria-checked="preference === o.value"
      role="radio"
      size="28"
      icon-size="16"
      rounded="md"
      base-variant="text"
      active-variant="flat"
      active-color="primary"
      class="theme-toggle__btn"
      v-tooltip="o.label"
      @click="set(o.value)"
    />
  </div>
</template>

<script setup>
const { preference, set, options } = useThemePreference();
</script>

<style scoped>
.theme-toggle {
  background: rgba(var(--v-theme-on-surface), 0.06);
  gap: 2px;
}
.theme-toggle__btn {
  transition: background-color 0.15s ease, color 0.15s ease;
}
</style>

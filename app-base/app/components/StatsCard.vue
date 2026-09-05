<template>
  <v-card :color="color" variant="tonal">
    <v-card-text class="d-flex align-center">
      <v-avatar :color="color" size="48" class="mr-4">
        <v-icon color="white">{{ icon }}</v-icon>
      </v-avatar>
      <div class="flex-grow-1">
        <div class="text-h5 font-weight-bold">{{ value }}</div>
        <div class="text-body-2 text-medium-emphasis">{{ label }}</div>
      </div>
      <div v-if="trend !== undefined" class="text-right">
        <v-icon
          :color="trend >= 0 ? 'success' : 'error'"
          size="small"
        >
          {{ trend >= 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
        </v-icon>
        <div
          class="text-caption"
          :class="trend >= 0 ? 'text-success' : 'text-error'"
        >
          {{ trend >= 0 ? '+' : '' }}{{ trend }}%
        </div>
        <div v-if="trendLabel" class="text-caption text-medium-emphasis">
          {{ trendLabel }}
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, required: true },
  color: { type: String, default: "primary" },
  trend: { type: Number, default: undefined },
  trendLabel: { type: String, default: "" },
});
</script>

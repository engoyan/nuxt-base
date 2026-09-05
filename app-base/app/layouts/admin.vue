<template>
  <AdminLayout>
    <template #drawer-append>
      <slot name="drawer-append" />
    </template>
    <template #title>
      <slot name="title" />
    </template>
    <template #app-bar-append>
      <slot name="app-bar-append" />
    </template>
  </AdminLayout>
</template>

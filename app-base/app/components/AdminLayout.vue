<template>
  <v-app>
    <ClientOnly>
      <!-- ═══ Side Navigation ═══ -->
      <v-navigation-drawer
        v-if="!layout.bottomNav || !mobile"
        v-model="drawer"
        :rail="rail && !mobile"
        :permanent="!mobile"
        :temporary="mobile"
        color="surface"
        :width="260"
      >
        <!-- Brand -->
        <v-list density="compact" nav class="px-2">
          <v-list-item
            :title="rail ? undefined : (layout.title || 'Admin')"
            :prepend-icon="rail ? 'mdi-menu' : undefined"
            rounded="lg"
            @click="rail = !rail"
          >
            <template v-if="!rail && layout.logo" #prepend>
              <v-avatar :image="layout.logo" size="32" rounded="lg" class="mr-2" />
            </template>
            <template v-if="!rail" #append>
              <v-btn icon="mdi-chevron-left" variant="text" size="small" @click.stop="rail = true" />
            </template>
          </v-list-item>
        </v-list>

        <v-divider class="mb-1" />

        <!-- Nav sections -->
        <template v-for="section in navSections" :key="section.key">
          <v-list-subheader v-if="!rail && section.title" class="text-uppercase mt-3 px-6 text-caption font-weight-bold" style="letter-spacing: 0.08em">
            {{ section.title }}
          </v-list-subheader>

          <v-list nav density="compact" class="px-2">
            <template v-for="item in section.items" :key="item.to || item.title">
              <!-- Simple item (no children) -->
              <v-list-item
                v-if="!item.children?.length"
                :to="item.to"
                :href="item.href"
                :prepend-icon="item.icon"
                :title="item.title"
                :subtitle="rail ? undefined : item.subtitle"
                color="primary"
                link
                rounded="lg"
              >
                <template v-if="item.badge" #append>
                  <v-badge :content="item.badge" color="error" inline />
                </template>
              </v-list-item>

              <!-- Nested group -->
              <v-list-group v-else :value="item.title">
                <template #activator="{ props: groupProps }">
                  <v-list-item
                    v-bind="groupProps"
                    :prepend-icon="item.icon"
                    :title="item.title"
                    rounded="lg"
                  />
                </template>
                <v-list-item
                  v-for="child in item.children"
                  :key="child.to || child.title"
                  :to="child.to"
                  :href="child.href"
                  :prepend-icon="child.icon"
                  :title="child.title"
                  color="primary"
                  link
                  rounded="lg"
                >
                  <template v-if="child.badge" #append>
                    <v-badge :content="child.badge" color="error" inline />
                  </template>
                </v-list-item>
              </v-list-group>
            </template>
          </v-list>
        </template>

        <!-- Spacer pushes footer items to bottom -->
        <v-spacer />

        <template #append>
          <v-divider />
          <v-list nav density="compact" class="px-2">
            <!-- Layer-injected bottom items -->
            <slot name="drawer-append" />
            <v-list-item
              prepend-icon="mdi-logout"
              title="Logout"
              rounded="lg"
              @click="logout"
            />
          </v-list>
        </template>
      </v-navigation-drawer>

      <!-- ═══ App Bar ═══ -->
      <v-app-bar flat density="compact" color="surface" :order="0">
        <!-- Hamburger on mobile -->
        <v-app-bar-nav-icon v-if="mobile" @click="drawer = !drawer" />

        <v-app-bar-title v-if="!topBarItems.length || mobile" class="text-body-1">
          <slot name="title" />
        </v-app-bar-title>

        <!-- Top-bar nav items (desktop only) -->
        <template v-if="!mobile && topBarItems.length">
          <div class="d-flex align-center ga-1 ml-2">
            <template v-for="item in topBarItems" :key="item.to || item.title">
              <!-- Simple button -->
              <v-btn
                v-if="!item.children?.length"
                :to="item.to"
                :href="item.href"
                :prepend-icon="item.icon"
                variant="text"
                size="small"
                class="text-none"
              >
                {{ item.title }}
              </v-btn>

              <!-- Dropdown menu -->
              <v-menu v-else open-on-hover :close-on-content-click="true" :open-delay="150">
                <template #activator="{ props: menuProps }">
                  <v-btn
                    v-bind="menuProps"
                    :prepend-icon="item.icon"
                    append-icon="mdi-chevron-down"
                    variant="text"
                    size="small"
                    class="text-none"
                  >
                    {{ item.title }}
                  </v-btn>
                </template>
                <v-list density="compact" min-width="200" rounded="lg" elevation="3">
                  <v-list-item
                    v-for="child in item.children"
                    :key="child.to || child.title"
                    :to="child.to"
                    :href="child.href"
                    :prepend-icon="child.icon"
                    :title="child.title"
                    :subtitle="child.subtitle"
                    link
                    rounded="lg"
                  />
                </v-list>
              </v-menu>
            </template>
          </div>
        </template>

        <v-spacer />

        <template #append>
          <div class="d-flex align-center mr-3">
            <slot name="app-bar-append">
              <AdminUserMenu />
            </slot>
          </div>
        </template>
      </v-app-bar>
    </ClientOnly>

    <!-- ═══ Main Content ═══ -->
    <v-main class="admin-main">
      <v-container
        v-if="!adminReady"
        class="d-flex align-center justify-center"
        style="min-height: 60vh"
      >
        <v-progress-circular indeterminate color="primary" />
      </v-container>
      <v-container v-else fluid class="pa-4 pa-md-6">
        <slot>
          <NuxtPage />
        </slot>
      </v-container>
    </v-main>

    <!-- ═══ Bottom Navigation (mobile) ═══ -->
    <ClientOnly>
      <v-bottom-navigation
        v-if="layout.bottomNav && mobile"
        grow
        color="primary"
      >
        <v-btn
          v-for="item in bottomNavVisible"
          :key="item.to || item.title"
          :to="item.to"
          :value="item.to"
        >
          <v-icon>{{ item.icon }}</v-icon>
          <span class="text-caption">{{ item.title }}</span>
        </v-btn>

        <!-- Overflow menu for extra items -->
        <v-menu v-if="bottomNavOverflow.length" location="top">
          <template #activator="{ props: menuProps }">
            <v-btn v-bind="menuProps" value="__more">
              <v-icon>mdi-dots-vertical</v-icon>
              <span class="text-caption">More</span>
            </v-btn>
          </template>
          <v-list density="compact">
            <v-list-item
              v-for="item in bottomNavOverflow"
              :key="item.to || item.title"
              :to="item.to"
              :prepend-icon="item.icon"
              :title="item.title"
              link
            />
            <v-divider />
            <v-list-item
              prepend-icon="mdi-logout"
              title="Logout"
              @click="logout"
            />
          </v-list>
        </v-menu>
      </v-bottom-navigation>
    </ClientOnly>
    <SnackbarProvider />
  </v-app>
</template>

<script setup>
/**
 * AdminLayout2 — Multi-layer nested navigation layout.
 *
 * Layers contribute nav items via app.config.ts:
 *
 *   admin: {
 *     nav: [
 *       {
 *         section: "Content",        // optional group label in sidebar
 *         placement: "sidebar",      // "sidebar" | "topbar" | "both" (default: "sidebar")
 *         order: 10,                 // sort order (lower = first)
 *         items: [
 *           { title: "Maps", to: "/admin/maps", icon: "mdi-map" },
 *           {
 *             title: "Media",
 *             icon: "mdi-multimedia",
 *             children: [
 *               { title: "Library", to: "/admin/media", icon: "mdi-folder-open" },
 *               { title: "Upload", to: "/admin/media/upload", icon: "mdi-upload" },
 *             ],
 *           },
 *         ],
 *       },
 *     ],
 *     layout: {
 *       title: "Admin",
 *       logo: "/logo.svg",        // optional brand logo
 *       bottomNav: true,          // enable mobile bottom nav
 *       bottomNavMax: 4,          // visible items before overflow
 *     },
 *   }
 *
 * Falls back to admin.sidebar (flat array) for backward compatibility.
 */

import { useDisplay } from "vuetify";

const config = useAppConfig();
const { mobile } = useDisplay();
const { currentUser, logout } = useAdmin();
const adminReady = useState("sync:adminReady", () => false);
const drawer = ref(true);
const rail = ref(false);

// ── Layout options ──────────────────────────────────────────────
const layout = computed(() => ({
  title: config.admin?.layout?.title || config.admin?.title || "Admin",
  logo: config.admin?.layout?.logo || null,
  bottomNav: config.admin?.layout?.bottomNav ?? false,
  bottomNavMax: config.admin?.layout?.bottomNavMax ?? 4,
}));

// ── Build nav from config ───────────────────────────────────────
const navSections = computed(() => {
  const nav = config.admin?.nav;

  // New nested format
  if (nav?.length) {
    return [...nav]
      .sort((a, b) => (a.order ?? 50) - (b.order ?? 50))
      .map((section, i) => ({
        key: section.section || `section-${i}`,
        title: section.section || null,
        items: section.items || [],
        placement: section.placement || "sidebar",
      }))
      .filter((s) => s.placement === "sidebar" || s.placement === "both");
  }

  // Backward compat: flat admin.sidebar array
  const sidebar = config.admin?.sidebar || [];
  if (sidebar.length) {
    return [{ key: "main", title: null, items: sidebar }];
  }

  return [];
});

// Top-bar items (placement "topbar" or "both")
const topBarItems = computed(() => {
  const nav = config.admin?.nav;
  if (!nav?.length) return [];
  return nav
    .filter((s) => s.placement === "topbar" || s.placement === "both")
    .sort((a, b) => (a.order ?? 50) - (b.order ?? 50))
    .flatMap((s) => s.items || []);
});

// Bottom nav: flatten all sidebar items (top-level only) for mobile
const allFlatItems = computed(() => {
  const items = [];
  for (const section of navSections.value) {
    for (const item of section.items) {
      if (item.to) items.push(item);
      // Include first child of groups as representative
      else if (item.children?.[0]?.to) {
        items.push({ ...item, to: item.children[0].to });
      }
    }
  }
  return items;
});

const bottomNavVisible = computed(() =>
  allFlatItems.value.slice(0, layout.value.bottomNavMax)
);
const bottomNavOverflow = computed(() =>
  allFlatItems.value.slice(layout.value.bottomNavMax)
);

const initials = computed(() =>
  (currentUser.value?.email || currentUser.value?.name || "A")
    .charAt(0)
    .toUpperCase()
);
</script>

<style scoped>
.admin-main {
  background: rgba(var(--v-theme-on-surface), 0.028);
  min-height: 100vh;
}
</style>

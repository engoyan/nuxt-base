interface StatItem {
  label: string;
  value: number | string;
  icon: string;
  color?: string;
  trend?: number;
  trendLabel?: string;
}

export const useAdmin = () => {
  const config = useAppConfig();
  const stats = ref<StatItem[]>([]);
  const loading = ref(false);

  function getPb() {
    try {
      return usePocketBase();
    } catch {
      return null;
    }
  }

  async function fetchStats(
    collections: { name: string; label: string; icon: string; color?: string }[]
  ): Promise<StatItem[]> {
    const pb = getPb();
    loading.value = true;

    try {
      const results: StatItem[] = [];

      for (const col of collections) {
        let count: number | string = 0;
        if (pb) {
          try {
            const list = await pb.collection(col.name).getList(1, 1);
            count = list.totalItems;
          } catch {
            count = "N/A";
          }
        }

        results.push({
          label: col.label,
          value: count,
          icon: col.icon,
          color: col.color || "primary",
        });
      }

      stats.value = results;
      return results;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    const pb = getPb();
    if (pb) {
      pb.authStore.clear();
    }
    navigateTo("/login");
  }

  const currentUser = computed(() => {
    const pb = getPb();
    return pb?.authStore?.record || null;
  });

  const isAuthenticated = computed(() => {
    const pb = getPb();
    return pb?.authStore?.isValid || false;
  });

  const sidebarItems = computed(() => {
    const main = config.admin?.sidebar || [];
    const append = config.admin?.sidebarAppend || [];
    return [...main, ...append];
  });

  return {
    stats,
    loading: readonly(loading),
    currentUser,
    isAuthenticated,
    sidebarItems,
    fetchStats,
    logout,
  };
};

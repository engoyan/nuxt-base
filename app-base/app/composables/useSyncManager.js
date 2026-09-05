const _handlers = [];
let _adminSynced = false;
let _authWatcherSetUp = false;

/**
 * Register a data sync handler from any layer.
 * @param {() => Promise<void>} syncFn  - fetches data + subscribes to PB realtime
 * @param {() => void} [unsyncFn]       - unsubscribes from PB realtime
 * @param {{ scope?: "all" | "admin" }} [opts]
 */
export function registerSync(syncFn, unsyncFn, opts = {}) {
  const scope = opts.scope || "all";
  _handlers.push({ syncFn, unsyncFn, scope });
}

/**
 * Central sync manager — watches auth state and coordinates
 * all registered layer syncs with scoped loading.
 *
 * - "all" scope: syncs immediately on auth
 * - "admin" scope: syncs lazily on first /admin route visit
 */
export function useSyncManager() {
  const ready = useState("sync:ready", () => false);
  const adminReady = useState("sync:adminReady", () => false);

  function setupAuthWatcher() {
    if (_authWatcherSetUp) return;
    _authWatcherSetUp = true;

    const pb = usePocketBase();

    pb.authStore.onChange((token) => {
      if (token && pb.authStore.isValid) {
        syncCore();
      } else {
        resetAll();
      }
    });

    if (pb.authStore.isValid) {
      syncCore();
    } else {
      ready.value = true;
    }
  }

  async function syncCore() {
    ready.value = false;
    const coreHandlers = _handlers.filter((h) => h.scope === "all");
    await Promise.allSettled(coreHandlers.map((h) => h.syncFn()));
    ready.value = true;
  }

  async function syncAdmin() {
    if (_adminSynced) return;
    _adminSynced = true;
    adminReady.value = false;
    const adminHandlers = _handlers.filter((h) => h.scope === "admin");
    const timeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const withTimeout = (p, ms) => Promise.race([p, timeout(ms)]);
    await Promise.allSettled(adminHandlers.map((h) => withTimeout(h.syncFn(), 10000)));
    adminReady.value = true;
  }

  function resetAll() {
    for (const h of _handlers) {
      try { h.unsyncFn?.(); } catch {}
    }
    _adminSynced = false;
    ready.value = false;
    adminReady.value = false;
  }

  function setupRouteWatcher() {
    const route = useRoute();
    const pb = usePocketBase();

    // Watch both route path and ready state (which flips after auth).
    // This ensures admin sync triggers even when the user logs in
    // while already on an /admin/* route (e.g. /admin/login → /admin).
    watch(
      [() => route.path, ready],
      ([path]) => {
        if (path.startsWith("/admin") && pb.authStore.isValid && !_adminSynced) {
          syncAdmin();
        }
      },
      { immediate: true },
    );
  }

  return { ready, adminReady, setupAuthWatcher, setupRouteWatcher, syncAdmin, resetAll };
}

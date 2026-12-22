import User from "../models/User";

export default defineNuxtPlugin(() => {
  registerSync(
    async () => {
      await User.sync({ sort: "-created" }).catch((err) =>
        console.warn("[sync-manager] users sync failed:", err?.message),
      );
    },
    () => {
      try {
        User.unsubscribe();
      } catch {}
      try {
        useRepo(User).flush();
      } catch {}
    },
    { scope: "admin" },
  );

  const { setupAuthWatcher, setupRouteWatcher } = useSyncManager();
  setupAuthWatcher();
  setupRouteWatcher();
});

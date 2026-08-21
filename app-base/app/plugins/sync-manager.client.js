export default defineNuxtPlugin(() => {
  const { setupAuthWatcher, setupRouteWatcher } = useSyncManager();
  setupAuthWatcher();
  setupRouteWatcher();
});

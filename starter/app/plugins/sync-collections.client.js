// Register BaseModel subclasses here to auto-load and subscribe to PocketBase realtime updates.
// Example:
//   import Task from "@/models/Task";
//   const SYNC_MODELS = [Task];
const SYNC_MODELS = [];

export default defineNuxtPlugin(async () => {
  if (!SYNC_MODELS.length) return;
  await Promise.all(
    SYNC_MODELS.map((Model) =>
      Model.sync().catch((err) =>
        console.warn(`[sync] ${Model.entity}:`, err?.message),
      ),
    ),
  );
});

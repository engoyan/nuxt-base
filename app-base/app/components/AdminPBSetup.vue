<template>
  <v-alert
    v-if="needsSetup"
    type="error"
    variant="tonal"
    class="mb-4"
    prominent
    closable
  >
    <template #title>Collections Not Found</template>
    <template #text>
      <p class="mb-2">
        Missing collections: <strong>{{ missingCollections.join(", ") }}</strong>.
        Click below to create them automatically.
      </p>
      <v-btn
        prepend-icon="mdi-database-import"
        color="error"
        variant="flat"
        :loading="loading"
        @click="runSetup"
      >
        Import Collections
      </v-btn>
    </template>
  </v-alert>
</template>

<script setup>
const props = defineProps({
  schema: { type: Array, required: true },
});

const pb = usePocketBase();
const needsSetup = ref(false);
const missingCollections = ref([]);
const loading = ref(false);

onMounted(async () => {
  try {
    const names = props.schema.map((c) => c.name).filter(Boolean);
    for (const name of names) {
      try {
        const existing = await pb.collections.getOne(name);
        await syncFields(name, existing);
      } catch {
        missingCollections.value.push(name);
      }
    }
    needsSetup.value = missingCollections.value.length > 0;
  } catch (err) {
    console.warn("[AdminPBSetup] check failed:", err);
    needsSetup.value = true;
    missingCollections.value = props.schema.map((c) => c.name);
  }
});

async function syncFields(name, existing) {
  const schemaDef = props.schema.find((c) => c.name === name);
  if (!schemaDef?.fields) return;

  const existingNames = new Set(existing.fields?.map((f) => f.name) || []);
  const missing = schemaDef.fields.filter((f) => !existingNames.has(f.name));
  if (!missing.length) return;

  const merged = [...(existing.fields || []), ...missing];
  try {
    await pb.collections.update(existing.id, { fields: merged });
    console.log(`[AdminPBSetup] ${name}: added fields ${missing.map((f) => f.name).join(", ")}`);
  } catch (err) {
    console.warn(`[AdminPBSetup] ${name}: field sync failed`, err);
  }
}

async function resolveRelationIds(collection) {
  if (!collection.fields) return collection;
  const resolved = { ...collection, fields: [...collection.fields] };
  for (let i = 0; i < resolved.fields.length; i++) {
    const f = resolved.fields[i];
    if (f.type === "relation" && f.collectionId && !f.collectionId.startsWith("pbc_")) {
      try {
        const target = await pb.collections.getOne(f.collectionId);
        resolved.fields[i] = { ...f, collectionId: target.id };
      } catch {
        console.warn(`[AdminPBSetup] Could not resolve collection "${f.collectionId}" for relation field "${f.name}"`);
      }
    }
  }
  return resolved;
}

async function runSetup() {
  loading.value = true;
  try {
    const toImport = props.schema.filter((c) =>
      missingCollections.value.includes(c.name),
    );
    for (const collection of toImport) {
      const resolved = await resolveRelationIds(collection);
      // Remove hardcoded id so PB generates a fresh one (avoids conflicts
      // with renamed/deleted collections that kept the same id).
      const { id: _id, ...payload } = resolved;
      try {
        await pb.collections.create(payload);
      } catch (err) {
        // If indexes conflict (e.g. renamed collection still owns the index
        // name), retry without indexes and log a warning.
        const indexErr = err?.data?.data?.indexes;
        if (indexErr && payload.indexes?.length) {
          console.warn(`[AdminPBSetup] ${payload.name}: index conflict, retrying without indexes`, indexErr);
          const { indexes: _idx, ...noIdx } = payload;
          await pb.collections.create(noIdx);
        } else {
          throw err;
        }
      }
    }
    needsSetup.value = false;
    missingCollections.value = [];
    AppMessage.success("Collections created successfully!");
  } catch (err) {
    console.error("[AdminPBSetup]", err);
    const detail = err?.data?.data
      ? Object.values(err.data.data).map((v) => v?.message || v?.[0]?.message || JSON.stringify(v)).join("; ")
      : err?.message || "unknown error";
    AppMessage.error("Failed to import collections: " + detail);
  } finally {
    loading.value = false;
  }
}
</script>

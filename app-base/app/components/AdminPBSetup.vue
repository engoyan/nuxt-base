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

  <v-alert
    v-if="ruleDrifts.length"
    type="warning"
    variant="tonal"
    class="mb-4"
    prominent
    closable
  >
    <template #title>Collection Rules Drift</template>
    <template #text>
      <p class="mb-2">
        Some collection rules are <strong>less restrictive</strong> than the schema defines:
      </p>
      <ul class="mb-2">
        <li v-for="d in ruleDrifts" :key="d">
          <code>{{ d }}</code>
        </li>
      </ul>
      <v-btn
        prepend-icon="mdi-shield-sync"
        color="warning"
        variant="flat"
        :loading="loading"
        @click="fixRules"
      >
        Fix Rules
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
const ruleDrifts = ref([]);
const ruleFixes = ref([]);
const loading = ref(false);

onMounted(async () => {
  try {
    const names = props.schema.map((c) => c.name).filter(Boolean);
    for (const name of names) {
      try {
        const existing = await pb.collections.getOne(name);
        await syncFields(name, existing);
        checkRules(name, existing);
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

const RULE_KEYS = ["listRule", "viewRule", "createRule", "updateRule", "deleteRule"];

function isStricter(schemaRule, liveRule) {
  // null (admin-only) is the strictest. If schema says null but live is
  // anything else, that's a drift toward less restriction.
  if (schemaRule === null && liveRule !== null) return true;
  return false;
}

function checkRules(name, existing) {
  const schemaDef = props.schema.find((c) => c.name === name);
  if (!schemaDef) return;
  for (const key of RULE_KEYS) {
    if (!(key in schemaDef)) continue;
    if (isStricter(schemaDef[key], existing[key])) {
      const label = `${name}.${key}: expected admin-only (null), got "${existing[key] ?? ""}"`;
      ruleDrifts.value.push(label);
      ruleFixes.value.push({ collectionId: existing.id, name, key, value: schemaDef[key] });
    }
  }
}

async function fixRules() {
  loading.value = true;
  try {
    // Group fixes by collection
    const byCollection = {};
    for (const fix of ruleFixes.value) {
      if (!byCollection[fix.collectionId]) byCollection[fix.collectionId] = { id: fix.collectionId, name: fix.name, patch: {} };
      byCollection[fix.collectionId].patch[fix.key] = fix.value;
    }
    for (const { id, name, patch } of Object.values(byCollection)) {
      await pb.collections.update(id, patch);
      console.log(`[AdminPBSetup] ${name}: fixed rules`, Object.keys(patch).join(", "));
    }
    ruleDrifts.value = [];
    ruleFixes.value = [];
    AppMessage.success("Collection rules fixed!");
  } catch (err) {
    console.error("[AdminPBSetup] rule fix failed", err);
    AppMessage.error("Failed to fix rules: " + (err?.message || "unknown error"));
  } finally {
    loading.value = false;
  }
}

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

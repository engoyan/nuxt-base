<template>
  <div>
    <div class="text-h5 font-weight-bold mb-4">User Management</div>

    <CrudView
      :items="items"
      :columns="columns"
      :fields="fields"
      :loading="loading"
      title=""
      @create="handleCreate"
      @update="handleUpdate"
      @delete="handleDelete"
    />
  </div>
</template>

<script setup>
definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

const columns = [
  { title: "Email", key: "email" },
  { title: "Name", key: "name" },
  { title: "Created", key: "created" },
  { title: "Verified", key: "verified" },
];

const fields = [
  { key: "email", label: "Email", type: "string", rules: [(v) => !!v || "Email is required"] },
  { key: "name", label: "Name", type: "string" },
  { key: "verified", label: "Verified", type: "boolean" },
];

const items = ref([]);
const loading = ref(false);

function getPb() {
  try {
    return usePocketBase();
  } catch {
    return null;
  }
}

async function fetchUsers() {
  const pb = getPb();
  if (!pb) return;

  try {
    loading.value = true;
    const result = await pb.collection("users").getList(1, 50);
    items.value = result.items;
  } catch (e) {
    console.warn("Failed to fetch users:", e);
  } finally {
    loading.value = false;
  }
}

async function handleCreate(data) {
  const pb = getPb();
  if (!pb) return;

  try {
    await pb.collection("users").create({
      ...data,
      password: "tempPassword123",
      passwordConfirm: "tempPassword123",
    });
    await fetchUsers();
  } catch (e) {
    console.error("Failed to create user:", e);
  }
}

async function handleUpdate(id, data) {
  const pb = getPb();
  if (!pb) return;

  try {
    await pb.collection("users").update(id, data);
    await fetchUsers();
  } catch (e) {
    console.error("Failed to update user:", e);
  }
}

async function handleDelete(id) {
  const pb = getPb();
  if (!pb) return;

  try {
    await pb.collection("users").delete(id);
    await fetchUsers();
  } catch (e) {
    console.error("Failed to delete user:", e);
  }
}

onMounted(() => fetchUsers());
</script>

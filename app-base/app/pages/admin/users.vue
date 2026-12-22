<template>
  <div class="pa-2">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">User Management</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          Create, edit, verify, reset passwords, and remove PocketBase users.
        </p>
      </div>
      <div class="d-flex align-center ga-2">
        <v-btn
          variant="tonal"
          icon="mdi-refresh"
          size="small"
          :loading="loading"
          v-tooltip="'Refresh'"
          @click="fetchUsers"
        />
        <v-btn
          color="primary"
          variant="flat"
          prepend-icon="mdi-account-plus"
          @click="openCreate"
        >
          New User
        </v-btn>
      </div>
    </div>

    <v-alert
      v-if="loadError"
      type="error"
      variant="tonal"
      rounded="lg"
      class="mb-4"
      closable
      @click:close="loadError = ''"
    >
      {{ loadError }}
    </v-alert>

    <v-card variant="outlined" rounded="lg">
      <div class="pa-3 border-b d-flex align-center ga-3">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search by email or name…"
          variant="outlined"
          density="compact"
          hide-details
          clearable
          style="max-width: 340px"
        />
        <v-spacer />
        <span class="text-caption text-medium-emphasis">
          {{ filteredUsers.length }} {{ filteredUsers.length === 1 ? "user" : "users" }}
        </span>
      </div>

      <v-data-table
        :headers="headers"
        :items="filteredUsers"
        :loading="loading"
        item-value="id"
        hover
      >
        <template #item.name="{ item }">
          <div class="d-flex align-center ga-3 py-1">
            <v-avatar size="32" color="primary" variant="tonal">
              <v-img v-if="avatarUrl(item)" :src="avatarUrl(item)" />
              <span v-else class="text-caption font-weight-bold">{{ initials(item) }}</span>
            </v-avatar>
            <div>
              <div class="text-body-2 font-weight-medium">{{ item.name || "—" }}</div>
              <div class="text-caption text-medium-emphasis">{{ item.email }}</div>
            </div>
          </div>
        </template>

        <template #item.verified="{ item }">
          <v-chip
            size="small"
            :color="item.verified ? 'success' : 'warning'"
            variant="tonal"
            class="cursor-pointer"
            :prepend-icon="item.verified ? 'mdi-check-circle-outline' : 'mdi-clock-outline'"
            @click="toggleVerified(item)"
          >
            {{ item.verified ? "Verified" : "Unverified" }}
          </v-chip>
        </template>

        <template #item.created="{ item }">
          <span class="text-caption text-medium-emphasis">{{ formatDate(item.created) }}</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex justify-end ga-1">
            <v-btn
              icon="mdi-pencil-outline"
              size="small"
              variant="text"
              v-tooltip="'Edit user'"
              @click="openEdit(item)"
            />
            <v-btn
              icon="mdi-key-variant"
              size="small"
              variant="text"
              v-tooltip="'Reset password'"
              @click="openResetPassword(item)"
            />
            <v-btn
              icon="mdi-delete-outline"
              size="small"
              variant="text"
              color="error"
              v-tooltip="'Delete user'"
              @click="openDelete(item)"
            />
          </div>
        </template>

        <template #no-data>
          <div class="py-8 text-center text-medium-emphasis">
            No users found. Click <strong>New User</strong> to add one.
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Create / Edit User Dialog -->
    <v-dialog v-model="formDialog" max-width="480">
      <v-card rounded="lg">
        <v-card-title class="pt-4 px-5">
          {{ editingUser ? "Edit User" : "New User" }}
        </v-card-title>
        <v-card-text class="px-5">
          <v-form ref="userForm" @submit.prevent="saveUser">
            <v-text-field
              v-model="formState.email"
              label="Email"
              type="email"
              variant="outlined"
              density="comfortable"
              :rules="[(v) => !!v || 'Email is required']"
              required
              class="mb-3"
            />
            <v-text-field
              v-model="formState.name"
              label="Name"
              variant="outlined"
              density="comfortable"
              class="mb-3"
            />

            <template v-if="!editingUser">
              <div class="d-flex align-start ga-2 mb-3">
                <v-password-input
                  v-model="formState.password"
                  label="Initial Password"
                  variant="outlined"
                  density="comfortable"
                  :rules="[
                    (v) => !!v || 'Password is required',
                    (v) => (v && v.length >= 8) || 'At least 8 characters',
                  ]"
                  class="flex-grow-1"
                />
                <v-btn
                  variant="tonal"
                  height="48"
                  icon="mdi-dice-5-outline"
                  v-tooltip="'Generate strong password'"
                  @click="formState.password = generatePassword()"
                />
                <v-btn
                  v-if="formState.password"
                  variant="tonal"
                  height="48"
                  icon="mdi-content-copy"
                  v-tooltip="'Copy password'"
                  @click="copyText(formState.password)"
                />
              </div>
            </template>

            <v-switch
              v-model="formState.verified"
              label="Verified account"
              color="primary"
              density="compact"
              hide-details
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-5 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="formDialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" :loading="saving" @click="saveUser">
            {{ editingUser ? "Save Changes" : "Create User" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Reset Password Dialog -->
    <v-dialog v-model="resetDialog" max-width="440">
      <v-card rounded="lg">
        <v-card-title class="pt-4 px-5">Reset Password</v-card-title>
        <v-card-subtitle class="px-5">
          {{ targetUser?.email }}
        </v-card-subtitle>
        <v-card-text class="px-5 pt-4">
          <div class="d-flex align-start ga-2">
            <v-password-input
              v-model="newPassword"
              label="New Password"
              variant="outlined"
              density="comfortable"
              :rules="[
                (v) => !!v || 'Password is required',
                (v) => (v && v.length >= 8) || 'At least 8 characters',
              ]"
              class="flex-grow-1"
            />
            <v-btn
              variant="tonal"
              height="48"
              icon="mdi-dice-5-outline"
              v-tooltip="'Generate strong password'"
              @click="newPassword = generatePassword()"
            />
            <v-btn
              v-if="newPassword"
              variant="tonal"
              height="48"
              icon="mdi-content-copy"
              v-tooltip="'Copy password'"
              @click="copyText(newPassword)"
            />
          </div>
        </v-card-text>
        <v-card-actions class="px-5 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="resetDialog = false">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            :disabled="!newPassword || newPassword.length < 8"
            @click="confirmResetPassword"
          >
            Update Password
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card rounded="lg">
        <v-card-title class="pt-4 px-5">Delete User</v-card-title>
        <v-card-text class="px-5">
          Permanently delete <strong>{{ targetUser?.email }}</strong>? This cannot be undone.
        </v-card-text>
        <v-card-actions class="px-5 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" :loading="saving" @click="confirmDelete">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Users" });

const pb = usePocketBase();
const snackbar = useSnackbar();

const headers = [
  { title: "User", key: "name" },
  { title: "Status", key: "verified", width: 140 },
  { title: "Created", key: "created", width: 170 },
  { title: "", key: "actions", sortable: false, align: "end", width: 130 },
];

const items = ref([]);
const loading = ref(false);
const saving = ref(false);
const loadError = ref("");
const search = ref("");

const formDialog = ref(false);
const resetDialog = ref(false);
const deleteDialog = ref(false);
const userForm = ref(null);
const editingUser = ref(null);
const targetUser = ref(null);
const newPassword = ref("");

const formState = reactive({
  email: "",
  name: "",
  password: "",
  verified: true,
});

const filteredUsers = computed(() => {
  const q = search.value?.trim().toLowerCase();
  if (!q) return items.value;
  return items.value.filter(
    (u) =>
      u.email?.toLowerCase().includes(q) ||
      u.name?.toLowerCase().includes(q),
  );
});

function avatarUrl(user) {
  if (!user?.avatar) return null;
  return pb.files.getURL(user, user.avatar, { thumb: "80x80" });
}

function initials(user) {
  const label = user.name || user.email || "?";
  const parts = label.split(/[\s@.]+/).filter(Boolean);
  return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : label[0].toUpperCase();
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function generatePassword(len = 16) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    snackbar.success("Copied to clipboard");
  } catch {
    snackbar.error("Could not copy to clipboard");
  }
}

async function fetchUsers() {
  loading.value = true;
  loadError.value = "";
  try {
    items.value = await pb.collection("users").getFullList({ sort: "-created" });
  } catch (err) {
    loadError.value = err?.response?.message || err?.message || "Failed to load users";
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingUser.value = null;
  formState.email = "";
  formState.name = "";
  formState.password = generatePassword();
  formState.verified = true;
  formDialog.value = true;
}

function openEdit(user) {
  editingUser.value = user;
  formState.email = user.email || "";
  formState.name = user.name || "";
  formState.password = "";
  formState.verified = !!user.verified;
  formDialog.value = true;
}

function openResetPassword(user) {
  targetUser.value = user;
  newPassword.value = generatePassword();
  resetDialog.value = true;
}

function openDelete(user) {
  targetUser.value = user;
  deleteDialog.value = true;
}

async function saveUser() {
  const { valid } = await userForm.value.validate();
  if (!valid) return;

  saving.value = true;
  try {
    if (editingUser.value) {
      await pb.collection("users").update(editingUser.value.id, {
        email: formState.email.trim(),
        name: formState.name.trim(),
        verified: formState.verified,
      });
      snackbar.success("User updated");
    } else {
      await pb.collection("users").create({
        email: formState.email.trim(),
        name: formState.name.trim(),
        password: formState.password,
        passwordConfirm: formState.password,
        verified: formState.verified,
        emailVisibility: true,
      });
      snackbar.success("User created");
    }
    formDialog.value = false;
    await fetchUsers();
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not save user");
  } finally {
    saving.value = false;
  }
}

async function toggleVerified(user) {
  try {
    await pb.collection("users").update(user.id, { verified: !user.verified });
    user.verified = !user.verified;
    snackbar.success(user.verified ? "User verified" : "User marked unverified");
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not update status");
  }
}

async function confirmResetPassword() {
  if (!targetUser.value || newPassword.value.length < 8) return;
  saving.value = true;
  try {
    await pb.collection("users").update(targetUser.value.id, {
      password: newPassword.value,
      passwordConfirm: newPassword.value,
    });
    resetDialog.value = false;
    snackbar.success("Password updated");
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not update password");
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!targetUser.value) return;
  saving.value = true;
  try {
    await pb.collection("users").delete(targetUser.value.id);
    deleteDialog.value = false;
    snackbar.success("User deleted");
    await fetchUsers();
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not delete user");
  } finally {
    saving.value = false;
  }
}

onMounted(fetchUsers);
</script>

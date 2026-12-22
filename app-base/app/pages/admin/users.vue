<template>
  <v-container fluid class="pa-2 pa-md-4" style="max-width: 1200px">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
      <div>
        <div class="d-flex align-center ga-2">
          <h1 class="text-h5 font-weight-bold">User Management</h1>
          <v-chip size="x-small" color="primary" variant="tonal">
            {{ items.length }} total
          </v-chip>
        </div>
        <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
          Create accounts, toggle verification, reset passwords, and manage access.
        </p>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn
          variant="tonal"
          rounded="lg"
          icon="mdi-refresh"
          size="small"
          :loading="loading"
          v-tooltip="'Refresh list'"
          @click="fetchUsers"
        />
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          prepend-icon="mdi-account-plus-outline"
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
      rounded="xl"
      class="mb-4"
      closable
      @click:close="loadError = ''"
    >
      {{ loadError }}
    </v-alert>

    <!-- Users Table Card -->
    <v-card variant="outlined" rounded="xl" class="overflow-hidden">
      <!-- Filter & Search Toolbar -->
      <div class="pa-4 border-b d-flex flex-wrap align-center ga-3">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search name, email, or ID…"
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
          clearable
          style="min-width: 240px; max-width: 340px"
        />

        <v-chip-group v-model="statusFilter" mandatory color="primary">
          <v-chip value="all" size="small" variant="tonal" filter>
            All ({{ items.length }})
          </v-chip>
          <v-chip value="verified" size="small" variant="tonal" filter>
            Verified ({{ verifiedCount }})
          </v-chip>
          <v-chip value="unverified" size="small" variant="tonal" filter>
            Unverified ({{ items.length - verifiedCount }})
          </v-chip>
        </v-chip-group>

        <v-spacer />
        <span class="text-caption text-medium-emphasis">
          Showing {{ filteredUsers.length }} of {{ items.length }}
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
          <div class="d-flex align-center ga-3 py-2">
            <v-avatar size="36" :color="avatarColor(item)" variant="tonal">
              <v-img v-if="avatarUrl(item)" :src="avatarUrl(item)" />
              <span v-else class="text-caption font-weight-bold">{{ initials(item) }}</span>
            </v-avatar>
            <div class="min-w-0">
              <div class="text-body-2 font-weight-medium text-truncate">
                {{ item.name || "Unnamed User" }}
              </div>
              <div class="text-caption text-medium-emphasis text-truncate">
                {{ item.email }}
              </div>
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
            v-tooltip="'Click to toggle verification'"
            @click="toggleVerified(item)"
          >
            {{ item.verified ? "Verified" : "Unverified" }}
          </v-chip>
        </template>

        <template #item.created="{ item }">
          <div class="text-caption text-medium-emphasis">{{ formatDate(item.created) }}</div>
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
          <div class="py-10 text-center">
            <v-avatar size="48" color="primary" variant="tonal" class="mb-3">
              <v-icon size="24">mdi-account-search-outline</v-icon>
            </v-avatar>
            <div class="text-subtitle-2 mb-1">
              {{ items.length ? "No matching users" : "No users yet" }}
            </div>
            <div class="text-caption text-medium-emphasis mb-4">
              {{
                items.length
                  ? "Try adjusting your search query or status filter."
                  : "Public signup is disabled — create users here so they can sign in."
              }}
            </div>
            <v-btn
              v-if="!items.length"
              color="primary"
              variant="flat"
              rounded="lg"
              size="small"
              prepend-icon="mdi-account-plus-outline"
              @click="openCreate"
            >
              Create First User
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Create / Edit User Dialog -->
    <v-dialog v-model="formDialog" max-width="480">
      <v-card rounded="xl">
        <div class="d-flex align-center ga-3 px-6 pt-5 pb-3">
          <v-avatar size="38" color="primary" variant="tonal" rounded="lg">
            <v-icon size="20">{{ editingUser ? "mdi-account-edit-outline" : "mdi-account-plus-outline" }}</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold">
              {{ editingUser ? "Edit User" : "Create User" }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ editingUser ? editingUser.email : "A strong password is pre-generated for you." }}
            </div>
          </div>
        </div>

        <v-divider />

        <v-card-text class="px-6 pt-5 pb-2">
          <v-form ref="userForm" @submit.prevent="saveUser">
            <v-text-field
              v-model="formState.email"
              label="Email"
              type="email"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              :rules="[(v) => !!v || 'Email is required']"
              required
              class="mb-3"
            />
            <v-text-field
              v-model="formState.name"
              label="Display Name"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              class="mb-3"
            />

            <template v-if="!editingUser">
              <div class="d-flex align-start ga-2 mb-3">
                <v-password-input
                  v-model="formState.password"
                  label="Initial Password"
                  variant="outlined"
                  density="comfortable"
                  rounded="lg"
                  :rules="[
                    (v) => !!v || 'Password is required',
                    (v) => (v && v.length >= 8) || 'At least 8 characters',
                  ]"
                  class="flex-grow-1"
                />
                <v-btn
                  variant="tonal"
                  rounded="lg"
                  height="48"
                  icon="mdi-dice-5-outline"
                  v-tooltip="'Generate new password'"
                  @click="formState.password = generatePassword()"
                />
                <v-btn
                  v-if="formState.password"
                  variant="tonal"
                  rounded="lg"
                  height="48"
                  icon="mdi-content-copy"
                  v-tooltip="'Copy password'"
                  @click="copyText(formState.password, 'Password copied')"
                />
              </div>
            </template>

            <v-switch
              v-model="formState.verified"
              label="Mark account as verified"
              color="primary"
              density="compact"
              hide-details
            />
          </v-form>
        </v-card-text>

        <v-card-actions class="px-6 pb-5 pt-2">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="formDialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" :loading="saving" @click="saveUser">
            {{ editingUser ? "Save Changes" : "Create User" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Reset Password Dialog -->
    <v-dialog v-model="resetDialog" max-width="460">
      <v-card rounded="xl">
        <div class="d-flex align-center ga-3 px-6 pt-5 pb-3">
          <v-avatar size="38" color="warning" variant="tonal" rounded="lg">
            <v-icon size="20">mdi-key-variant</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold">Reset Password</div>
            <div class="text-caption text-medium-emphasis">{{ targetUser?.email }}</div>
          </div>
        </div>

        <v-divider />

        <v-card-text class="px-6 pt-5 pb-2">
          <div class="d-flex align-start ga-2">
            <v-password-input
              v-model="newPassword"
              label="New Password"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              :rules="[
                (v) => !!v || 'Password is required',
                (v) => (v && v.length >= 8) || 'At least 8 characters',
              ]"
              class="flex-grow-1"
            />
            <v-btn
              variant="tonal"
              rounded="lg"
              height="48"
              icon="mdi-dice-5-outline"
              v-tooltip="'Generate new password'"
              @click="newPassword = generatePassword()"
            />
            <v-btn
              v-if="newPassword"
              variant="tonal"
              rounded="lg"
              height="48"
              icon="mdi-content-copy"
              v-tooltip="'Copy password'"
              @click="copyText(newPassword, 'Password copied')"
            />
          </div>
        </v-card-text>

        <v-card-actions class="px-6 pb-5 pt-2">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="resetDialog = false">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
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
    <v-dialog v-model="deleteDialog" max-width="430">
      <v-card rounded="xl">
        <div class="d-flex align-center ga-3 px-6 pt-5 pb-3">
          <v-avatar size="38" color="error" variant="tonal" rounded="lg">
            <v-icon size="20">mdi-delete-alert-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold">Delete User</div>
            <div class="text-caption text-medium-emphasis">This action cannot be undone.</div>
          </div>
        </div>
        <v-card-text class="px-6 pt-2">
          Permanently remove <strong>{{ targetUser?.email }}</strong>?
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" :loading="saving" @click="confirmDelete">
            Delete User
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Users" });

const route = useRoute();
const router = useRouter();
const pb = usePocketBase();
const snackbar = useSnackbar();

const headers = [
  { title: "User", key: "name" },
  { title: "Status", key: "verified", width: 150 },
  { title: "Created", key: "created", width: 160 },
  { title: "", key: "actions", sortable: false, align: "end", width: 140 },
];

const items = ref([]);
const loading = ref(false);
const saving = ref(false);
const loadError = ref("");
const search = ref("");
const statusFilter = ref("all");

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

const verifiedCount = computed(() => items.value.filter((u) => u.verified).length);

const filteredUsers = computed(() => {
  const q = search.value?.trim().toLowerCase();
  return items.value.filter((u) => {
    if (statusFilter.value === "verified" && !u.verified) return false;
    if (statusFilter.value === "unverified" && u.verified) return false;
    if (!q) return true;
    return (
      u.email?.toLowerCase().includes(q) ||
      u.name?.toLowerCase().includes(q) ||
      u.id?.toLowerCase().includes(q)
    );
  });
});

const AVATAR_PALETTE = ["primary", "secondary", "info", "success", "warning", "purple", "teal"];
function avatarColor(user) {
  const seed = user?.email || user?.id || "";
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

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

async function copyText(text, label = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    snackbar.success(label);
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

onMounted(async () => {
  await fetchUsers();
  if (route.query.new === "1") {
    openCreate();
    router.replace({ query: {} });
  }
});
</script>

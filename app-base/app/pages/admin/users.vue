<template>
  <v-container fluid class="pa-0 mx-auto" style="max-width: 1160px">
    <!-- Page Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <div class="d-flex align-center ga-3">
          <h1 class="text-h5 font-weight-bold tracking-tight">User Management</h1>
          <v-chip size="small" color="primary" variant="tonal" class="font-weight-medium">
            {{ items.length }} {{ items.length === 1 ? "user" : "users" }}
          </v-chip>
        </div>
        <p class="text-body-2 text-medium-emphasis mt-1 mb-0">
          Synced live with PocketBase via Pinia ORM — create accounts, upload avatars, and manage access.
        </p>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn
          variant="tonal"
          rounded="lg"
          icon="mdi-refresh"
          size="small"
          height="40"
          width="40"
          :loading="refreshing"
          v-tooltip="'Refresh from PocketBase'"
          @click="refreshUsers"
        />
        <v-btn
          color="primary"
          variant="flat"
          rounded="lg"
          height="40"
          prepend-icon="mdi-account-plus-outline"
          class="text-none font-weight-medium px-5"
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
      class="mb-5"
      closable
      @click:close="loadError = ''"
    >
      {{ loadError }}
    </v-alert>

    <!-- Main Surface Card (no outline variant) -->
    <v-card flat rounded="xl" class="admin-surface overflow-hidden">
      <!-- Toolbar -->
      <div class="px-5 py-4 soft-divider-b d-flex flex-wrap align-center ga-3">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search name, email, or ID…"
          variant="solo-filled"
          flat
          density="compact"
          rounded="lg"
          hide-details
          clearable
          class="search-field"
        />

        <!-- Segmented Pill Filter -->
        <div class="filter-track d-inline-flex align-center pa-1 rounded-lg">
          <v-btn
            v-for="tab in filterTabs"
            :key="tab.value"
            size="small"
            rounded="md"
            :variant="statusFilter === tab.value ? 'flat' : 'text'"
            :color="statusFilter === tab.value ? 'surface' : undefined"
            class="text-none font-weight-medium filter-pill"
            :class="{ 'filter-pill--active': statusFilter === tab.value }"
            @click="statusFilter = tab.value"
          >
            {{ tab.label }}
            <span class="ml-1 text-caption opacity-70 tabular-nums">{{ tab.count }}</span>
          </v-btn>
        </div>

        <v-spacer />

        <span class="text-caption text-medium-emphasis tabular-nums">
          {{ filteredUsers.length }} of {{ items.length }}
        </span>
      </div>

      <!-- Users Data Table -->
      <v-data-table
        :headers="headers"
        :items="filteredUsers"
        :loading="refreshing"
        :hide-default-footer="filteredUsers.length <= 10"
        item-value="id"
        hover
        class="users-table bg-transparent"
      >
        <template #item.name="{ item }">
          <div class="d-flex align-center ga-3 py-3">
            <v-avatar size="40" :color="avatarColor(item)" variant="tonal">
              <v-img v-if="item.avatarUrl" :src="item.avatarUrl" cover />
              <span v-else class="text-caption font-weight-bold">{{ initials(item) }}</span>
            </v-avatar>
            <div class="min-w-0">
              <div class="text-body-2 font-weight-semibold text-truncate">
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
            class="cursor-pointer font-weight-medium"
            v-tooltip="'Click to toggle verification'"
            @click="toggleVerified(item)"
          >
            <template #prepend>
              <span
                class="status-dot mr-2"
                :class="item.verified ? 'bg-success' : 'bg-warning'"
              />
            </template>
            {{ item.verified ? "Verified" : "Unverified" }}
          </v-chip>
        </template>

        <template #item.created="{ item }">
          <div class="text-body-2 text-medium-emphasis tabular-nums">
            {{ formatDate(item.created) }}
          </div>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex justify-end ga-1">
            <v-btn
              icon="mdi-pencil-outline"
              size="small"
              variant="text"
              rounded="lg"
              v-tooltip="'Edit user'"
              @click="openEdit(item)"
            />
            <v-btn
              icon="mdi-key-variant"
              size="small"
              variant="text"
              rounded="lg"
              v-tooltip="'Reset password'"
              @click="openResetPassword(item)"
            />
            <v-btn
              icon="mdi-delete-outline"
              size="small"
              variant="text"
              rounded="lg"
              color="error"
              v-tooltip="'Delete user'"
              @click="openDelete(item)"
            />
          </div>
        </template>

        <template #no-data>
          <div class="py-12 px-4 text-center">
            <v-avatar size="56" color="primary" variant="tonal" class="mb-4">
              <v-icon size="26">
                {{ items.length ? "mdi-account-search-outline" : "mdi-account-multiple-plus-outline" }}
              </v-icon>
            </v-avatar>
            <div class="text-subtitle-1 font-weight-semibold mb-1">
              {{ items.length ? "No matching users" : "No users yet" }}
            </div>
            <div class="text-body-2 text-medium-emphasis mb-6 mx-auto" style="max-width: 380px">
              {{
                items.length
                  ? "Try clearing your search or switching the status filter."
                  : "Public signup is disabled. Create accounts here so team members can sign in."
              }}
            </div>
            <v-btn
              v-if="!items.length"
              color="primary"
              variant="flat"
              rounded="lg"
              prepend-icon="mdi-account-plus-outline"
              class="text-none font-weight-medium px-5"
              @click="openCreate"
            >
              Create First User
            </v-btn>
            <v-btn
              v-else
              variant="tonal"
              rounded="lg"
              class="text-none font-weight-medium"
              @click="search = ''; statusFilter = 'all'"
            >
              Reset Filters
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Create / Edit User Dialog -->
    <v-dialog v-model="formDialog" max-width="480" @after-leave="clearAvatarPreview">
      <v-card flat rounded="xl" class="dialog-surface pa-2">
        <div class="d-flex align-center ga-3 px-5 pt-5 pb-3">
          <v-avatar size="40" color="primary" variant="tonal" rounded="lg">
            <v-icon size="20">
              {{ editingUser ? "mdi-account-edit-outline" : "mdi-account-plus-outline" }}
            </v-icon>
          </v-avatar>
          <div class="min-w-0">
            <div class="text-subtitle-1 font-weight-bold">
              {{ editingUser ? "Edit User" : "Create User" }}
            </div>
            <div class="text-caption text-medium-emphasis text-truncate">
              {{ editingUser ? editingUser.email : "A strong initial password is pre-generated." }}
            </div>
          </div>
        </div>

        <v-card-text class="px-5 pt-3 pb-2">
          <v-form ref="userForm" @submit.prevent="saveUser">
            <!-- Avatar Picker -->
            <div class="d-flex align-center ga-4 pa-3 rounded-xl avatar-picker-row mb-4">
              <div class="avatar-trigger cursor-pointer" @click="triggerAvatarPicker">
                <v-avatar size="64" color="primary" variant="tonal">
                  <v-img v-if="displayedAvatarUrl" :src="displayedAvatarUrl" cover />
                  <span v-else-if="formState.name || formState.email" class="text-subtitle-1 font-weight-bold">
                    {{ initials(formState) }}
                  </span>
                  <v-icon v-else size="26">mdi-camera-plus-outline</v-icon>
                </v-avatar>
              </div>
              <div class="flex-grow-1 min-w-0">
                <div class="text-body-2 font-weight-semibold">Profile Photo</div>
                <div class="text-caption text-medium-emphasis mb-2">
                  PNG, JPG, WebP, or GIF · max 5 MB
                </div>
                <div class="d-flex align-center ga-2">
                  <v-btn
                    size="small"
                    variant="tonal"
                    color="primary"
                    rounded="lg"
                    prepend-icon="mdi-upload"
                    class="text-none font-weight-medium"
                    @click="triggerAvatarPicker"
                  >
                    {{ displayedAvatarUrl ? "Change" : "Upload photo" }}
                  </v-btn>
                  <v-btn
                    v-if="displayedAvatarUrl"
                    size="small"
                    variant="text"
                    color="error"
                    rounded="lg"
                    class="text-none"
                    @click="removeSelectedAvatar"
                  >
                    Remove
                  </v-btn>
                </div>
              </div>
              <input
                ref="avatarInput"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                class="d-none"
                aria-label="Upload avatar"
                @change="onAvatarSelected"
              />
            </div>

            <v-text-field
              v-model="formState.email"
              label="Email"
              type="email"
              variant="solo-filled"
              flat
              density="comfortable"
              rounded="lg"
              :rules="[(v) => !!v || 'Email is required']"
              required
              class="mb-2"
            />
            <v-text-field
              v-model="formState.name"
              label="Display Name"
              variant="solo-filled"
              flat
              density="comfortable"
              rounded="lg"
              class="mb-2"
            />

            <template v-if="!editingUser">
              <div class="d-flex align-start ga-2 mb-2">
                <v-password-input
                  v-model="formState.password"
                  label="Initial Password"
                  variant="solo-filled"
                  flat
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
                  width="48"
                  icon="mdi-dice-5-outline"
                  v-tooltip="'Generate new password'"
                  @click="formState.password = generatePassword()"
                />
                <v-btn
                  v-if="formState.password"
                  variant="tonal"
                  rounded="lg"
                  height="48"
                  width="48"
                  icon="mdi-content-copy"
                  v-tooltip="'Copy password'"
                  @click="copyText(formState.password, 'Password copied')"
                />
              </div>
            </template>

            <div class="d-flex align-center justify-space-between px-3 py-2 rounded-lg toggle-row mt-1">
              <div>
                <div class="text-body-2 font-weight-medium">Verified account</div>
                <div class="text-caption text-medium-emphasis">Allow immediate sign-in without email check</div>
              </div>
              <v-switch
                v-model="formState.verified"
                color="primary"
                density="compact"
                inset
                hide-details
              />
            </div>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-5 pb-4 pt-3">
          <v-spacer />
          <v-btn variant="text" rounded="lg" class="text-none" @click="formDialog = false">
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            :loading="saving"
            class="text-none font-weight-medium px-5"
            @click="saveUser"
          >
            {{ editingUser ? "Save Changes" : "Create User" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Reset Password Dialog -->
    <v-dialog v-model="resetDialog" max-width="440">
      <v-card flat rounded="xl" class="dialog-surface pa-2">
        <div class="d-flex align-center ga-3 px-5 pt-5 pb-3">
          <v-avatar size="40" color="warning" variant="tonal" rounded="lg">
            <v-icon size="20">mdi-key-variant</v-icon>
          </v-avatar>
          <div class="min-w-0">
            <div class="text-subtitle-1 font-weight-bold">Reset Password</div>
            <div class="text-caption text-medium-emphasis text-truncate">{{ targetUser?.email }}</div>
          </div>
        </div>

        <v-card-text class="px-5 pt-3 pb-2">
          <div class="d-flex align-start ga-2">
            <v-password-input
              v-model="newPassword"
              label="New Password"
              variant="solo-filled"
              flat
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
              width="48"
              icon="mdi-dice-5-outline"
              v-tooltip="'Generate new password'"
              @click="newPassword = generatePassword()"
            />
            <v-btn
              v-if="newPassword"
              variant="tonal"
              rounded="lg"
              height="48"
              width="48"
              icon="mdi-content-copy"
              v-tooltip="'Copy password'"
              @click="copyText(newPassword, 'Password copied')"
            />
          </div>
        </v-card-text>

        <v-card-actions class="px-5 pb-4 pt-3">
          <v-spacer />
          <v-btn variant="text" rounded="lg" class="text-none" @click="resetDialog = false">
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            :loading="saving"
            :disabled="!newPassword || newPassword.length < 8"
            class="text-none font-weight-medium px-5"
            @click="confirmResetPassword"
          >
            Update Password
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card flat rounded="xl" class="dialog-surface pa-2">
        <div class="d-flex align-center ga-3 px-5 pt-5 pb-2">
          <v-avatar size="40" color="error" variant="tonal" rounded="lg">
            <v-icon size="20">mdi-delete-alert-outline</v-icon>
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold">Delete User</div>
            <div class="text-caption text-medium-emphasis">This action cannot be undone.</div>
          </div>
        </div>
        <v-card-text class="px-5 pt-2 pb-2 text-body-2">
          Permanently remove <strong>{{ targetUser?.email }}</strong>?
        </v-card-text>
        <v-card-actions class="px-5 pb-4 pt-3">
          <v-spacer />
          <v-btn variant="text" rounded="lg" class="text-none" @click="deleteDialog = false">
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            rounded="lg"
            :loading="saving"
            class="text-none font-weight-medium px-5"
            @click="confirmDelete"
          >
            Delete User
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import User from "../../models/User";

definePageMeta({
  layout: "admin",
  middleware: ["admin-auth"],
});

useHead({ title: "Users" });

const route = useRoute();
const router = useRouter();
const snackbar = useSnackbar();
const userRepo = useRepo(User);

const headers = [
  { title: "User", key: "name" },
  { title: "Status", key: "verified", width: 150 },
  { title: "Created", key: "created", width: 160 },
  { title: "", key: "actions", sortable: false, align: "end", width: 140 },
];

// Reactive Pinia ORM collection (live-synced with PocketBase via sync-manager)
const items = computed(() =>
  [...userRepo.all()].sort((a, b) => (b.created || "").localeCompare(a.created || "")),
);

const refreshing = ref(false);
const saving = ref(false);
const loadError = ref("");
const search = ref("");
const statusFilter = ref("all");

const formDialog = ref(false);
const resetDialog = ref(false);
const deleteDialog = ref(false);
const userForm = ref(null);
const avatarInput = ref(null);
const editingUser = ref(null);
const targetUser = ref(null);
const newPassword = ref("");

const formState = reactive({
  email: "",
  name: "",
  password: "",
  verified: true,
  avatarFile: null,
  avatarPreviewUrl: "",
  removeAvatar: false,
});

const displayedAvatarUrl = computed(() => {
  if (formState.avatarPreviewUrl) return formState.avatarPreviewUrl;
  if (formState.removeAvatar) return "";
  return editingUser.value?.avatarUrl || "";
});

const verifiedCount = computed(() => items.value.filter((u) => u.verified).length);

const filterTabs = computed(() => [
  { value: "all", label: "All", count: items.value.length },
  { value: "verified", label: "Verified", count: verifiedCount.value },
  { value: "unverified", label: "Unverified", count: items.value.length - verifiedCount.value },
]);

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

function initials(user) {
  const label = user?.name || user?.email || "?";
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
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@%*-_";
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

function clearAvatarPreview() {
  if (formState.avatarPreviewUrl) {
    URL.revokeObjectURL(formState.avatarPreviewUrl);
    formState.avatarPreviewUrl = "";
  }
  formState.avatarFile = null;
  formState.removeAvatar = false;
  if (avatarInput.value) avatarInput.value.value = "";
}

function triggerAvatarPicker() {
  avatarInput.value?.click();
}

function onAvatarSelected(event) {
  const file = event.target?.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    snackbar.error("Please select an image file");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    snackbar.error("Image must be 5 MB or smaller");
    return;
  }
  if (formState.avatarPreviewUrl) URL.revokeObjectURL(formState.avatarPreviewUrl);
  formState.avatarFile = file;
  formState.avatarPreviewUrl = URL.createObjectURL(file);
  formState.removeAvatar = false;
}

function removeSelectedAvatar() {
  if (formState.avatarPreviewUrl) {
    URL.revokeObjectURL(formState.avatarPreviewUrl);
    formState.avatarPreviewUrl = "";
  }
  formState.avatarFile = null;
  formState.removeAvatar = true;
  if (avatarInput.value) avatarInput.value.value = "";
}

async function refreshUsers() {
  refreshing.value = true;
  loadError.value = "";
  try {
    await User.load({ sort: "-created" });
  } catch (err) {
    loadError.value = err?.response?.message || err?.message || "Failed to load users";
  } finally {
    refreshing.value = false;
  }
}

function openCreate() {
  clearAvatarPreview();
  editingUser.value = null;
  formState.email = "";
  formState.name = "";
  formState.password = generatePassword();
  formState.verified = true;
  formDialog.value = true;
}

function openEdit(user) {
  clearAvatarPreview();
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
      const payload = {
        email: formState.email.trim(),
        name: formState.name.trim(),
        verified: formState.verified,
      };
      if (formState.avatarFile) payload.avatar = formState.avatarFile;
      else if (formState.removeAvatar) payload.avatar = "";

      await User.update(editingUser.value.id, payload);
      snackbar.success("User updated");
    } else {
      const payload = {
        email: formState.email.trim(),
        name: formState.name.trim(),
        password: formState.password,
        passwordConfirm: formState.password,
        verified: formState.verified,
        emailVisibility: true,
      };
      if (formState.avatarFile) payload.avatar = formState.avatarFile;

      await User.create(payload);
      snackbar.success("User created");
    }
    formDialog.value = false;
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not save user");
  } finally {
    saving.value = false;
  }
}

async function toggleVerified(user) {
  try {
    const next = !user.verified;
    await User.update(user.id, { verified: next });
    snackbar.success(next ? "User verified" : "User marked unverified");
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not update status");
  }
}

async function confirmResetPassword() {
  if (!targetUser.value || newPassword.value.length < 8) return;
  saving.value = true;
  try {
    await User.update(targetUser.value.id, {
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
    await User.remove(targetUser.value.id);
    deleteDialog.value = false;
    snackbar.success("User deleted");
  } catch (err) {
    snackbar.error(err?.response?.message || err?.message || "Could not delete user");
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  if (route.query.new === "1") {
    openCreate();
    router.replace({ query: {} });
  }
});

onBeforeUnmount(() => {
  clearAvatarPreview();
});
</script>

<style scoped>
.admin-surface {
  background: rgb(var(--v-theme-surface));
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 4px 16px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
.dialog-surface {
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.16);
}
.soft-divider-b {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
.search-field {
  min-width: 240px;
  max-width: 320px;
}
.filter-track {
  background: rgba(var(--v-theme-on-surface), 0.05);
  gap: 2px;
}
.filter-pill {
  min-width: auto;
  padding-inline: 12px;
  height: 30px;
}
.filter-pill--active {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.avatar-picker-row {
  background: rgba(var(--v-theme-on-surface), 0.035);
}
.avatar-trigger {
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.avatar-trigger:hover {
  transform: scale(1.04);
  opacity: 0.92;
}
.toggle-row {
  background: rgba(var(--v-theme-on-surface), 0.035);
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  display: inline-block;
}
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
.tracking-tight {
  letter-spacing: -0.02em;
}
.users-table :deep(thead th) {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgba(var(--v-theme-on-surface), 0.55);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.06) !important;
}
.users-table :deep(tbody td) {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05) !important;
}
.users-table :deep(tbody tr:last-child td) {
  border-bottom: none !important;
}
.users-table :deep(.v-data-table-footer) {
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}
</style>

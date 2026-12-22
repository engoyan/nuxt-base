<template>
  <v-card
    :rounded="rounded"
    :flat="flat"
    :color="color"
    class="admin-collection d-flex flex-column"
    :class="{ 'admin-collection--fullheight': fullHeight }"
  >
    <v-toolbar :color="toolbarColor" density="comfortable" class="flex-shrink-0">
      <v-icon
        v-if="icon"
        class="ml-4"
      >{{ icon }}</v-icon>
      <v-toolbar-title>{{ title || model?.entity || 'Collection' }}</v-toolbar-title>
      <v-spacer />

      <v-expand-x-transition>
        <v-text-field
          v-show="searchExpanded"
          ref="searchField"
          v-model="search"
          density="compact"
          placeholder="Search..."
          prepend-inner-icon="mdi-magnify"
          variant="solo-filled"
          flat
          hide-details
          single-line
          class="me-2"
          style="max-width: 240px"
          @keydown.esc="searchExpanded = false"
        />
      </v-expand-x-transition>
      <v-btn
        v-if="view !== 'slot' && !noSearch && !searchExpanded"
        icon
        variant="text"
        @click="expandSearch"
        v-tooltip="'Search (Ctrl+F)'"
      >
        <v-icon>mdi-magnify</v-icon>
      </v-btn>

      <v-btn-toggle
        v-if="view !== 'slot'"
        v-model="currentView"
        mandatory
        density="compact"
        divided
        border
        rounded="lg"
        class="me-2"
      >
        <v-btn value="table" size="small">
          <v-icon size="18">mdi-format-list-bulleted</v-icon>
        </v-btn>
        <v-btn value="grid" size="small">
          <v-icon size="18">mdi-view-grid-outline</v-icon>
        </v-btn>
      </v-btn-toggle>

      <slot name="toolbar.actions">
        <v-btn
          v-if="allowAddItem"
          icon
          v-tooltip="'Add item'"
          @click="onAddItem"
        >
          <v-icon>mdi-plus</v-icon>
        </v-btn>
      </slot>
    </v-toolbar>

    <!-- Batch action bar -->
    <v-slide-y-transition>
      <v-toolbar
        v-if="selected.length > 0"
        density="compact"
        color="surface-variant"
        class="flex-shrink-0"
      >
        <v-checkbox
          :model-value="true"
          hide-details
          density="compact"
          class="ms-2 flex-grow-0"
          @click="selected = []"
        />
        <v-toolbar-title class="text-body-2 font-weight-medium">
          {{ selected.length }} selected
        </v-toolbar-title>
        <v-spacer />
        <v-btn
          variant="text"
          size="small"
          @click="selected = []"
        >Clear</v-btn>
        <v-btn
          variant="flat"
          size="small"
          color="error"
          prepend-icon="mdi-delete"
          class="me-2"
          @click="showDeleteConfirm = true"
        >Delete</v-btn>
      </v-toolbar>
    </v-slide-y-transition>

    <template v-if="view === 'slot'">
      <slot />
    </template>

    <template v-else>
      <ClientOnly>
        <!-- Table view -->
        <v-data-table
          v-if="currentView === 'table'"
          v-model="selected"
          :search="search"
          :headers="computedHeaders"
          :items="items"
          :loading="loading"
          :sort-by="[{ key: 'created', order: 'desc' }]"
          :items-per-page="itemsPerPage"
          show-select
          return-object
          fixed-header
          :height="fullHeight ? tableHeight : undefined"
          class="admin-collection__table flex-grow-1"
          @click:row="onRowClick"
        >
          <template
            v-for="(_, name) in filteredSlots"
            #[name]="slotData"
          >
            <slot
              :name="name"
              v-bind="slotData ?? {}"
            />
          </template>

          <template #item.actions="{ item }">
            <slot name="item.actions" :item="item">
              <v-menu>
                <template #activator="{ props: menuProps }">
                  <v-btn
                    v-bind="menuProps"
                    icon
                    variant="text"
                    size="small"
                    @click.stop
                  >
                    <v-icon size="18">mdi-dots-vertical</v-icon>
                  </v-btn>
                </template>
                <v-list density="compact" min-width="160">
                  <v-list-item
                    v-if="cardViewPath"
                    prepend-icon="mdi-eye"
                    title="View"
                    @click="router.push(`${cardViewPath}/${item.id}`)"
                  />
                  <v-list-item
                    v-if="editPath"
                    prepend-icon="mdi-pencil"
                    title="Edit"
                    @click="router.push(`${editPath}/${item.id}`)"
                  />
                  <v-divider class="my-1" />
                  <v-list-item
                    prepend-icon="mdi-delete"
                    title="Delete"
                    base-color="error"
                    @click="emit('item-action', { action: 'delete', item })"
                  />
                </v-list>
              </v-menu>
            </slot>
          </template>
        </v-data-table>

        <!-- Card/Grid view -->
        <v-data-iterator
          v-else
          :items="items"
          :search="search"
          :items-per-page="-1"
          :sort-by="[{ key: dateGroupKey, order: 'desc' }]"
        >
          <template #default="{ items: filteredItems }">
            <div
              class="admin-collection__grid flex-grow-1 overflow-y-auto pa-4"
              :style="fullHeight ? { maxHeight: tableHeight } : {}"
            >
              <template v-if="groupByDate">
                <template v-for="(group, gi) in groupItemsByDate(filteredItems)" :key="group.label">
                  <div class="text-subtitle-2 text-medium-emphasis mb-2 px-1" :class="gi === 0 ? 'mt-2' : 'mt-8'">{{ group.label }}</div>
                  <v-row>
                    <v-col
                      v-for="item in group.items"
                      :key="item.id"
                      cols="12"
                      sm="6"
                      md="4"
                      lg="3"
                    >
                      <slot name="card" :item="item">
                        <v-card rounded="lg" class="card-item" :loading="isLoading?.(item)" @click="onCardClick(item)">
                          <v-img v-if="item[itemImageKey]" :src="item[itemImageKey]" height="160" cover />
                          <v-card-title class="text-subtitle-2 d-flex align-center">
                            <span class="flex-grow-1 text-truncate">{{ item[itemTitleKey] || item.id }}</span>
                          </v-card-title>
                        </v-card>
                      </slot>
                    </v-col>
                  </v-row>
                </template>
              </template>

              <v-row v-else>
                <v-col
                  v-for="{ raw: item } in filteredItems"
                  :key="item.id"
                  cols="12"
                  sm="6"
                  md="4"
                  lg="3"
                >
                  <slot
                    name="card"
                    :item="item"
                  >
                    <v-card
                      rounded="lg"
                      class="card-item"
                      :loading="isLoading?.(item)"
                      @click="onCardClick(item)"
                    >
                      <v-img
                        v-if="item[itemImageKey]"
                        :src="item[itemImageKey]"
                        height="160"
                        cover
                      />
                      <v-card-title class="text-subtitle-2 d-flex align-center">
                        <span class="flex-grow-1 text-truncate">{{ item[itemTitleKey] || item.id }}</span>
                        <v-menu v-if="!noActions">
                          <template #activator="{ props: menuProps }">
                            <v-btn
                              v-bind="menuProps"
                              icon
                              variant="text"
                              size="x-small"
                              @click.stop
                            >
                              <v-icon size="16">mdi-dots-vertical</v-icon>
                            </v-btn>
                          </template>
                          <v-list density="compact" min-width="160">
                            <v-list-item
                              v-if="cardViewPath"
                              prepend-icon="mdi-eye"
                              title="View"
                              @click.stop="router.push(`${cardViewPath}/${item.id}`)"
                            />
                            <v-list-item
                              v-if="editPath"
                              prepend-icon="mdi-pencil"
                              title="Edit"
                              @click.stop="router.push(`${editPath}/${item.id}`)"
                            />
                            <v-divider class="my-1" />
                            <v-list-item
                              prepend-icon="mdi-delete"
                              title="Delete"
                              base-color="error"
                              @click.stop="emit('item-action', { action: 'delete', item })"
                            />
                          </v-list>
                        </v-menu>
                      </v-card-title>
                    </v-card>
                  </slot>
                </v-col>
              </v-row>
            </div>
          </template>
          <template #no-data>
            <div class="d-flex align-center justify-center pa-8 text-medium-emphasis">
              No items match your search
            </div>
          </template>
        </v-data-iterator>
      </ClientOnly>
    </template>

    <!-- Delete confirmation dialog -->
    <v-dialog v-model="showDeleteConfirm" max-width="400">
      <v-card rounded="xl">
        <v-card-title class="pt-5 d-flex align-center">
          <v-icon color="error" class="mr-2">mdi-delete-alert</v-icon>
          Delete {{ selected.length }} item{{ selected.length > 1 ? 's' : '' }}?
        </v-card-title>
        <v-card-text class="text-body-1">
          This action cannot be undone.
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="showDeleteConfirm = false">Cancel</v-btn>
          <v-btn
            color="error"
            variant="flat"
            prepend-icon="mdi-delete"
            rounded="lg"
            @click="confirmBatchDelete"
          >Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup>
const router = useRouter();

const props = defineProps({
  model: { type: Function, default: null },
  title: { type: String, default: "" },
  icon: { type: String, default: "" },
  rounded: { type: String, default: undefined },
  flat: { type: Boolean, default: false },
  color: { type: String, default: undefined },
  toolbarColor: { type: String, default: "" },
  view: { type: String, default: "table" },
  viewPath: { type: String, default: "" },
  cardViewPath: { type: String, default: "" },
  editPath: { type: String, default: "" },
  allowAddItem: { type: Boolean, default: true },
  noActions: { type: [Boolean, String], default: false },
  noSearch: { type: Boolean, default: false },
  fullHeight: { type: Boolean, default: true },
  itemTitleKey: { type: String, default: "title" },
  itemImageKey: { type: String, default: "image" },
  isLoading: { type: Function, default: null },
  tableAppendHeaders: { type: Array, default: () => [] },
  tableHeaders: { type: Array, default: null },
  editFields: { type: Array, default: () => [] },
  itemsPerPage: { type: Number, default: -1 },
  groupByDate: { type: [Boolean, String], default: false },
});

const emit = defineEmits(["select", "batch-delete", "item-action"]);
const slots = useSlots();

const search = ref("");
const searchExpanded = ref(false);
const searchField = ref(null);
const editingItem = ref(null);
const selected = ref([]);
const showDeleteConfirm = ref(false);
const tableHeight = ref("calc(100vh - 180px)");

const storageKey = computed(() => `adminCollection:${props.model?.entity || "default"}:viewMode`);
const currentView = ref(props.view === "grid" ? "grid" : "table");

onMounted(() => {
  const saved = localStorage.getItem(storageKey.value);
  if (saved) currentView.value = saved;
});

watch(currentView, (val) => {
  if (import.meta.client) localStorage.setItem(storageKey.value, val);
});

const repo = props.model ? useRepo(props.model) : null;
const items = computed(() => (repo ? repo.all() : []));
const synced = ref(false);
const loading = computed(() => repo && !synced.value);

watch(items, (val) => {
  if (val.length > 0) synced.value = true;
}, { immediate: true });

onMounted(() => {
  setTimeout(() => { synced.value = true; }, 2000);
});

function dateLabel(dateStr) {
  if (!dateStr) return "Unknown";
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const itemDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((today - itemDay) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const dateGroupKey = computed(() =>
  typeof props.groupByDate === "string" ? props.groupByDate : "created",
);

function groupItemsByDate(flatItems) {
  const map = new Map();
  for (const wrapped of flatItems) {
    const item = wrapped.raw || wrapped;
    const label = dateLabel(item[dateGroupKey.value]);
    if (!map.has(label)) map.set(label, []);
    map.get(label).push(item);
  }
  return [...map.entries()].map(([label, items]) => ({ label, items }));
}

const filteredSlots = computed(() => {
  const internal = new Set(["toolbar.actions", "card", "item.actions", "item.edit.embed-end"]);
  const result = {};
  for (const name in slots) {
    if (!internal.has(name)) result[name] = slots[name];
  }
  return result;
});

const baseHeaders = computed(() => {
  if (!props.model) return [];
  const hidden = new Set(["id", "created", "updated", "meta", "image", "src", "src_type", "favorite"]);
  const fileFields = new Set(Object.keys(props.model.fileFields || {}));
  const fieldDefs = props.model.fields();
  return Object.keys(fieldDefs)
    .filter((key) => !hidden.has(key) && !key.endsWith("Url") && !fileFields.has(key))
    .map((key) => ({
      title: key.replace(/_/g, " ").replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()).trim(),
      key,
      align: "start",
    }));
});

const computedHeaders = computed(() => {
  let headers;
  if (props.tableHeaders) {
    headers = [...props.tableHeaders];
  } else if (props.tableAppendHeaders.length) {
    const appendKeys = new Set(props.tableAppendHeaders.map((h) => h.key));
    const base = baseHeaders.value.filter((h) => !appendKeys.has(h.key));
    headers = [...base, ...props.tableAppendHeaders];
  } else {
    headers = baseHeaders.value;
  }
  if (!props.noActions) {
    headers = [...headers, { title: "", key: "actions", sortable: false, width: "48px", align: "end" }];
  }
  return headers;
});

function expandSearch() {
  searchExpanded.value = true;
  nextTick(() => searchField.value?.focus());
}

onMounted(() => {
  if (!import.meta.client) return;
  window.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  window.removeEventListener("keydown", onKeydown);
});

function onKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === "f") {
    if (props.view === "slot") return;
    e.preventDefault();
    expandSearch();
  }
}

function onRowClick(_, { item }) {
  if (props.cardViewPath) {
    router.push(`${props.cardViewPath}/${item.id}`);
  } else {
    emit("select", item);
  }
}

function onCardClick(item) {
  if (props.cardViewPath) {
    router.push(`${props.cardViewPath}/${item.id}`);
  } else {
    emit("select", item);
  }
}

function confirmBatchDelete() {
  const ids = selected.value.map((item) => item.id);
  emit("batch-delete", ids);
  selected.value = [];
  showDeleteConfirm.value = false;
}

function onAddItem() {
  if (props.editPath) {
    router.push(props.editPath);
  } else {
    editingItem.value = {};
    emit("item-action", { action: "add", item: {} });
  }
}
</script>

<style scoped>
.admin-collection--fullheight {
  height: calc(100vh - 100px);
}
.admin-collection__table {
  overflow: auto;
}
.card-item {
  cursor: pointer;
  transition: transform 0.15s ease;
}
.card-item:hover {
  transform: translateY(-2px);
}
</style>

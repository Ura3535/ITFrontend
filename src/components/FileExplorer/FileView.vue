<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

const props = defineProps({
  files: Array,
  layout: String,
  isLoading: Boolean,
  selected: Set,
});

const emit = defineEmits([
  "navigate",
  "download",
  "delete",
  "toggleSelect",
  "clearSelection",
  "sort",
  "selectRange",
  "moveItems",
]);

const openMenuFor = ref(null);
const lastSelectedIndex = ref(null);

const formatDate = (d) => {
  if (!d) return "—";
  return new Date(d).toLocaleString("uk-UA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const humanSize = (b) => {
  if (typeof b !== "number") return "—";
  if (b === 0) return "0 B";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / 1024 / 1024).toFixed(2) + " MB";
};

const iconFor = (f) => {
  if (f.type === "directory") return "📁";
  const ext = (f.name.split(".").pop() || "").toLowerCase();

  if (["png", "jpg", "jpeg", "gif", "bmp", "webp", "svg"].includes(ext))
    return "🖼️";
  if (["pdf", "doc", "docx", "txt", "md"].includes(ext)) return "📄";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜️";
  if (["mp4", "avi", "mov", "mkv"].includes(ext)) return "🎬";
  if (["mp3", "wav", "ogg"].includes(ext)) return "🎵";

  return "🗎";
};

const handleItemClick = (file, index, event) => {
  event.stopPropagation();

  if (event.ctrlKey || event.metaKey) {
    emit("toggleSelect", file);
    lastSelectedIndex.value = index;
  } else if (event.shiftKey && lastSelectedIndex.value !== null) {
    emit("selectRange", { start: lastSelectedIndex.value, end: index });
  } else {
    if (!props.selected.has(file)) {
      emit("clearSelection");
      emit("toggleSelect", file);
    }
    lastSelectedIndex.value = index;
  }
};

const onDragStart = (event, file) => {
  if (!props.selected.has(file)) {
    emit("clearSelection");
    emit("toggleSelect", file);
  }

  const itemsToDrag = props.files.filter((f) => props.selected.has(f));
  const dragData = {
    files: itemsToDrag.filter((f) => f.type === "file").map((f) => f.id),
    folders: itemsToDrag.filter((f) => f.type === "directory").map((f) => f.id),
  };

  event.dataTransfer.effectAllowed = "copyMove";
  event.dataTransfer.setData("application/json", JSON.stringify(dragData));

  if (itemsToDrag.length === 1 && itemsToDrag[0].type === "file") {
    const f = itemsToDrag[0];
    const downloadUrl = `${window.location.protocol}//${window.location.hostname}:5205/api/File/download/${f.id}`;
    event.dataTransfer.setData(
      "DownloadURL",
      `application/octet-stream:${f.name}:${downloadUrl}`
    );
  }
};

const onDrop = (event, targetFolder) => {
  const data = event.dataTransfer.getData("application/json");
  if (!data) return;

  try {
    const parsed = JSON.parse(data);
    emit("moveItems", { ...parsed, targetId: targetFolder.id });
  } catch (e) {
    console.error(e);
  }
};

const toggleMenu = (f, ev) => {
  ev.stopPropagation();
  openMenuFor.value = openMenuFor.value === f.id ? null : f.id;
};

const closeMenu = () => (openMenuFor.value = null);

onMounted(() => document.addEventListener("click", closeMenu));
onBeforeUnmount(() => document.removeEventListener("click", closeMenu));
</script>

<template>
  <main class="main-area" @click="$emit('clearSelection')">
    <div v-if="isLoading" class="loading">Завантаження...</div>
    <div v-else-if="!files.length" class="empty">Ця папка порожня</div>

    <div v-if="layout === 'list' && !isLoading" class="list-view">
      <div class="list-header">
        <div class="col name" @click="$emit('sort', 'name')">Ім'я</div>
        <div class="col date" @click="$emit('sort', 'date')">Змінено</div>
        <div class="col created">Створено</div>
        <div class="col size" @click="$emit('sort', 'size')">Розмір</div>
        <div class="col actions"></div>
      </div>

      <div
        v-for="(f, index) in files"
        :key="f.id"
        class="list-row"
        :class="{ selected: selected.has(f) }"
        draggable="true"
        @dragstart="onDragStart($event, f)"
        @dragover.prevent
        @drop.stop="f.type === 'directory' ? onDrop($event, f) : null"
        @click="handleItemClick(f, index, $event)"
        @dblclick="$emit('navigate', f)"
        @contextmenu.prevent="
          handleItemClick(f, index, $event);
          toggleMenu(f, $event);
        "
      >
        <div class="col name">
          <span class="icon">{{ iconFor(f) }}</span>
          <span class="text-truncate">{{ f.name }}</span>
        </div>

        <div class="col date">
          {{ formatDate(f.date) }}
        </div>

        <div class="col created">
          {{ formatDate(f.createdAt) }}
        </div>

        <div class="col size">
          {{ humanSize(f.size) }}
        </div>

        <div class="col actions">
          <button class="btn-menu" @click.stop="toggleMenu(f, $event)">
            ⋮
          </button>

          <div v-if="openMenuFor === f.id" class="context-menu">
            <ul>
              <li @click="$emit('download', f, $event)">📥 Скачати</li>
              <li class="danger" @click="$emit('delete', f, $event)">
                🗑️ Видалити
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="layout === 'grid' && !isLoading" class="grid-view">
      <div
        v-for="(f, index) in files"
        :key="f.id"
        class="tile"
        :class="{ selected: selected.has(f) }"
        draggable="true"
        @dragstart="onDragStart($event, f)"
        @dragover.prevent
        @drop.stop="f.type === 'directory' ? onDrop($event, f) : null"
        @click="handleItemClick(f, index, $event)"
        @dblclick="$emit('navigate', f)"
        @contextmenu.prevent="
          handleItemClick(f, index, $event);
          toggleMenu(f, $event);
        "
      >
        <div class="tile-icon">{{ iconFor(f) }}</div>
        <div class="tile-name" :title="f.name">{{ f.name }}</div>

        <button class="btn-menu-tile" @click.stop="toggleMenu(f, $event)">
          ⋮
        </button>

        <div v-if="openMenuFor === f.id" class="context-menu">
          <ul>
            <li @click="$emit('download', f, $event)">📥 Скачати</li>
            <li class="danger" @click="$emit('delete', f, $event)">
              🗑️ Видалити
            </li>
          </ul>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.main-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  position: relative;
  user-select: none;
}

.loading,
.empty {
  text-align: center;
  color: #9ca3af;
  margin-top: 50px;
}

.list-header {
  display: flex;
  padding: 8px 12px;
  background: #fff;
  border-bottom: 1px solid #dadce0;
  font-size: 13px;
  color: #5f6368;
  font-weight: 500;
  cursor: pointer;
  position: sticky;
  top: 0;
  z-index: 10;
}

.list-row {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid #f1f3f4;
  cursor: pointer;
  background: white;
  transition: background 0.1s;
  font-size: 14px;
  color: #3c4043;
}

.list-row:hover {
  background: #f8f9fa;
}
.list-row.selected {
  background: #e8f0fe;
}

.col.name {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  overflow: hidden;
  padding-right: 10px;
}
.col.date,
.col.created {
  width: 180px;
  text-align: left;
  color: #5f6368;
  font-size: 13px;
}
.col.size {
  width: 100px;
  text-align: left;
  color: #5f6368;
  font-size: 13px;
}
.col.actions {
  width: 40px;
  position: relative;
  text-align: center;
}

.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 15px;
}

.tile {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 130px;
  transition: box-shadow 0.1s, background 0.1s;
}

.tile:hover {
  background-color: #f1f3f4;
}
.tile.selected {
  background-color: #e8f0fe;
  border-color: #1967d2;
}

.tile-icon {
  font-size: 2.5rem;
  margin-bottom: 10px;
  pointer-events: none;
}
.tile-name {
  font-size: 0.9rem;
  word-break: break-word;
  overflow: hidden;
  line-clamp: 2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  pointer-events: none;
}

.btn-menu,
.btn-menu-tile {
  background: none;
  border: none;
  cursor: pointer;
  font-weight: bold;
  color: #5f6368;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-menu:hover {
  background-color: rgba(0, 0, 0, 0.08);
}

.btn-menu-tile {
  position: absolute;
  top: 5px;
  right: 5px;
}

.context-menu {
  position: absolute;
  top: 80%;
  right: 0;
  background: white;
  border: 1px solid #dadce0;
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  z-index: 50;
  width: 160px;
  text-align: left;
  padding: 5px 0;
}

.context-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.context-menu li {
  padding: 8px 20px;
  font-size: 14px;
  cursor: pointer;
  color: #3c4043;
  display: flex;
  gap: 8px;
}
.context-menu li:hover {
  background: #f1f3f4;
}
.context-menu li.danger {
  color: #d93025;
}
</style>

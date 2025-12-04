<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";

const props = defineProps({
  currentDirName: String,
  canGoBack: Boolean,
  layout: String,
  sortKey: String,
  sortDir: String,
  filterType: String,
});

const emit = defineEmits([
  "goBack",
  "logout",
  "uploadFiles",
  "createFolder",
  "update:layout",
  "update:sortKey",
  "update:sortDir",
  "update:filterType",
]);

const userEmail = ref("Guest");

onMounted(() => {
  const token = localStorage.getItem("authToken");
  if (token) {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map(function (c) {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join("")
      );

      const payload = JSON.parse(jsonPayload);

      userEmail.value =
        payload.email ||
        payload[
          "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
        ] ||
        payload["unique_name"] ||
        "User";
    } catch (e) {
      console.error(e);
    }
  }
});

const userInitial = computed(() => userEmail.value.charAt(0).toUpperCase());

const showNewMenu = ref(false);
const showProfileMenu = ref(false);
const fileInput = ref(null);
const folderInput = ref(null);

const closeMenus = (e) => {
  if (!e.target.closest(".new-btn-wrapper")) showNewMenu.value = false;
  if (!e.target.closest(".profile-wrapper")) showProfileMenu.value = false;
};

onMounted(() => document.addEventListener("click", closeMenus));
onBeforeUnmount(() => document.removeEventListener("click", closeMenus));

const triggerFileUpload = () => {
  fileInput.value.click();
  showNewMenu.value = false;
};
const triggerFolderUpload = () => {
  folderInput.value.click();
  showNewMenu.value = false;
};
const triggerCreateFolder = () => {
  emit("createFolder");
  showNewMenu.value = false;
};
const handleFiles = (e) => {
  emit("uploadFiles", e.target.files);
  e.target.value = "";
};
const toggleSortDir = () => {
  emit("update:sortDir", props.sortDir === "asc" ? "desc" : "asc");
};
</script>

<template>
  <div class="topbar">
    <div class="left-section">
      <button
        v-if="canGoBack"
        @click="$emit('goBack')"
        class="nav-btn"
        title="Назад"
      >
        ⬅
      </button>
      <h2 class="folder-title">
        <span v-if="!canGoBack" class="home-icon">🏠 Home</span>
        <span v-else>{{ currentDirName }}</span>
      </h2>
    </div>

    <div class="middle-section">
      <div class="new-btn-wrapper">
        <button class="btn-new" @click="showNewMenu = !showNewMenu">
          <span class="plus">+</span> <span>Створити</span>
        </button>
        <div v-if="showNewMenu" class="dropdown-menu shadow">
          <div class="menu-item" @click="triggerCreateFolder">
            📁 Нова папка
          </div>
          <div class="separator"></div>
          <div class="menu-item" @click="triggerFileUpload">
            📄 Завантажити файли
          </div>
          <div class="menu-item" @click="triggerFolderUpload">
            📂 Завантажити папку
          </div>
        </div>
      </div>

      <div class="divider"></div>

      <div class="tool-group">
        <select
          :value="filterType"
          @change="$emit('update:filterType', $event.target.value)"
          class="select-std"
        >
          <option value="all">Всі файли</option>
          <option value="image">Зображення</option>
          <option value="text">Текст</option>
          <option value="variant16">Варіант16 (.cpp, .png)</option>
        </select>

        <div class="sort-wrapper">
          <select
            :value="sortKey"
            @change="$emit('update:sortKey', $event.target.value)"
            class="select-std"
          >
            <option value="name">Ім'я</option>
            <option value="size">Розмір</option>
            <option value="date">Дата</option>
          </select>
          <button class="icon-btn" @click="toggleSortDir">
            {{ sortDir === "asc" ? "⬆️" : "⬇️" }}
          </button>
        </div>
      </div>

      <div class="divider"></div>

      <div class="layout-buttons">
        <button
          :class="{ active: layout === 'list' }"
          @click="$emit('update:layout', 'list')"
        >
          📋
        </button>
        <button
          :class="{ active: layout === 'grid' }"
          @click="$emit('update:layout', 'grid')"
        >
          🔲
        </button>
      </div>
    </div>

    <div class="right-section">
      <div class="profile-wrapper">
        <div class="avatar" @click="showProfileMenu = !showProfileMenu">
          {{ userInitial }}
        </div>
        <div v-if="showProfileMenu" class="dropdown-menu profile-menu shadow">
          <div class="user-info">
            <div class="avatar-small">{{ userInitial }}</div>
            <div class="email-text">{{ userEmail }}</div>
          </div>
          <div class="separator"></div>
          <div class="menu-item danger" @click="$emit('logout')">🚪 Вийти</div>
        </div>
      </div>
    </div>

    <input
      type="file"
      ref="fileInput"
      multiple
      style="display: none"
      @change="handleFiles"
    />
    <input
      type="file"
      ref="folderInput"
      webkitdirectory
      directory
      multiple
      style="display: none"
      @change="handleFiles"
    />
  </div>
</template>

<style scoped>
.topbar {
  height: 64px;
  padding: 0 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.left-section {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 200px;
}
.nav-btn {
  background: #f1f3f4;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}
.folder-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 500;
  color: #444;
}
.home-icon {
  color: #1a73e8;
}
.middle-section {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  justify-content: center;
}
.divider {
  width: 1px;
  height: 24px;
  background: #e0e0e0;
  margin: 0 5px;
}
.new-btn-wrapper {
  position: relative;
}
.btn-new {
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  border: 1px solid #dadce0;
  border-radius: 24px;
  padding: 6px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #3c4043;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}
.plus {
  font-size: 20px;
  color: #ea4335;
  line-height: 1;
}
.tool-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 2px;
}
.select-std {
  border: 1px solid #dadce0;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 13px;
  color: #3c4043;
  outline: none;
  cursor: pointer;
  background: white;
}
.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 4px;
}
.layout-buttons button {
  padding: 5px 10px;
  border: 1px solid #dadce0;
  background: white;
  cursor: pointer;
}
.layout-buttons button.active {
  background: #e8f0fe;
  color: #1a73e8;
  border-color: #d2e3fc;
}
.right-section {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.profile-wrapper {
  position: relative;
}
.avatar {
  width: 36px;
  height: 36px;
  background: #673ab7;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  cursor: pointer;
  user-select: none;
}
.dropdown-menu {
  position: absolute;
  top: 115%;
  background: white;
  border: 1px solid #dadce0;
  border-radius: 8px;
  padding: 6px 0;
  z-index: 100;
  min-width: 200px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
}
.profile-menu {
  right: 0;
  min-width: 240px;
}
.menu-item {
  padding: 10px 16px;
  font-size: 14px;
  color: #3c4043;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
}
.menu-item:hover {
  background: #f1f3f4;
}
.menu-item.danger {
  color: #d93025;
}
.separator {
  height: 1px;
  background: #e0e0e0;
  margin: 4px 0;
}
.user-info {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}
.avatar-small {
  width: 48px;
  height: 48px;
  background: #673ab7;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
}
.email-text {
  font-size: 14px;
  color: #5f6368;
  font-weight: 500;
}
</style>

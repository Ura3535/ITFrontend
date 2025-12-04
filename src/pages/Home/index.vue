<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useApi } from "@/composables/useApi";
import { useRouter, useRoute } from "vue-router";

import ExplorerTopbar from "@/components/FileExplorer/ExplorerTopbar.vue";
import ExplorerSidebar from "@/components/FileExplorer/ExplorerSidebar.vue";
import FileView from "@/components/FileExplorer/FileView.vue";
import FilePreviewModal from "@/components/FileExplorer/FilePreviewModal.vue";

const router = useRouter();
const route = useRoute();
const { fetchData } = useApi();
const API_BASE_URL = "https://talkable-unthrifty-temple.ngrok-free.dev/api";

const currentParentId = ref(null);
const currentDirName = ref("Мої файли");
const parentOfCurrentDir = ref(null);
const files = ref([]);

const page = ref("my");
const layout = ref("list");
const isLoading = ref(false);
const isDragActive = ref(false);

const sortKey = ref("name");
const sortDir = ref("asc");
const filterType = ref("all");

const selected = ref(new Set());
const isCreatingDir = ref(false);
const newDirName = ref("");

const showPreviewModal = ref(false);
const previewFile = ref(null);
const previewUrl = ref("");
const previewText = ref("");

const loadData = async () => {
  isLoading.value = true;
  files.value = [];
  selected.value.clear();

  const folderIdFromUrl = route.params.id || null;
  currentParentId.value = folderIdFromUrl;

  try {
    const params = folderIdFromUrl ? { parentId: folderIdFromUrl } : {};
    const data = await fetchData("/File/content", { method: "GET", params });

    const dirs = (data.directories || []).map((d) => ({
      ...d,
      id: d.id || d.Id,
      name: d.name || d.Name,
      type: "directory",
      size: 0,
      date: d.updatedAt || d.UpdatedAt || d.createdAt || d.CreatedAt,
      createdAt: d.createdAt || d.CreatedAt,
    }));

    const fls = (data.files || []).map((f) => ({
      ...f,
      id: f.id || f.Id,
      name: f.name || f.Name,
      type: "file",
      size: f.size || f.Size || 0,
      date: f.updatedAt || f.UpdatedAt || f.createdAt || f.CreatedAt,
      createdAt: f.createdAt || f.CreatedAt,
    }));

    files.value = [...dirs, ...fls];

    if (data.currentDirectory) {
      currentDirName.value =
        data.currentDirectory.name || data.currentDirectory.Name;
      parentOfCurrentDir.value =
        data.currentDirectory.parentDirectoryId ||
        data.currentDirectory.ParentDirectoryId ||
        null;
    } else {
      currentDirName.value = "Мої файли";
      parentOfCurrentDir.value = null;
    }
  } catch (error) {
    console.error(error);
    if (folderIdFromUrl) router.push({ name: "Home" });
  } finally {
    isLoading.value = false;
  }
};

watch(
  () => route.params.id,
  () => loadData()
);
onMounted(() => loadData());

const handleGoHome = () => {
  router.push({ name: "Home" });
};

const goBack = () => {
  if (parentOfCurrentDir.value)
    router.push({ name: "Folder", params: { id: parentOfCurrentDir.value } });
  else router.push({ name: "Home" });
};

const getExtension = (name) =>
  name ? name.split(".").pop().toLowerCase() : "";
const isImage = (name) =>
  ["png", "jpg", "jpeg", "gif", "bmp", "webp", "svg"].includes(
    getExtension(name)
  );
const isText = (name) =>
  [
    "txt",
    "md",
    "json",
    "xml",
    "js",
    "css",
    "html",
    "cs",
    "py",
    "logs",
    "doc",
    "docx",
    "pdf",
    "cpp",
    "sln",
  ].includes(getExtension(name));
const isXml = (name) =>
  ["xml", "csproj", "config", "xaml"].includes(getExtension(name));

const filteredFiles = computed(() => {
  let list = files.value.filter((f) => {
    if (f.type === "directory") return true;

    if (filterType.value === "image") return isImage(f.name);
    if (filterType.value === "text") return isText(f.name);
    if (filterType.value === "variant16")
      return ["cpp", "png"].includes(getExtension(f.name));

    return true;
  });

  const m = sortDir.value === "asc" ? 1 : -1;
  list.sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;

    let valA = a[sortKey.value];
    let valB = b[sortKey.value];

    if (sortKey.value === "date") {
      valA = new Date(valA || 0).getTime();
      valB = new Date(valB || 0).getTime();
    } else if (typeof valA === "string") {
      return valA.localeCompare(valB) * m;
    }

    return (valA - valB) * m;
  });

  return list;
});

const openPreview = async (file) => {
  previewFile.value = file;
  previewUrl.value = "";
  previewText.value = "";

  if (isImage(file.name)) {
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE_URL}/File/download/${file.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      previewUrl.value = URL.createObjectURL(blob);
      showPreviewModal.value = true;
    } catch (e) {
      alert("Error loading image");
    }
  } else if (isText(file.name) || isXml(file.name)) {
    try {
      const data = await fetchData(`/File/content-text/${file.id}`);
      previewText.value = data.content;
      showPreviewModal.value = true;
    } catch (e) {
      alert("Error loading text");
    }
  } else {
    download(file);
  }
};

const closePreview = () => {
  showPreviewModal.value = false;
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = "";
  previewText.value = "";
  previewFile.value = null;
};

const saveTextContent = async ({ fileId, content }) => {
  try {
    await fetchData(`/File/content-text/${fileId}`, {
      method: "PUT",
      body: { content },
    });
    alert("Saved!");
    await loadData();
  } catch (e) {
    alert("Error saving");
  }
};

const navigateTo = (item) => {
  if (item.type === "directory")
    router.push({ name: "Folder", params: { id: item.id } });
  else openPreview(item);
};

const createDirectory = async () => {
  if (!newDirName.value.trim()) return;
  try {
    await fetchData(
      `/File/create-directory?parentId=${
        currentParentId.value || ""
      }&name=${encodeURIComponent(newDirName.value)}`,
      { method: "POST" }
    );
    newDirName.value = "";
    isCreatingDir.value = false;
    await loadData();
  } catch (e) {
    alert("Error: " + e.message);
  }
};

const uploadFiles = async (fileObjects) => {
  if (!fileObjects || fileObjects.length === 0) return;
  const formData = new FormData();

  let filesToUpload = [];
  if (fileObjects instanceof FileList) {
    for (let i = 0; i < fileObjects.length; i++) {
      const f = fileObjects[i];
      filesToUpload.push({ file: f, path: f.webkitRelativePath || f.name });
    }
  } else {
    filesToUpload = fileObjects;
  }

  filesToUpload.forEach((obj) => {
    formData.append("files", obj.file);
    formData.append("relativePaths", obj.path);
  });

  try {
    const queryParams = currentParentId.value
      ? { parentId: currentParentId.value }
      : {};
    await fetchData("/File/upload", {
      method: "POST",
      body: formData,
      params: queryParams,
    });
    await loadData();
  } catch (e) {
    alert("Error upload");
  }
};

const handleInputUpload = (fileList) => uploadFiles(fileList);

const moveItems = async ({ files: fileIds, folders: folderIds, targetId }) => {
  try {
    await fetchData("/File/move", {
      method: "PUT",
      body: { fileIds, folderIds, TargetFolderId: targetId },
    });
    await loadData();
  } catch (e) {
    alert("Error move: " + e.message);
  }
};

const deleteItem = async (file) => {
  const items = selected.value.has(file) ? [...selected.value] : [file];
  if (!confirm(`Delete ${items.length}?`)) return;
  try {
    for (const i of items)
      await fetchData(`/File/delete/${i.id}`, { method: "DELETE" });
    await loadData();
  } catch (e) {
    alert("Error delete");
  }
};

const download = async (file) => {
  try {
    const token = localStorage.getItem("authToken");
    const res = await fetch(`${API_BASE_URL}/File/download/${file.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true",
      },
    });
    if (!res.ok) throw new Error("404");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.type === "directory" ? `${file.name}.zip` : file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  } catch (e) {
    alert("Error download");
  }
};

const toggleSelect = (f) => {
  if (selected.value.has(f)) selected.value.delete(f);
  else selected.value.add(f);
};
const selectRange = ({ start, end }) => {
  const list = filteredFiles.value;
  const lower = Math.min(start, end);
  const upper = Math.max(start, end);
  selected.value.clear();
  for (let i = lower; i <= upper; i++) {
    if (list[i]) selected.value.add(list[i]);
  }
};
const handleSort = (key) => {
  if (sortKey.value === key)
    sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  else {
    sortKey.value = key;
    sortDir.value = "asc";
  }
};
const logout = () => {
  localStorage.removeItem("authToken");
  router.push({ name: "Login" });
};

const onDragOver = (e) => {
  const hasFiles = e.dataTransfer.types.includes("Files");
  const isInternal = e.dataTransfer.types.includes("application/json");
  if (hasFiles && !isInternal) isDragActive.value = true;
};
const onDragLeave = (e) => {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  isDragActive.value = false;
};
const onDrop = async (e) => {
  isDragActive.value = false;
  if (e.dataTransfer.types.includes("application/json")) return;
  const items = e.dataTransfer.items;
  if (!items) return;
  const filesAccumulator = [];
  const traverseFileTree = (item, path = "") => {
    return new Promise((resolve) => {
      if (item.isFile) {
        item.file((file) => {
          filesAccumulator.push({ file: file, path: path + file.name });
          resolve();
        });
      } else if (item.isDirectory) {
        const dirReader = item.createReader();
        const readEntries = () => {
          dirReader.readEntries(async (entries) => {
            if (entries.length > 0) {
              const promises = entries.map((entry) =>
                traverseFileTree(entry, path + item.name + "/")
              );
              await Promise.all(promises);
              readEntries();
            } else {
              resolve();
            }
          });
        };
        readEntries();
      } else {
        resolve();
      }
    });
  };
  const promises = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i].webkitGetAsEntry();
    if (item) promises.push(traverseFileTree(item));
  }
  await Promise.all(promises);
  uploadFiles(filesAccumulator);
};
</script>

<template>
  <div
    class="explorer-root"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <ExplorerTopbar
      :currentDirName="currentDirName"
      :canGoBack="!!currentParentId"
      v-model:layout="layout"
      v-model:sortKey="sortKey"
      v-model:sortDir="sortDir"
      v-model:filterType="filterType"
      @goBack="goBack"
      @logout="logout"
      @createFolder="isCreatingDir = true"
      @uploadFiles="handleInputUpload"
    />

    <div v-if="isCreatingDir" class="create-dir-row">
      <input
        v-model="newDirName"
        placeholder="Назва нової папки..."
        @keyup.enter="createDirectory"
        class="input-std"
        autoFocus
      />
      <button class="btn-sm primary" @click="createDirectory">Створити</button>
      <button class="btn-sm" @click="isCreatingDir = false">❌</button>
    </div>

    <div v-if="isDragActive" class="drag-overlay">
      <div class="drag-msg">Відпустіть файли для завантаження</div>
    </div>

    <div class="content">
      <ExplorerSidebar
        v-model:currentPage="page"
        @navigateHome="handleGoHome"
      />

      <FileView
        :files="filteredFiles"
        :layout="layout"
        :isLoading="isLoading"
        :selected="selected"
        @navigate="navigateTo"
        @download="download"
        @delete="deleteItem"
        @toggleSelect="toggleSelect"
        @clearSelection="selected.clear()"
        @selectRange="selectRange"
        @sort="handleSort"
        @moveItems="moveItems"
      />
    </div>

    <FilePreviewModal
      :isOpen="showPreviewModal"
      :file="previewFile"
      :previewUrl="previewUrl"
      :textContent="previewText"
      @close="closePreview"
      @save="saveTextContent"
    />
  </div>
</template>

<style scoped>
.explorer-root {
  font-family: sans-serif;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #f9fafb;
  color: #333;
}
.content {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.create-dir-row {
  padding: 10px 20px;
  background: #eff6ff;
  display: flex;
  gap: 10px;
  border-bottom: 1px solid #dbeafe;
}
.create-dir-row input {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  outline: none;
}
.btn-sm {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}
.btn-sm.primary {
  background: #3b82f6;
  color: white;
  border-color: #2563eb;
}
.drag-overlay {
  position: absolute;
  inset: 0;
  background: rgba(59, 130, 246, 0.1);
  border: 4px dashed #3b82f6;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(2px);
}
.drag-msg {
  font-size: 1.5rem;
  color: #2563eb;
  font-weight: bold;
  pointer-events: none;
}
</style>

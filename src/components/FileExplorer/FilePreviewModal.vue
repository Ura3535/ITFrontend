<script setup>
import { ref, watch, nextTick } from "vue";

const props = defineProps({
  isOpen: Boolean,
  file: Object, // { id, name, type... }
  previewUrl: String, // Blob URL для картинок
  textContent: String, // Текст для текстових файлів
});

const emit = defineEmits(["close", "save"]);

const localText = ref("");
const isSaving = ref(false);

// Коли відкриваємо файл або змінюється контент, оновлюємо локальну змінну
watch(
  () => props.textContent,
  (newVal) => {
    localText.value = newVal || "";
  }
);

const isImage = (filename) => {
  if (!filename) return false;
  const ext = filename.split(".").pop().toLowerCase();
  return ["png", "jpg", "jpeg", "gif", "bmp", "webp", "svg"].includes(ext);
};

const isText = (filename) => {
  if (!filename) return false;
  const ext = filename.split(".").pop().toLowerCase();
  return [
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
  ].includes(ext);
};

const handleSave = () => {
  emit("save", { fileId: props.file.id, content: localText.value });
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content" :class="{ 'image-mode': isImage(file?.name) }">
      <div class="modal-header">
        <div class="file-title">
          <span class="icon">{{ isImage(file?.name) ? "🖼️" : "📝" }}</span>
          {{ file?.name }}
        </div>
        <div class="actions">
          <button
            v-if="isText(file?.name)"
            class="btn-save"
            @click="handleSave"
          >
            💾 Зберегти
          </button>
          <button class="btn-close" @click="$emit('close')">✖</button>
        </div>
      </div>

      <div class="modal-body">
        <div v-if="isImage(file?.name)" class="image-container">
          <img :src="previewUrl" alt="Preview" />
        </div>

        <div v-else-if="isText(file?.name)" class="text-container">
          <textarea v-model="localText" spellcheck="false"></textarea>
        </div>

        <div v-else class="unsupported">
          <p>Попередній перегляд недоступний для цього типу файлів.</p>
          <p>Будь ласка, завантажте файл.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(3px);
}

.modal-content {
  background: white;
  width: 80%;
  height: 80%;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
}

/* Header */
.modal-header {
  padding: 12px 20px;
  background: #f1f3f4;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.file-title {
  font-weight: 600;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 10px;
}
.actions {
  display: flex;
  gap: 10px;
}

.btn-save {
  padding: 6px 12px;
  background: #1a73e8;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}
.btn-save:hover {
  background: #1557b0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #5f6368;
}
.btn-close:hover {
  color: #000;
}

/* Body */
.modal-body {
  flex: 1;
  overflow: hidden;
  background: #fff;
  display: flex;
  justify-content: center;
}

/* Image Mode */
.image-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}
.image-container img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

/* Text Mode */
.text-container {
  width: 100%;
  height: 100%;
}
.text-container textarea {
  width: 100%;
  height: 100%;
  border: none;
  padding: 20px;
  font-family: "Consolas", "Monaco", monospace;
  font-size: 14px;
  resize: none;
  outline: none;
  line-height: 1.5;
  color: #333;
}

.unsupported {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
}
</style>

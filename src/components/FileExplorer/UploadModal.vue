<script setup>
defineProps({
  isOpen: Boolean,
});
const emit = defineEmits(["close", "filesSelected"]);

const handleFileSelect = (event) => {
  emit("filesSelected", event.target.files);
};
</script>

<template>
  <div v-if="isOpen" class="modal-overlay">
    <div class="modal-box">
      <h3>Завантаження</h3>
      <label>Файли:</label>
      <input
        type="file"
        multiple
        @change="handleFileSelect"
        class="file-input"
      />
      <label>Папка:</label>
      <input
        type="file"
        webkitdirectory
        directory
        multiple
        @change="handleFileSelect"
        class="file-input"
      />
      <div class="modal-actions">
        <button @click="$emit('close')" class="btn-sm">Закрити</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-box {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 350px;
}
.modal-box h3 {
  margin-top: 0;
}
.file-input {
  display: block;
  width: 100%;
  margin-bottom: 10px;
}
.modal-actions {
  text-align: right;
  margin-top: 15px;
}
.btn-sm {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
}
</style>

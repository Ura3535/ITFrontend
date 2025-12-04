<script setup>
defineProps({ currentPage: String });
const emit = defineEmits(["update:currentPage", "navigateHome"]); // Додаємо navigateHome
</script>

<template>
  <aside class="sidebar">
    <ul>
      <li
        :class="{ active: currentPage === 'my' }"
        @click="$emit('navigateHome')"
      >
        🗂️ Мої файли
      </li>
    </ul>
  </aside>
</template>

<style scoped>
/* Стилі без змін */
.sidebar {
  width: 220px;
  background: white;
  border-right: 1px solid #e5e7eb;
  padding: 20px 0;
}
.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.sidebar li {
  padding: 10px 20px;
  cursor: pointer;
  color: #4b5563;
}
.sidebar li:hover {
  background: #f3f4f6;
}
.sidebar li.active {
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 500;
  border-right: 3px solid #1d4ed8;
}
</style>

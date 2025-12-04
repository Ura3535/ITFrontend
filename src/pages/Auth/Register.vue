<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useApi } from "@/composables/useApi";

const router = useRouter();
const { fetchData } = useApi();

const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const errorMsg = ref("");
const isLoading = ref(false);

const handleRegister = async () => {
  errorMsg.value = "";

  if (password.value !== confirmPassword.value) {
    errorMsg.value = "Паролі не співпадають";
    return;
  }

  isLoading.value = true;

  try {
    // Реєстрація (AuthController.Register)
    const data = await fetchData("/Auth/register", {
      method: "POST",
      body: { email: email.value, password: password.value },
    });

    if (data.token) {
      localStorage.setItem("authToken", data.token);
      router.push({ name: "Home" });
    } else {
      // Якщо бекенд повертає масив помилок (IdentityResult)
      throw new Error("Помилка реєстрації. Перевірте дані.");
    }
  } catch (e) {
    // Спробуємо дістати читабельну помилку, якщо useApi її прокинув
    errorMsg.value = e.message || "Не вдалося створити акаунт";
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="auth-form">
    <h2>Реєстрація</h2>
    <p class="subtitle">Створіть новий акаунт</p>

    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label>Email</label>
        <input
          type="email"
          v-model="email"
          required
          placeholder="user@example.com"
        />
      </div>

      <div class="form-group">
        <label>Пароль</label>
        <input
          type="password"
          v-model="password"
          required
          placeholder="Мінімум 6 символів"
        />
      </div>

      <div class="form-group">
        <label>Підтвердження паролю</label>
        <input
          type="password"
          v-model="confirmPassword"
          required
          placeholder="Повторіть пароль"
        />
      </div>

      <div v-if="errorMsg" class="error">{{ errorMsg }}</div>

      <button type="submit" :disabled="isLoading" class="btn-primary">
        {{ isLoading ? "Створення..." : "Зареєструватися" }}
      </button>
    </form>

    <div class="footer-link">
      Вже є акаунт? <router-link :to="{ name: 'Login' }">Увійти</router-link>
    </div>
  </div>
</template>

<style scoped>
/* Використовуємо ті ж самі стилі, що й для Login, для консистентності */
h2 {
  margin: 0 0 5px;
  color: #111827;
}
.subtitle {
  margin: 0 0 20px;
  color: #6b7280;
  font-size: 0.9rem;
}
.form-group {
  margin-bottom: 15px;
}
label {
  display: block;
  margin-bottom: 5px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151;
}
input {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  box-sizing: border-box;
}
input:focus {
  border-color: #3b82f6;
  outline: none;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}
.btn-primary {
  width: 100%;
  padding: 10px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 10px;
}
.btn-primary:hover {
  background-color: #2563eb;
}
.btn-primary:disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
}
.error {
  color: #ef4444;
  font-size: 0.9rem;
  margin-bottom: 10px;
}
.footer-link {
  margin-top: 20px;
  text-align: center;
  font-size: 0.9rem;
  color: #6b7280;
}
.footer-link a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}
.footer-link a:hover {
  text-decoration: underline;
}
</style>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useApi } from "@/composables/useApi";

const router = useRouter();
const { fetchData } = useApi();

const email = ref("");
const password = ref("");
const errorMsg = ref("");
const isLoading = ref(false);

const handleLogin = async () => {
  errorMsg.value = "";
  isLoading.value = true;

  try {
    // Відправляємо запит на ваш бекенд
    const data = await fetchData("/Auth/login", {
      method: "POST",
      body: { email: email.value, password: password.value },
    });

    // Зберігаємо токен (Ваш AuthResponseDto має поле Token)
    if (data.token) {
      localStorage.setItem("authToken", data.token);
      // Можна також зберегти email або expiration, якщо потрібно
      router.push({ name: "Home" });
    } else {
      throw new Error("Токен не отримано");
    }
  } catch (e) {
    errorMsg.value = "Невірний email або пароль";
    console.error(e);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="auth-form">
    <h2>Вхід</h2>
    <p class="subtitle">Увійдіть у свій файловий простір</p>

    <form @submit.prevent="handleLogin">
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
          placeholder="••••••••"
        />
      </div>

      <div v-if="errorMsg" class="error">{{ errorMsg }}</div>

      <button type="submit" :disabled="isLoading" class="btn-primary">
        {{ isLoading ? "Вхід..." : "Увійти" }}
      </button>
    </form>

    <div class="footer-link">
      Ще немає акаунту?
      <router-link :to="{ name: 'Register' }">Реєстрація</router-link>
    </div>
  </div>
</template>

<style scoped>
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

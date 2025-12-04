import { useRouter } from "vue-router";

export function useApi() {
  const router = useRouter();
  // Переконайтесь, що порт правильний (5205 або 7077, як у вас запущено)
  const API_BASE_URL = "https://talkable-unthrifty-temple.ngrok-free.dev/api";

  const fetchData = async (endpoint, options = {}) => {
    const token = localStorage.getItem("authToken");

    // Базові заголовки
    const headers = {
      "ngrok-skip-browser-warning": "true",
      ...options.headers,
    };

    // ВАЖЛИВО: Якщо це НЕ FormData, ставимо JSON.
    // Якщо FormData - браузер сам поставить правильний заголовок.
    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Формуємо URL з параметрами
    let url = `${API_BASE_URL}${endpoint}`;
    if (options.params) {
      const queryParams = new URLSearchParams();
      Object.keys(options.params).forEach((key) => {
        if (options.params[key] !== null && options.params[key] !== undefined) {
          queryParams.append(key, options.params[key]);
        }
      });
      const queryString = queryParams.toString();
      if (queryString) url += `?${queryString}`;
    }

    const config = {
      ...options,
      headers,
    };

    // Якщо це об'єкт, але не FormData, перетворюємо в JSON рядок
    if (
      options.body &&
      typeof options.body === "object" &&
      !(options.body instanceof FormData)
    ) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        localStorage.removeItem("authToken");
        router.push({ name: "Login" });
        throw new Error("Session expired");
      }

      if (!response.ok) {
        let errorMessage = response.statusText;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || JSON.stringify(errorData);
        } catch (e) {
          // Якщо не JSON, пробуємо текст
          const text = await response.text();
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }

      // Якщо 204 No Content
      if (response.status === 204) return null;

      return await response.json();
    } catch (error) {
      console.error("API Request Failed:", error);
      throw error;
    }
  };

  return { fetchData };
}

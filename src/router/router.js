import { createRouter, createWebHistory } from "vue-router";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import AuthLayout from "@/layouts/AuthLayout.vue";
import Home from "@/pages/Home/index.vue";
import Login from "@/pages/Auth/Login.vue";
import Register from "@/pages/Auth/Register.vue";

const routes = [
  {
    path: "/",
    component: DefaultLayout,
    meta: { requiresAuth: true }, // Ця помітка захищає маршрут
    children: [
      {
        path: "",
        name: "Home",
        component: Home,
      },
      {
        path: "folder/:id", // Вкладена папка
        name: "Folder",
        component: Home,
        props: true,
      },
    ],
  },
  {
    path: "/auth",
    component: AuthLayout,
    children: [
      {
        path: "login",
        name: "Login",
        component: Login,
      },
      {
        path: "register",
        name: "Register",
        component: Register,
      },
    ],
  },
  // Редірект з невідомих шляхів на головну
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Глобальний захист маршрутів
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("authToken");

  // Якщо маршрут вимагає авторизації, а токена немає -> на логін
  if (to.meta.requiresAuth && !token) {
    next({ name: "Login" });
  }
  // Якщо користувач вже має токен і йде на логін -> на головну
  else if ((to.name === "Login" || to.name === "Register") && token) {
    next({ name: "Home" });
  } else {
    next();
  }
});

export default router;

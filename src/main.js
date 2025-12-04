import "vuetify/styles";
import vuetify from "./plugins/vuetify.js";

import { createApp, provide, h } from "vue";
import App from "./App.vue";
import router from "./router/router.js";

const app = createApp(App);

console.log("router:", router); // чи не undefined?
app.use(vuetify);
app.use(router);
app.mount("#app");
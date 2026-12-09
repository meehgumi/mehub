import { createApp } from "vue";
import App from "./App.vue";
import { start } from "./daily/store.js";
import { directives } from "./anim.js";
import "./theme.css";
const app = createApp(App);
for (const [name, d] of Object.entries(directives)) app.directive(name, d);
app.mount("#app");
start();

import { createApp } from "vue";
import App from "./App.vue";
import { start } from "./daily/store.js";
import "./theme.css";
createApp(App).mount("#app");
start();

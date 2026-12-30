import "@shlz/styles/shlz.css";
import { createApp, h, ref } from "vue";
import { ShlzButton } from "@shlz/vue";
const count = ref(0);
const app = createApp({
  render: () =>
    h(
      ShlzButton,
      { onClick: () => count.value++ },
      () => `Count: ${count.value}`,
    ),
});
app.mount("#app");
document.querySelector("#stop").onclick = () => app.unmount();

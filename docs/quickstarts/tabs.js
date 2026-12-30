import "@shlz/styles/shlz.css";
import { enhanceTabs } from "@shlz/behaviors/tabs";
const controllers = enhanceTabs();
document.querySelector("#stop").onclick = () =>
  controllers.forEach((controller) => controller.destroy());

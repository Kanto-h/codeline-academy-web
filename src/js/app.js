import "./i18n.js";
import { MobileMenu } from "./menu.js";

const header = document.querySelector(".header");

if (header) {
  new MobileMenu(header).init();
}

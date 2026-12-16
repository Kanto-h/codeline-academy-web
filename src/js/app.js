import { i18n } from "./i18n.js";
import { MobileMenu } from "./menu.js";
import { initHome } from "./pages/home.js";
import { initCourses } from "./pages/courses.js";
import { initDetails } from "./pages/details.js";
import { initEnrollment } from "./pages/enrollment.js";

const pages = {
  home: initHome,
  courses: initCourses,
  "course-details": initDetails,
  enrollment: initEnrollment
};

i18n.init();

const header = document.querySelector(".header");
if (header) {
  new MobileMenu(header).init();
}

const init = pages[document.body.dataset.page];
if (init) {
  init();
}

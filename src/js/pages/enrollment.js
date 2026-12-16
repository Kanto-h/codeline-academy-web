import { courseService, enrollmentService } from "../services/courses.js";
import { EnrollForm } from "../views/EnrollForm.js";
import { qs } from "../utils/dom.js";

export function initEnrollment() {
  const form = qs("[data-enroll-form]");
  if (form) {
    new EnrollForm(form, { enrollmentService, courseService }).init();
  }
}

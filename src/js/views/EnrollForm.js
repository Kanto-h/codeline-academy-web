import dayjs from "dayjs";
import { i18n } from "../i18n.js";
import { qs, qsa } from "../utils/dom.js";

const STORAGE_KEY = "enrollments";

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save(entry) {
  const list = [...readSaved(), entry];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    return list;
  }
  return list;
}

export class EnrollForm {
  constructor(form, { enrollmentService, courseService }) {
    this.form = form;
    this.enrollments = enrollmentService;
    this.courses = courseService;
    this.select = qs("#course", form);
    this.submit = qs('[type="submit"]', form);
    this.status = qs("[data-form-status]", form);
    this.counter = qs("[data-counter]", form);
    this.message = qs("#message", form);
    this.fields = qsa("input, select, textarea", form).filter((field) => field.name);
    this.touched = new Set();
    this.statusKey = null;
  }

  async init() {
    this.form.noValidate = true;
    this.fields.forEach((field) => {
      field.addEventListener("blur", () => {
        this.touched.add(field.name);
        this.validate(field);
      });
      field.addEventListener("input", () => {
        if (this.touched.has(field.name)) {
          this.validate(field);
        }
        if (field === this.message) {
          this.updateCounter();
        }
      });
    });
    this.form.addEventListener("submit", (event) => this.onSubmit(event));
    i18n.onChange(() => {
      this.fields.filter((field) => this.touched.has(field.name)).forEach((field) => this.validate(field));
      this.updateCounter();
      this.renderStatus();
    });
    this.updateCounter();
    await this.loadCourses();
  }

  async loadCourses() {
    this.select.disabled = true;
    try {
      const { items } = await this.courses.list({ _sort: "title", _order: "asc" });
      const options = items.map((course) => {
        const option = document.createElement("option");
        option.value = String(course.id);
        option.textContent = course.title;
        return option;
      });
      this.select.append(...options);
      const preselect = new URLSearchParams(window.location.search).get("course");
      if (preselect && items.some((course) => String(course.id) === preselect)) {
        this.select.value = preselect;
      }
    } catch {
      this.showStatus("error", "status.error");
    } finally {
      this.select.disabled = false;
    }
  }

  updateCounter() {
    if (this.counter && this.message) {
      this.counter.textContent = i18n.t("form.counter", {
        count: this.message.value.length,
        max: this.message.maxLength
      });
    }
  }

  messageFor(field) {
    const v = field.validity;
    if (v.valueMissing) {
      return i18n.t(field.type === "checkbox" ? "error.terms" : "error.required");
    }
    if (v.typeMismatch) {
      return i18n.t("error.email");
    }
    if (v.patternMismatch) {
      return i18n.t(`error.pattern.${field.name}`);
    }
    if (v.rangeUnderflow) {
      return i18n.t("error.min", { min: field.min });
    }
    if (v.rangeOverflow) {
      return i18n.t("error.max", { max: field.max });
    }
    if (v.tooLong) {
      return i18n.t("error.maxlength", { max: field.maxLength });
    }
    if (v.badInput) {
      return i18n.t("error.number");
    }
    return "";
  }

  validate(field) {
    const error = qs(`#${field.id}-error`, this.form);
    const message = field.checkValidity() ? "" : this.messageFor(field);
    field.setAttribute("aria-invalid", String(Boolean(message)));
    field.classList.toggle("input--invalid", Boolean(message));
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    return !message;
  }

  payload() {
    const data = Object.fromEntries(new FormData(this.form));
    return {
      courseId: Number(data.course),
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      age: Number(data.age),
      message: data.message.trim(),
      createdAt: dayjs().toISOString()
    };
  }

  showStatus(type, key, vars = {}) {
    this.statusKey = { type, key, vars };
    this.renderStatus();
  }

  renderStatus() {
    if (!this.statusKey) {
      this.status.hidden = true;
      return;
    }
    const { type, key, vars } = this.statusKey;
    this.status.className = `form__status form__status--${type}`;
    this.status.textContent = i18n.t(key, vars);
    this.status.hidden = false;
  }

  async onSubmit(event) {
    event.preventDefault();
    this.fields.forEach((field) => this.touched.add(field.name));
    const results = this.fields.map((field) => this.validate(field));
    if (results.includes(false)) {
      this.showStatus("error", "error.summary");
      const firstInvalid = this.fields.find((field) => !field.validity.valid);
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const entry = this.payload();
    const list = save(entry);
    this.submit.disabled = true;
    this.showStatus("info", "form.sending");

    try {
      await this.enrollments.create(entry);
      this.showStatus("success", "form.sent", { date: i18n.date(entry.createdAt, "D MMM YYYY, HH:mm"), count: list.length });
    } catch {
      this.showStatus("info", "form.savedLocally", { count: list.length });
    } finally {
      this.submit.disabled = false;
      this.form.reset();
      this.touched.clear();
      this.fields.forEach((field) => {
        field.removeAttribute("aria-invalid");
        field.classList.remove("input--invalid");
      });
      this.updateCounter();
    }
  }
}

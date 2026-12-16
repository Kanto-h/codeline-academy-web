import dayjs from "dayjs";
import "dayjs/locale/uk";
import { dictionary } from "../data/i18n.js";

const STORAGE_KEY = "lang";
const DEFAULT_LANG = "en";
const ATTRS = ["placeholder", "aria-label", "alt"];

class I18n {
  constructor() {
    this.lang = this.readSaved() || DEFAULT_LANG;
    this.listeners = new Set();
  }

  readSaved() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return dictionary[saved] ? saved : null;
    } catch {
      return null;
    }
  }

  t(key, vars = {}) {
    const words = dictionary[this.lang] || dictionary[DEFAULT_LANG];
    const text = words[key] || dictionary[DEFAULT_LANG][key] || key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
  }

  date(value, format = "D MMM YYYY") {
    return dayjs(value).locale(this.lang).format(format);
  }

  apply(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = this.t(el.dataset.i18n);
    });
    ATTRS.forEach((attr) => {
      root.querySelectorAll(`[data-i18n-${attr}]`).forEach((el) => {
        el.setAttribute(attr, this.t(el.getAttribute(`data-i18n-${attr}`)));
      });
    });
  }

  setLang(lang) {
    this.lang = dictionary[lang] ? lang : DEFAULT_LANG;
    try {
      localStorage.setItem(STORAGE_KEY, this.lang);
    } catch {
      this.lang = this.lang || DEFAULT_LANG;
    }
    this.update();
  }

  update() {
    document.documentElement.lang = this.lang;
    this.apply();
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === this.lang));
    });
    this.listeners.forEach((fn) => fn(this.lang));
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  init() {
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => this.setLang(btn.dataset.lang));
    });
    this.update();
  }
}

export const i18n = new I18n();

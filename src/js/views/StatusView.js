import { i18n } from "../i18n.js";

export class StatusView {
  constructor(element) {
    this.element = element;
    this.current = null;
    i18n.onChange(() => this.refresh());
  }

  show(type, key, { vars = {}, onRetry = null } = {}) {
    this.current = { type, key, vars, onRetry };
    this.refresh();
  }

  refresh() {
    if (!this.element) {
      return;
    }
    this.element.replaceChildren();
    this.element.className = "status";
    if (!this.current) {
      return;
    }
    const { type, key, vars, onRetry } = this.current;
    this.element.classList.add(`status--${type}`);

    if (type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "status__spinner";
      spinner.setAttribute("aria-hidden", "true");
      this.element.append(spinner);
    }

    const text = document.createElement("span");
    text.className = "status__text";
    text.textContent = i18n.t(key, vars);
    this.element.append(text);

    if (onRetry) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button button--secondary status__retry";
      button.textContent = i18n.t("status.retry");
      button.addEventListener("click", onRetry);
      this.element.append(button);
    }
  }

  clear() {
    this.current = null;
    this.refresh();
  }
}

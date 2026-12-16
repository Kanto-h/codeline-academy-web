import { i18n } from "../i18n.js";

export class Paginator {
  constructor(nav, onChange) {
    this.nav = nav;
    this.onChange = onChange;
    this.state = { page: 1, total: 0, pageSize: 1 };
    i18n.onChange(() => this.render(this.state));
  }

  static pages(total, pageSize) {
    return Math.max(1, Math.ceil(total / pageSize));
  }

  button(label, page, { current = false, disabled = false, ariaLabel = "" } = {}) {
    const item = document.createElement("li");
    item.className = "pagination__item";
    const button = document.createElement("button");
    button.type = "button";
    button.className = `pagination__button${current ? " pagination__button--current" : ""}`;
    button.textContent = label;
    button.disabled = disabled;
    if (ariaLabel) {
      button.setAttribute("aria-label", ariaLabel);
    }
    if (current) {
      button.setAttribute("aria-current", "page");
    }
    button.addEventListener("click", () => this.onChange(page));
    item.append(button);
    return item;
  }

  render({ page, total, pageSize }) {
    this.state = { page, total, pageSize };
    const pages = Paginator.pages(total, pageSize);
    this.nav.hidden = pages <= 1;
    const list = document.createElement("ul");
    list.className = "pagination__list";
    list.append(this.button("‹", page - 1, { disabled: page <= 1, ariaLabel: i18n.t("pagination.prev") }));
    for (let i = 1; i <= pages; i += 1) {
      list.append(this.button(String(i), i, { current: i === page, ariaLabel: i18n.t("pagination.page", { page: i }) }));
    }
    list.append(this.button("›", page + 1, { disabled: page >= pages, ariaLabel: i18n.t("pagination.next") }));
    this.nav.replaceChildren(list);
  }
}

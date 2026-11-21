const OPEN_CLASS = "header--menu-open";

export class MobileMenu {
  constructor(header) {
    this.header = header;
    this.button = header.querySelector(".header__menu");
    this.nav = header.querySelector(".header__nav");
  }

  init() {
    if (!this.button || !this.nav) {
      return;
    }
    this.button.addEventListener("click", () => this.toggle());
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen()) {
        this.close();
        this.button.focus();
      }
    });
  }

  isOpen() {
    return this.header.classList.contains(OPEN_CLASS);
  }

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.header.classList.add(OPEN_CLASS);
      this.button.setAttribute("aria-expanded", "true");
    }
  }

  close() {
    this.header.classList.remove(OPEN_CLASS);
    this.button.setAttribute("aria-expanded", "false");
  }
}

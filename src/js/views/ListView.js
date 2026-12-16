import { i18n } from "../i18n.js";
import { cloneTemplate, qs, setField } from "../utils/dom.js";
import { fillPicture } from "../utils/images.js";

export class ListView {
  constructor(container, { templateId = "course-card-template", categories = new Map() } = {}) {
    this.container = container;
    this.templateId = templateId;
    this.categories = categories;
  }

  setCategories(categories) {
    this.categories = categories;
  }

  showSkeleton(count = 3) {
    this.container.setAttribute("aria-busy", "true");
    const cards = Array.from({ length: count }, () => {
      const card = document.createElement("div");
      card.className = "course-card course-card--skeleton";
      card.setAttribute("aria-hidden", "true");
      return card;
    });
    this.container.replaceChildren(...cards);
  }

  clear() {
    this.container.removeAttribute("aria-busy");
    this.container.replaceChildren();
  }

  createCard(course) {
    const card = cloneTemplate(this.templateId);
    const category = this.categories.get(course.categoryId);

    setField(card, "title", course.title);
    setField(card, "weeks", course.weeks);
    setField(card, "rating", course.rating);
    setField(card, "price", `€${course.price}`);

    const categoryNode = qs('[data-field="category"]', card);
    if (category) {
      categoryNode.dataset.i18n = `cat.${category.slug}`;
    }
    qs('[data-field="level"]', card).dataset.i18n = `level.${course.level}`;
    qs('[itemprop="price"]', card).setAttribute("content", course.price);

    const link = qs("[data-link]", card);
    link.href = `./course-details.html#/item/${course.id}`;
    link.setAttribute("aria-label", `${i18n.t("btn.viewCourse")}: ${course.title}`);

    fillPicture(qs("picture", card), course.image, `Cover of the ${course.title} course`);
    i18n.apply(card);
    return card;
  }

  render(items) {
    this.container.removeAttribute("aria-busy");
    this.container.replaceChildren(...items.map((course) => this.createCard(course)));
  }
}

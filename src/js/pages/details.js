import { HashRouter } from "../core/router.js";
import { i18n } from "../i18n.js";
import { courseService, instructorService, loadCategories, reviewService } from "../services/courses.js";
import { LikeButton } from "../views/LikeButton.js";
import { StatusView } from "../views/StatusView.js";
import { fillPicture } from "../utils/images.js";
import { qs, setField } from "../utils/dom.js";

class DetailsPage {
  constructor() {
    this.root = qs("[data-course]");
    this.status = new StatusView(qs("[data-status]"));
    this.like = new LikeButton(qs(".like-box"), courseService);
    this.reviews = [];
    this.requestId = 0;
    this.router = new HashRouter(
      [{ path: "/item/:id", handler: ({ params }) => this.load(params.id) }],
      () => this.router.navigate("/item/1", {}, { replace: true })
    );
    i18n.onChange(() => this.renderReviews());
  }

  init() {
    this.router.start();
  }

  async load(id) {
    const requestId = ++this.requestId;
    this.root.hidden = true;
    this.status.show("loading", "status.loading");
    try {
      const course = await courseService.get(id);
      const [categories, instructor, reviews] = await Promise.all([
        loadCategories(),
        instructorService.get(course.instructorId).catch(() => null),
        reviewService
          .list({ courseId: course.id, _sort: "date", _order: "desc" })
          .then((result) => result.items)
          .catch(() => [])
      ]);
      if (requestId !== this.requestId) {
        return;
      }
      this.render(course, categories.get(course.categoryId), instructor);
      this.reviews = reviews;
      this.renderReviews();
      this.status.clear();
      this.root.hidden = false;
    } catch (error) {
      if (requestId !== this.requestId) {
        return;
      }
      const notFound = error.status === 404 || (error.response && error.response.status === 404);
      this.status.show("error", notFound ? "details.notFound" : "status.error", {
        onRetry: notFound ? null : () => this.load(id)
      });
    }
  }

  render(course, category, instructor) {
    document.title = `${course.title} | Codeline`;
    setField(this.root, "title", course.title);
    setField(this.root, "description", course.description);
    setField(this.root, "weeks", course.weeks);
    setField(this.root, "price", `€${course.price}`);
    setField(this.root, "rating", course.rating);
    setField(this.root, "instructor", instructor ? instructor.name : "—");

    const categoryNode = qs('[data-field="category"]', this.root);
    categoryNode.dataset.i18n = category ? `cat.${category.slug}` : "";
    categoryNode.textContent = category ? category.name : "";
    qs('[data-field="level"]', this.root).dataset.i18n = `level.${course.level}`;
    qs('[itemprop="price"]', this.root).setAttribute("content", course.price);
    qs("[data-enroll]", this.root).href = `./enrollment.html?course=${course.id}`;

    fillPicture(qs(".course__media", this.root), course.image, `Cover of the ${course.title} course`);

    const rows = (course.modules || []).map((module) => {
      const row = document.createElement("tr");
      row.className = "program__row";
      const title = document.createElement("th");
      title.className = "program__module";
      title.scope = "row";
      title.textContent = module.title;
      const duration = document.createElement("td");
      duration.className = "program__duration";
      duration.append(`${module.weeks} `);
      const unit = document.createElement("span");
      unit.dataset.i18n = "unit.weeks";
      duration.append(unit);
      row.append(title, duration);
      return row;
    });
    qs("[data-modules]", this.root).replaceChildren(...rows);

    this.like.setCourse(course);
    i18n.apply(this.root);
  }

  renderReviews() {
    const list = qs("[data-reviews]", this.root);
    const empty = qs("[data-reviews-empty]", this.root);
    if (!list) {
      return;
    }
    empty.hidden = this.reviews.length > 0;
    list.replaceChildren(
      ...this.reviews.map((review) => {
        const item = document.createElement("li");
        item.className = "review";
        item.setAttribute("itemprop", "review");
        item.setAttribute("itemscope", "");
        item.setAttribute("itemtype", "https://schema.org/Review");

        const header = document.createElement("div");
        header.className = "review__header";
        const author = document.createElement("p");
        author.className = "review__author";
        author.setAttribute("itemprop", "author");
        author.textContent = review.author;
        const stars = document.createElement("p");
        stars.className = "review__rating";
        stars.setAttribute("aria-label", i18n.t("details.rating", { value: review.rating }));
        stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
        const date = document.createElement("time");
        date.className = "review__date";
        date.dateTime = review.date;
        date.setAttribute("itemprop", "datePublished");
        date.textContent = i18n.date(review.date);
        header.append(author, stars, date);

        const text = document.createElement("p");
        text.className = "review__text";
        text.setAttribute("itemprop", "reviewBody");
        text.textContent = review.text;

        item.append(header, text);
        return item;
      })
    );
  }
}

export function initDetails() {
  new DetailsPage().init();
}

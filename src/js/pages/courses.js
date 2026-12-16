import { Store } from "../core/store.js";
import { HashRouter } from "../core/router.js";
import { PAGE_SIZE, SEARCH_DELAY } from "../config.js";
import { i18n } from "../i18n.js";
import { loadCategories, courseService } from "../services/courses.js";
import { ListView } from "../views/ListView.js";
import { Paginator } from "../views/Paginator.js";
import { StatusView } from "../views/StatusView.js";
import { debounce, qs } from "../utils/dom.js";

const SORTS = {
  popular: { _sort: "rating", _order: "desc" },
  "price-asc": { _sort: "price", _order: "asc" },
  "price-desc": { _sort: "price", _order: "desc" },
  title: { _sort: "title", _order: "asc" }
};

class CoursesPage {
  constructor() {
    this.store = new Store({ q: "", category: "", sort: "popular", page: 1, total: 0, shown: 0 });
    this.categories = new Map();
    this.requestId = 0;
    this.search = qs("#search");
    this.sort = qs("#sort");
    this.chips = qs("[data-categories]");
    this.count = qs("[data-count]");
    this.list = new ListView(qs("[data-list]"));
    this.status = new StatusView(qs("[data-status]"));
    this.paginator = new Paginator(qs("[data-pagination]"), (page) => this.go({ page }));
    this.router = new HashRouter(
      [
        { path: "/list", handler: ({ query }) => this.onRoute(query) },
        { path: "/item/:id", handler: ({ params }) => window.location.assign(`./course-details.html#/item/${params.id}`) }
      ],
      () => this.router.navigate("/list", {}, { replace: true })
    );
  }

  async init() {
    qs(".filters__search").addEventListener("submit", (event) => {
      event.preventDefault();
      this.go({ q: this.search.value.trim(), page: 1 });
    });
    this.search.addEventListener(
      "input",
      debounce(() => this.go({ q: this.search.value.trim(), page: 1 }, true), SEARCH_DELAY)
    );
    this.sort.addEventListener("change", () => this.go({ sort: this.sort.value, page: 1 }));
    i18n.onChange(() => this.renderCount());

    try {
      this.categories = await loadCategories();
      this.list.setCategories(this.categories);
      this.renderChips();
    } catch {
      this.chips.replaceChildren();
    }
    this.router.start();
  }

  go(patch, replace = false) {
    const { q, category, sort, page } = { ...this.store.get(), ...patch };
    this.router.navigate(
      "/list",
      { q, category, sort: sort === "popular" ? "" : sort, page: page > 1 ? page : "" },
      { replace }
    );
  }

  onRoute(query) {
    const sort = SORTS[query.sort] ? query.sort : "popular";
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    this.store.set({ q: query.q || "", category: query.category || "", sort, page });
    this.syncControls();
    this.load();
  }

  syncControls() {
    const { q, sort, category } = this.store.get();
    if (this.search.value.trim() !== q) {
      this.search.value = q;
    }
    this.sort.value = sort;
    this.chips.querySelectorAll("[data-category]").forEach((chip) => {
      const active = chip.dataset.category === category;
      chip.classList.toggle("chip--active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  renderChips() {
    const items = [{ slug: "", key: "cat.all" }, ...[...this.categories.values()].map((c) => ({ slug: c.slug, key: `cat.${c.slug}` }))];
    this.chips.replaceChildren(
      ...items.map(({ slug, key }) => {
        const li = document.createElement("li");
        li.className = "chips__item";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.dataset.category = slug;
        button.dataset.i18n = key;
        button.addEventListener("click", () => this.go({ category: slug, page: 1 }));
        li.append(button);
        return li;
      })
    );
    i18n.apply(this.chips);
    this.syncControls();
  }

  params() {
    const { q, category, sort, page } = this.store.get();
    const params = { ...SORTS[sort], _page: page, _limit: PAGE_SIZE };
    if (q) {
      params.q = q;
    }
    const match = [...this.categories.values()].find((c) => c.slug === category);
    if (match) {
      params.categoryId = match.id;
    }
    return params;
  }

  async load() {
    const id = ++this.requestId;
    this.list.showSkeleton(3);
    this.status.show("loading", "status.loading");
    try {
      const { items, total } = await courseService.list(this.params());
      if (id !== this.requestId) {
        return;
      }
      const { page } = this.store.get();
      const pages = Paginator.pages(total, PAGE_SIZE);
      if (total > 0 && page > pages) {
        this.go({ page: pages }, true);
        return;
      }
      this.store.set({ total, shown: items.length });
      this.list.render(items);
      this.paginator.render({ page, total, pageSize: PAGE_SIZE });
      if (items.length === 0) {
        this.status.show("empty", "status.empty");
      } else {
        this.status.clear();
      }
      this.renderCount();
    } catch {
      if (id !== this.requestId) {
        return;
      }
      this.list.clear();
      this.paginator.render({ page: 1, total: 0, pageSize: PAGE_SIZE });
      this.store.set({ total: 0, shown: 0 });
      this.renderCount();
      this.status.show("error", "status.error", { onRetry: () => this.load() });
    }
  }

  renderCount() {
    const { shown, total } = this.store.get();
    this.count.textContent = i18n.t("courses.count", { shown, total });
  }
}

export function initCourses() {
  return new CoursesPage().init();
}

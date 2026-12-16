import { loadCategories, courseService } from "../services/courses.js";
import { ListView } from "../views/ListView.js";
import { StatusView } from "../views/StatusView.js";
import { qs } from "../utils/dom.js";

export async function initHome() {
  const container = qs("[data-popular]");
  if (!container) {
    return;
  }
  const view = new ListView(container);
  const status = new StatusView(qs("[data-status]"));

  const load = async () => {
    view.showSkeleton(3);
    status.show("loading", "status.loading");
    try {
      const [categories, { items }] = await Promise.all([
        loadCategories(),
        courseService.list({ _sort: "rating", _order: "desc", _limit: 3 })
      ]);
      view.setCategories(categories);
      view.render(items);
      status.clear();
    } catch {
      view.clear();
      status.show("error", "status.error", { onRetry: load });
    }
  };

  await load();
}

export class HashRouter {
  constructor(routes, fallback) {
    this.routes = routes.map((route) => ({ ...route, regex: HashRouter.compile(route.path) }));
    this.fallback = fallback;
    this.onHashChange = () => this.resolve();
  }

  static compile(path) {
    const pattern = path.replace(/:(\w+)/g, "(?<$1>[^/]+)");
    return new RegExp(`^${pattern}$`);
  }

  static parse(hash = window.location.hash) {
    const raw = hash.replace(/^#/, "") || "/";
    const [path, search = ""] = raw.split("?");
    return { path, query: Object.fromEntries(new URLSearchParams(search)) };
  }

  static build(path, query = {}) {
    const search = new URLSearchParams(
      Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== "")
    ).toString();
    return `#${path}${search ? `?${search}` : ""}`;
  }

  navigate(path, query = {}, { replace = false } = {}) {
    const hash = HashRouter.build(path, query);
    if (hash === window.location.hash) {
      this.resolve();
      return;
    }
    if (replace) {
      history.replaceState(null, "", hash);
      this.resolve();
    } else {
      window.location.hash = hash;
    }
  }

  resolve() {
    const { path, query } = HashRouter.parse();
    for (const route of this.routes) {
      const match = path.match(route.regex);
      if (match) {
        route.handler({ params: match.groups || {}, query });
        return;
      }
    }
    if (this.fallback) {
      this.fallback({ path, query });
    }
  }

  start() {
    window.addEventListener("hashchange", this.onHashChange);
    this.resolve();
  }
}

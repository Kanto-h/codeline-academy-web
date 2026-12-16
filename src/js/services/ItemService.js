import { api } from "../api/http.js";
import { cache, RequestCache } from "../api/cache.js";
import { staticDb } from "../api/staticDb.js";

const SOURCE_KEY = "dataSource";

function readSource() {
  try {
    return sessionStorage.getItem(SOURCE_KEY) || "api";
  } catch {
    return "api";
  }
}

function isServerDown(error) {
  return !error.response || error.response.status >= 500 || error.code === "ECONNABORTED";
}

export class ItemService {
  static source = readSource();

  static useStatic() {
    ItemService.source = "static";
    try {
      sessionStorage.setItem(SOURCE_KEY, "static");
    } catch {
      return;
    }
  }

  static get readOnly() {
    return ItemService.source === "static";
  }

  constructor(path) {
    this.path = path;
  }

  async request(cacheKey, fromApi, fromStatic, { fallbackOn404 = false } = {}) {
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      return cached;
    }
    let result;
    if (ItemService.source === "api") {
      try {
        result = await fromApi();
      } catch (error) {
        const missingCollection = fallbackOn404 && error.response && error.response.status === 404;
        if (!isServerDown(error) && !missingCollection) {
          throw error;
        }
        ItemService.useStatic();
        result = await fromStatic();
      }
    } else {
      result = await fromStatic();
    }
    cache.set(cacheKey, result);
    return result;
  }

  list(params = {}) {
    return this.request(
      RequestCache.key(this.path, params),
      async () => {
        const response = await api.get(this.path, { params });
        const header = response.headers["x-total-count"];
        return { items: response.data, total: header ? Number(header) : response.data.length };
      },
      () => staticDb.query(this.path, params),
      { fallbackOn404: true }
    );
  }

  get(id, params = {}) {
    const url = `${this.path}/${id}`;
    return this.request(
      RequestCache.key(url, params),
      async () => (await api.get(url, { params })).data,
      () => staticDb.find(this.path, id)
    );
  }

  async create(data) {
    if (ItemService.readOnly) {
      throw new Error("read-only");
    }
    const response = await api.post(this.path, data);
    cache.clear(this.path);
    return response.data;
  }

  async patch(id, data) {
    if (ItemService.readOnly) {
      throw new Error("read-only");
    }
    const response = await api.patch(`${this.path}/${id}`, data);
    cache.clear(this.path);
    return response.data;
  }
}

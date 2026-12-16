import axios from "axios";
import { STATIC_DB_URL } from "../config.js";

const SPECIAL = ["_page", "_limit", "_sort", "_order", "q"];

export class StaticDb {
  constructor(url = STATIC_DB_URL) {
    this.url = url;
    this.data = null;
  }

  async load() {
    if (!this.data) {
      const response = await axios.get(this.url, { timeout: 6000 });
      this.data = response.data;
    }
    return this.data;
  }

  async collection(path) {
    const db = await this.load();
    const name = path.replace(/^\//, "");
    if (!Array.isArray(db[name])) {
      throw new Error(`Unknown collection ${name}`);
    }
    return { db, items: db[name] };
  }

  async query(path, params = {}) {
    const { items } = await this.collection(path);
    let result = items.filter((item) =>
      Object.entries(params)
        .filter(([key]) => !SPECIAL.includes(key))
        .every(([key, value]) => String(item[key]) === String(value))
    );

    if (params.q) {
      const needle = String(params.q).toLowerCase();
      result = result.filter((item) => JSON.stringify(item).toLowerCase().includes(needle));
    }

    if (params._sort) {
      const dir = params._order === "desc" ? -1 : 1;
      const key = params._sort;
      result = [...result].sort((a, b) => (a[key] > b[key] ? dir : a[key] < b[key] ? -dir : 0));
    }

    const total = result.length;
    if (params._limit) {
      const limit = Number(params._limit);
      const page = Number(params._page || 1);
      result = result.slice((page - 1) * limit, page * limit);
    }

    return { items: result, total };
  }

  async find(path, id) {
    const { items } = await this.collection(path);
    const item = items.find((entry) => String(entry.id) === String(id));
    if (!item) {
      const error = new Error("Not found");
      error.status = 404;
      throw error;
    }
    return item;
  }
}

export const staticDb = new StaticDb();

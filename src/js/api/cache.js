import { CACHE_TTL } from "../config.js";

const STORAGE_PREFIX = "cache:";

export class RequestCache {
  constructor(ttl = CACHE_TTL) {
    this.ttl = ttl;
    this.memory = new Map();
  }

  static key(url, params = {}) {
    const query = Object.keys(params)
      .sort()
      .map((name) => `${name}=${params[name]}`)
      .join("&");
    return `${url}?${query}`;
  }

  get(key) {
    const now = Date.now();
    const hit = this.memory.get(key);
    if (hit && hit.expires > now) {
      return hit.value;
    }
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_PREFIX + key));
      if (stored && stored.expires > now) {
        this.memory.set(key, stored);
        return stored.value;
      }
    } catch {
      return undefined;
    }
    return undefined;
  }

  set(key, value) {
    const entry = { value, expires: Date.now() + this.ttl };
    this.memory.set(key, entry);
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
    } catch {
      return;
    }
  }

  clear(prefix = "") {
    [...this.memory.keys()].filter((key) => key.startsWith(prefix)).forEach((key) => this.memory.delete(key));
    try {
      Object.keys(localStorage)
        .filter((key) => key.startsWith(STORAGE_PREFIX + prefix))
        .forEach((key) => localStorage.removeItem(key));
    } catch {
      return;
    }
  }
}

export const cache = new RequestCache();

const REMOTE_API = "https://my-json-server.typicode.com/Kanto-h/codeline-academy-web";
const LOCAL_API = "http://localhost:5174";

export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? LOCAL_API : REMOTE_API);
export const STATIC_DB_URL = `${import.meta.env.BASE_URL}db.json`;
export const PAGE_SIZE = 6;
export const CACHE_TTL = 5 * 60 * 1000;
export const SEARCH_DELAY = 300;

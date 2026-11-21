# Web Labs Starter (Vite + json-server)

A forkable starter for a 4-lab web course (HTML, SCSS, JS + API).
- **No UI frameworks**; SCSS with mixins & functions.
- **ES Modules**, simple class-based structure.
- **json-server** bundled for mock API.
- **ESLint** preconfigured.

[API documentation](./api/API_MAP.md)

## Quick start
```bash
npm install
npm run dev:vite
```
- App: http://localhost:5173
- API: http://localhost:5174

## Scripts Vite
- `npm run dev:vite` – starts Vite + json-server concurrently
- `npm run build:vite` – builds for production
- `npm run preview:vite` – preview build locally
- `npm run lint` – run ESLint

## Scripts Webpack
- `npm run dev:webpack` – starts Webpack + json-server concurrently
- `npm run build:webpack` – builds for production
- `npm run preview:webpack` – preview build locally
- `npm run lint` – run ESLint

## Folder structure
```
public/
src/
  assets/
  styles/        # SCSS 7–1 architecture
    abstracts/   # _variables.scss, _functions.scss, _mixins.scss
    base/        # _reset.scss, _typography.scss
    components/  # _button.scss, _card.scss ...
    layout/      # _grid.scss, _header.scss, _footer.scss
    pages/       # _home.scss, _list.scss, ...
    themes/
    vendors/
    main.scss
  js/
    api/
      http.js        # axios instance
      endpoints.js   # REST endpoints
    core/
      store.js       # minimal state/pubsub
      utils.js
    components/
      # class-based components (ListView, Paginator, etc.)
    pages/
      # controllers per route/page
    main.js
  index.html
vite.config.js
.eslintrc.cjs
DEVLOG.md
Prompts.md
```

---

## LAB 1 – Figma (Web + Mobile), 4 pages (BEGINNER-FRIENDLY)
**Goal:** build simple desktop & mobile mockups and reusable elements.

### Required (6 pts)
1) Colors: pick 3–5 main colors (background, text, accent).  
2) Fonts: define 2 text styles (Headings, Body).  
3) Components: Button (default + hover), Input (default).  
4) Grids: 12-col (desktop ≥1280px), 4-col (mobile 360–390px).  
5) Pages: Design **4 pages** in both desktop & mobile.

### Optional (to 8 pts)
6) Use Auto layout on sections (cards, lists, forms).  
7) Create a small library: buttons, inputs, cards.

### Bonus (to 10–12 pts)
8) Prototype one flow (e.g., Search → Details → Form).  
9) Basic accessibility: check color contrast, add focus state.

**Submit:** Figma view link + short description of pages and chosen colors/fonts.

---

## LAB 2 – HTML & Semantics (skeleton)
- 4 pages with semantic tags (header/nav/main/section/article/aside/footer).
- Accessible images (alt), forms with labels.  
- (+) Extra: server-side templating (EJS/Pug) for repeated parts.

## LAB 3 – SCSS & Responsive
- SCSS 7–1, BEM.
- Mixins & functions (grid, container, rem(), color helpers).
- 3 breakpoints: 360–390 / 768 / ≥1280, responsive images.

## LAB 4 – JS + API (json-server)
- axios-based API client, list + filters + search + sort.
- Pagination (buttons or infinite scroll).
- Form with validation; localStorage cache.
- (+) Optional: hash-router; debounce search; optimistic UI for likes.

---

## Academic honesty / AI usage
- Keep a weekly **DEVLOG.md** and **Prompts.md** if AI was used.
- Unique prefixes in class/selectors encouraged to reduce plagiarism.


## Lab 2 (HTML structure)
- Pages: `index.html`, `courses.html`, `course-details.html`, `enrollment.html` (root).
- Shared parts are EJS partials in `src/partials/`, data in `src/data/site.js`. A small Vite plugin (`tools/vite-plugin-ejs.js`) renders them at build time.
- Build: `npm install && npm run build:vite`, output in `dist/` (relative paths, works from any folder).
- Preview is published with GitHub Pages (`.github/workflows/pages.yml`).


## Lab 3 (SCSS, responsive, 7-1)
Styles live in `src/styles/` and are compiled by Vite from `main.scss` (linked in `src/partials/head.ejs`).

| Folder | What is inside |
|---|---|
| `abstracts/` | `_variables.scss` (colors, type scale, spacing, breakpoints, grid), `_functions.scss` (`rem()`, `space()`, `clr()`, `mix-color()`, `css-color-mix()`, `alpha()`, `z()`), `_mixins.scss` (`respond`, `flex`, `grid`, `container`, `typography`, `make-row`, `make-col`, `card-surface`, `focus-ring`, `transition`, `animate`). Abstracts output no CSS. |
| `vendors/` | `_normalize.scss`, a small normalize layer. |
| `themes/` | `_light.scss`: design tokens as CSS custom properties (`--color-*`). |
| `base/` | reset, typography, base element styles, `@keyframes` (appear, fade, slide), utility classes (`u-mt-*`, `u-mb-*`, `u-pt-*`, `u-pb-*`, `u-hidden-*`, `u-anim-*`, `u-delay-*`), print styles. |
| `layout/` | header (with mobile menu), main, footer, custom grid classes (`grid-container`, `row`, `col-*`, `col-tablet-*`, `col-desktop-*`). |
| `components/` | BEM blocks: `button`, `input`, `nav`, `lang`, `hero`, `section`, `cards`, `course-card`, `chips`/`chip`, `filters`, `facts`, `program`, `form`, `skip-link`. |
| `pages/` | page-level layout, scoped by body modifiers `page--home`, `page--courses`, `page--course-details`, `page--enrollment`. |

Breakpoints (mobile first): base 360-390px, `tablet` from 768px, `desktop` from 1280px.
Course cards use the custom grid mixins (`make-row-responsive` + `make-col`) with gutters 16/24/24px: 1 column on mobile, 2 on tablet, 3 on desktop.
Images are responsive `<picture>` elements with webp `srcset` and a jpg fallback.
Animations respect `prefers-reduced-motion`.

Small JS in `src/js/`: `menu.js` (mobile menu, `MobileMenu` class) and `i18n.js` (EN/UK switch via `data-i18n`).

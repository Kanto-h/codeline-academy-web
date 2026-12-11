# Codeline Academy

A multi-page website for a fictional school of IT courses, built during the Web Technologies course without UI frameworks.

## Pages

Home, course catalog, course details, enrollment form.

## Stack

- Semantic HTML with shared EJS partials (header, footer, course card, picture) and schema.org microdata.
- SCSS with the 7-1 architecture, BEM naming, mixins and functions, 3 breakpoints, print styles.
- English / Ukrainian localization through `data-i18n` attributes.
- Vite for building, json-server as a mock API, ESLint.

Development notes for each week are in DEVLOG.md.

## Run

```
npm install
npm run dev:vite
```

The site opens at http://localhost:5173 and the mock API at http://localhost:5174. API routes are described in api/API_MAP.md.

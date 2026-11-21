# DEVLOG

Keep short weekly notes:
- What did you build this week?
- Problems faced (and how you solved them)
- A small code snippet you're proud of
- Plans for next week

## Week 1
- Lab 2: built 4 semantic HTML pages (Home, Courses, Course details, Enrollment) with EJS partials and schema.org microdata.
- Problem: Vite inlined small images as base64, which broke srcset. Fixed with assetsInlineLimit: 0.
- Plan: Lab 3 adds SCSS styles from the Figma layout.

## Week 2
- Simplified the Figma design (6 colors, one font family, fewer sections) and rebuilt the 4 pages to match it.
- Shared parts are EJS partials: header, footer, button, course card, picture.

## Week 3
- Lab 3: styled all pages with SCSS (7-1 architecture, BEM), mixins and functions, 3 breakpoints.
- Added utility classes, print styles, CSS animations and a custom grid mixin with gutters.
- Problem: Vite printed the Sass legacy API warning; fixed with `api: "modern-compiler"` in vite.config.js.

## Week 4
-

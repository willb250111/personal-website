# Decisions
- Better Auth, not Auth.js: Auth.js recommends it for new projects.
- 3D: CSS 3D transforms for the Content carousel, no 3D library (spec 02).
  React Three Fiber only if CSS proves impossible.
- Animation: Motion for About, Contact and the menu. Don't add GSAP as well.
  The menu uses CSS transitions in spec 01. Motion is added with the first page that needs it.
- Home prism: plain canvas, ported from the prototype. No library.
- Contact page has no message form, only contact cards and CVs.
- Reviews use one describing word, not stars. William approves each one.
- Custom CVs are open to anyone, with daily limits. AI budget: £5 a month in total.
- The dissertation stays hidden until it is marked.
- Launch can take longer than two weeks. Every feature gets built.
- Bipsync dates, public email and LinkedIn address: to be confirmed by William.
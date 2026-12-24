---
paths:
  - "src/components/**/*.{ts,tsx}"
  - "src/app/**/*.tsx"
---
# Interactive design rules
- Read the page's file in docs/design/ first. Port its prototype if it has one.
- Keep animation numbers in a constants.ts file beside the component.
- Render text and links on the server. Only the moving part is "use client".
- Use one animation loop per page. Stop it when idle, off screen or in a hidden tab.
- Never update React state on every frame. Use refs.
- Animate transform and opacity where possible.
- Every effect needs phone, keyboard and reduced-motion versions.
- Load fonts with next/font. Keep images in public/, not on other people's servers.

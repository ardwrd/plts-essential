# PLTS Essential — native Next.js demo

The Storefront, Administration and Point of Sale are now implemented as native Next.js App Router / React / TypeScript components. CSS and individual approved icon and heading artwork retain visual design consistency. The full-page SVG files remain design references, not the operational UI.

- Storefront: `src/components/plts-real-storefront.tsx` and associated React feature components.
- Admin and POS: `src/app/admin/` and `src/components/admin/`, with typed demo data, reusable components and local state.
- Review demo: https://plts.astakula.com/
- Admin: https://plts.astakula.com/admin/
- POS: https://plts.astakula.com/admin/#point-of-sale

Run `npm install`, `npm run check`, `npm run dev` or `npm run build`. GitHub Pages uses a static export (`out/`); the approved UI is not a production backend implementation.

## Review scope

The shared browser-local demo data is deliberately simulated: no actual inventory, funds, printing, carrier calls, authentication, MFA, or permission changes. The planned application API is Laravel; real transactional integrity, access enforcement, payments and production deployment remain separate.

See `docs/UI-AUDIT-2026-12-31.md` for prior baseline coverage and the latest migration audit notes. The previous Admin/POS HTML implementation remains recoverable from Git history, not as a competing live page.

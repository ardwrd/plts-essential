# PLTS Essential — Next.js SVG Fidelity Demo

**Next.js App Router + TypeScript + Tailwind CSS v4 + shadcn/ui Button**. Built for 8-screen responsive e-commerce prototype and GitHub Pages. The 16 exact **V13 SVG files** (8 Desktop + 8 Mobile) are stored under `public/screens/`.

## Visual fidelity

The website uses the authored V13 SVG masters as its render surfaces, instead of trying to imitate the 1440px and 390px geometry with newly written CSS. A transparent, keyboard-accessible interaction layer provides browsing, wishlist/cart actions, simulated checkout and screen transitions. **This is a fidelity-first interactive demo, not a full native Next.js storefront implementation.** Once all master screens have user approval, the layers can be progressively replaced by native HTML/shadcn components while retaining the same visual specs.

## Getting started

```bash
npm install
npm run dev
npm run build
```

Deployment: GitHub Settings → Pages → Source **GitHub Actions**; workflow `.github/workflows/deploy.yml` publishes the static `out/` export at `https://plts.astakula.com/` when DNS and Pages are configured. The existing `CNAME` points to `plts.astakula.com`; `NEXT_PUBLIC_SITE_BASE_PATH` is empty for the custom-domain root. If removing the domain, set it to `/plts-essential` for project pages.

## Controls

Click **DEMO** (bottom right) to navigate 8 screens or force Mobile/Desktop preview. Click the artwork's product cards, wishlist/cart icons and checkout buttons. Demo data are browser-local only; no order is processed.

## Audit and design safety

- Complete product card panels with padding on catalogue and wishlist (V13).
- Shopping Cart Desktop **Order Summary on the right**; mobile summary stacked.
- No CSS reinterpretation of section positions, sizing or typography.
- Icons remain vector from master; SVG font uses After Regular and Plus Jakarta Sans when installed on the viewing device.
- No font binaries included or redistributed.
- No real prices, stocks, voucher redemption, shipping quotes or payment gateway transactions.
- Focus-visible, reduced-motion and responsive controls supported.

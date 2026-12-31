# Integrated Point of Sale — R28 demo

Use `/admin/#point-of-sale`, not the separate SVG review. R28 approved art remains available under `/admin/r28/`. This implements native HTML controls within the existing standalone Admin page exported by Next.js, not a React rewrite or Laravel backend.

- Open shift with starting float; select products by category, search or SKU, choose available size/color/quantity. On mobile, the fixed View sale button opens the native cart.
- Select/add demo customer; edit quantity and line discount; apply transaction discount and existing eligible vouchers. A hold stores the unpaid cart without reserving/deducting stock. Resume checks available quantity and restores customer/discount/voucher. Void an unpaid sale without changing stock.
- Cash receives valid whole IDR and calculates change; QRIS needs simulated verification; split requires positive exact allocation and verification. A completed payment writes one offline order and changes the original shared stock and stock movement log once. Success, receipt, paper-size preview and history use the actual simulated order. No settlement or physical printing.
- Refund a quantity from a paid integrated POS transaction, prevent duplicate item refunds, optionally restock, and reflect the discount-adjusted net amount. Exchange one available same-price variant at a time, shift cash movements and cash refunds into the drawer reconciliation. Legacy seeded offline transactions are read-only for refund/exchange. Non-same-price exchanges and real approval/payment/accounting integrations are outside this static demo.
- Open drawer, cash in/out, expected cash, counted cash and variance/required reason; close shift only after current/held unpaid sales are resolved.
- State stays in the existing browser-local `plts.admin.demo.v3` record, so existing stock, orders, customers, and demo reset behavior remain. No shared cross-device data, real PII, actual funds, or role enforcement. This is not safe for operational sales.

Run against a local server serving `public/` (or Next.js `out/`) on port 4179:
`python3 scripts/audit-pos-integrated.py` with Python Playwright installed. It exercises the full demo workflow at 1440/1024/390 px, with regression assertions for stock, order IDs, payment amounts, refresh and reconciliation. The full storefront/Admin audit also traverses open shift and payment selection.

## Visual alignment
The POS workspace now uses its dedicated full-screen header (no Admin sidebar), with a POS navigation menu and Exit. The workspace panel coordinates are measured against approved 60 desktop/tablet and 60b mobile (1440×900, 1024×768, 390×844), and Cash Payment's dialog boundary is checked against approved 74 at all three sizes. These geometry regressions do not claim pixel-perfect icons, licensed fonts, or all modal states yet.

### Native catalogue availability states 92/94
In the POS header Menu, select Loading products (UI preview) or Product error (UI preview), or direct #point-of-sale?state=loading/error. Actual live demo cart, totals, customer and shift are retained. The loading skeleton and centered retry error match master panel geometry at 1440/1024/390; checkout and scan are disabled in the preview. Retry simulates loading then returns to available catalogue. No actual network request, stock sale or payment occurs; the regular operational demo remains unchanged.

The native POS drawer (62) provides sale, held sales, history, cash management, and explicitly labeled availability UI previews. Resume transaction (83) now lists/searches actual held sales and requires confirmation; with a current sale, Hold & resume safely retains it before switching. Reconciliation (91) compares actual simulated shift figures with physical count and carries the count into close-shift review (no close until confirmed). These remain browser-only simulations.

### Further native visual parity (64, 65, 73)
The variant dialog uses separate color/size radio groups, quantity controls, live remaining stock and a disabled Add to sale state when the selected variant is unavailable (rather than filtering unavailable variants out). Payment method uses a radio choice with the actual cart total and separate Continue. Regression tests assert both visual frame sizes, stock gating and the prior simulated checkout operations.

### Native cart/customer states 63, 66–72
Barcode lookup uses keyboard/scanner-style code entry and valid SKU recovery. Customer selection lists actual browser-local demo customers with search by name/email/phone; the detail reads the local order history, contact profile and paid sale total. Add/Edit Customer retains only fictional contact information and optional consent (no messages are sent). Cart item edit reads actual stock, variant and quantity; discounts show calculated local savings and require a reason. Voucher code Apply selects an eligible offer and previews totals; only Apply voucher updates the demo cart. All eight frames use measured R28 sizes, internal scrollable content and a permanently visible action footer. Local integrated tests traverse 1440/1024/390 viewports with frame/footer assertions, invalid barcode recovery, customer lookup and the previous sale-to-reconciliation regression.

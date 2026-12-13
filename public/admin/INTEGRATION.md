# PLTS presentation integration (browser-only)
Admin route: /admin/. Frontend source is maintained separately.

On successful demo checkout, before clearing cart, append a record to localStorage key `plts.demo.onlineOrders.v1` (JSON array). Example:
```js
const demoOrder = {
  id: "PLTS-DEMO-" + Date.now(),
  customer: "Demo customer", // no real PII
  payment: "Paid", // or "Pending" to simulate payment in admin
  method: "QRIS",
  date: "2026-12-13", // YYYY-MM-DD
  shipping: 18000,
  discount: 0,
  items: [{ productId: "flow", color: "Black", size: "S", qty: 1 }]
};
const key = "plts.demo.onlineOrders.v1";
const queue = JSON.parse(localStorage.getItem(key) || "[]");
localStorage.setItem(key, JSON.stringify([...queue, demoOrder]));
```
Use the existing storefront cart item id, color, size, quantity for each item. Use the exact same order ID in the checkout confirmation. Keep customer data fictional. Use the same browser and origin for storefront and admin. Admin imports on startup, window focus and storage events, deduplicates by ID, and deducts inventory on paid orders (pending orders are handled by simulated Payments). Unknown variants are not imported. Admin reset clears its state and queue. Admin state is available at `plts.admin.demo.v3` for read-only demo catalogue/stock inspection; do not overwrite it from the frontend. This is not a production backend, real payment, authentication, or multi-device sync.

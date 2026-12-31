# Storefront R10 review candidates (42, 44, 45)
These three designs are not marked approved. They are native connected review candidates for the existing Next.js storefront:
- 42 Quick View from a product card (existing quick-add remains independent); variants and Size Guide, add to bag, full details.
- 44 Image Zoom from product detail and Quick View; four gallery positions with the existing image/placeholder policy.
- 45 Mini Cart from header shopping bag; existing cart quantities, removal, subtotal, checkout and full cart.

Desktop geometry: Quick View x280 y160 880×580; Zoom full viewport; Mini Cart x970 y0 470×900 (1440×900). Mobile: 390×844 full-height states. Three viewport tests, including cart data unchanged except authorized local shopping simulation. Available variant set comes from existing demo; missing approved product images are not manufactured. Existing storefront placeholder is retained; visual review is still pending.

## Additional review candidates 46/48/52/54/56
- 46 Apply Voucher: Checkout → Choose voucher, with PLTSDEMO selection and the existing demo coupon validation.
- 48 Select Address: Checkout → Select saved address. Existing session-only address book, editable fictional-address form; incomplete saved samples leave missing fields blank for completion. No real address data is transmitted or added to an order.
- 52 Remove Address confirmation: Address Book → Remove; cancel or confirm one local saved address without altering any orders.
- 54 Loading skeleton: /#shop?state=loading
- 56 Error and retry: /#search-results?state=error. Retry briefly displays loading then returns to normal catalogue results. These two states are explicitly simulated previews, not a claim of an API error or live network request.

Desktop voucher card 560×450 centered, address card 620×540 centered, confirmation 480×270; mobile voucher 390×450 bottom sheet, address full screen, confirm 350×270 centered. Responsive 3-viewport tests, actual checkout and navigation controls; no data changes beyond existing authorized browser simulation. R10 design approval remains pending.

## Refined interactions 40/41/43/47/49/50/51/53/55
- 40 Search overlay from header: popular/matching searches, actual results route.
- 41 Quick Add with actual product variant choices; 43 Size Guide retains source measurements marked illustrative and returns to originating dialog.
- 47 Filter Products drawer: stage category/size/color/in-stock selections, then apply; native existing catalogue data, not generated product inventory.
- 49–50 Delivery and payment selectors, linked to existing checkout radios and totals. No carrier quote or payment executed.
- 51 Accepted bag toast: top-right responsive card, selected variant, dismiss and view bag.
- 53 Checkout inline validation from actual required and email/phone controls; browser validation still prevents submission. No contact data persisted in order queue.
- 55 Actual empty search results with Clear Filters / Back to Shop All.

All 17 R10 states now represented as connected UI candidates; 51 was accepted, the other 16 remain pending visual ACC. Measured master modal/sheet geometry for selector states, responsive tablet fallback, explicit actual-data deviations. These are not a production service or a claim of complete pixel parity.

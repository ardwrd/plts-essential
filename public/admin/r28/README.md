# R28 additional Admin & POS UI
The R28 approved design master contains 84 numbered interfaces (57–140), plus one mobile alternate (60b). This supplement compares that master against main at 6047a4e1ec623577209eac812214a757c852b117.

- 18 states have an existing native workflow; the manifest links to those routes rather than copying their artwork or replacing their logic. That coverage means equivalent workflow, **not** asserted one-to-one geometry.
- 67 states/alternates, including 165 device-specific views, add the missing or more detailed R28 UI states. The exact approved UI is rendered using the original vector surface (as the original storefront fidelity approach does), with native HTML keyboard-accessible controls layered on top and view-to-view transitions. This is not a full rewrite into native component layout.
- Existing admin links to this path from the preview footer. Select an interface, module and device, or access `/admin/r28/?state=73&device=mobile` directly.
- Existing Admin, storefront, inventory state, order state and localStorage are unchanged. Payment, stock transfer, account invitation, password reset, and settlement actions are preview-only; no live calls, real credentials, persistent form values or emails. No backend logic is asserted or implemented here.
- The vector bundle is compressed, not a flattened PNG. SHA256 of every source-approved SVG is checked before display when secure-context Web Crypto is available. Editable SVG masters remain in the design pack. Rebuild data with `python3 scripts/build-r28-ui.py <extracted-R28-master>` (Inkscape + lxml required).
- `manifest.json` is the full coverage matrix including existing-flow evidence, and `scripts/audit-r28-ui.py` validates every exact device variant and several preview navigation flows. The checks don't establish production functionality or full pixel parity with licensed fonts installed.

## Review corrections
- Auto selects the existing mobile layout in compact tablet view (all 67 supplemental states at 768px; 34 desktop/mobile states also at 1024px). Where an approved tablet view exists, Auto uses it at 900–1100px. This is a readable responsive fallback, not 34 newly approved tablet SVGs.
- Browser Back/Forward follows interface changes. Fictional selections and inputs are retained in memory on device switches; no localStorage, persistence or backend.
- Whole-IDR cash/split inputs reject malformed or negative values, show live change/allocation in the artwork, and require demo QRIS verification. Native selects and checkboxes are overlaid on matching vector geometry, including the 42-item role matrix; their values are fictional examples. A role or payment action never changes real data.
- Audit covers the original exact device variants and additional 768/1024 Auto checks, navigation and control regressions.

- The simulated payment method, received cash, change and QRIS allocation carry through confirmation and receipt views (no actual payment).

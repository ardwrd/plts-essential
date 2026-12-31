# R28 Workspace detail integration
Native UI routes inside the existing administration shell:
- 95 Overview → Reporting period
- 98 Orders → Cancel order (unpaid, pending orders)
- 100 Payments → Verify payment
- 101 Fulfilment → Packing & dispatch (paid, processing orders)
- 104 Returns & Exchanges → Return resolution

Reference: approved PLTS_UI_Master.zip, 02_Admin/27_Workspace. Desktop detail left/right panel x=268/1014, y=182, widths 730/396 at 1440px; mobile x=13, y=213, width=364 at 390px. Tablet is a responsive fallback because no tablet source exists for these five pages. Native form validation, radio/check inputs and browser back/deep links are included; screenshots checked locally. Record content and resulting panel heights can vary with current demo records, and the shared shell/font/icons retain existing implementation. This is not a claim of whole-screen pixel-perfect parity.

These new detail actions are UI previews only. They do not call providers, alter orders/inventory, send notifications or change real reporting periods. Existing operational demo controls remain available alongside them. Initial test covers 5 screens at 1440×900, 1024×768, and 390×844, geometry, navigation history, form constraints and preservation of existing demo data.

# R28 Shared Admin UI
136–138: native Access UI linked from Staff & Roles → Access UI. Sign-in, forgot/reset password forms are browser-only previews. No real authentication, credential storage/transmission, recovery email or password change. No real accounts or permissions are created.
139: access-denied state available from Staff & Roles, navigation back and dashboard.
140: connected page editor preview from Pages & Policies with native unsaved-changes dialog (Keep editing, Discard changes, close). Existing live demo page editor remains separate and untouched; this state is not yet an application-wide dirty-form guard.

Approved card positions: desktop auth x499 y204 w442, mobile x13 y142 w364; access-denied desktop x594 y251 w490, mobile x13 y218 w364; unsaved modal x475 y330 w490 h240 and mobile x16 y302 w358 h240. 15 local browser scenarios check navigation, form validation, no external authentication, no data changes, and responsive geometry. Tablet fallback has no approved tablet SVG. UI is not yet a production authentication or permissions implementation.

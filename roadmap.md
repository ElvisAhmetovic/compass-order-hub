# Roadmap

## CRM + client portal redesign (approved plan 2026-11-30)
- [x] Workspace look: colours, font, shadows, rounded corners (CRM + portal only, public site untouched)
- [x] Shared building blocks: page header, status badge, empty state, table loading placeholder
- [x] CRM sidebar: grouped sections, refined look, search button
- [x] Global search (Ctrl/⌘+K) for clients, orders, invoices
- [x] Client portal: top navigation layout
- [x] CRM sidebar: collapse to icons only, brand logo
- [x] Dashboard: "Today" strip and quick actions
- [x] CRM top bar with breadcrumbs, search and account on every team page
- [x] Buttons, inputs, cards, tabs, tables, dialogs restyled (workspace only); status colours unified via tokens across CRM pages
- [x] Apply page header / status badges / empty states page by page (orders, invoices, clients, tickets, replies)
- [ ] Portal pages: overview cards, phone card lists, chat-style support

## Redesign QA sweep (approved 2026-11-30)
- [x] Leftover fixed colours swapped for workspace/status colours (invoice preview kept, mirrors PDF)
- [x] Same title style on every team page; loading placeholders; empty-state cards on main lists
- [x] Tickets, support, tasks and portal invoice/support badges use shared status colours
- [x] Menus, popovers, tooltips, tick boxes, switches restyled (workspace only)
- [ ] Signed-in screenshot pass of every page in light/dark and phone width (needs a team login)

## Security fixes (plan approved 2026-11-30)
- [x] Step 1: invoice functions team/server only
- [x] Step 2: portal login status lookup team only
- [x] Step 3: old role checks moved to user_roles; 4 client accounts given client role, 14 others stay without access
- [x] Step 4: existing clients get a one-time set-password link; team emails never turned into clients
- [x] Step 5c: review-request emails need trigger code or team login
- [x] Orders view rule uses protected roles
- [x] #8 clients list: admins all, agents own rows only, everyone else nothing
- [x] Step 5a/5b: functions locked; replacement jobs *-v2 send the vault code (old jobs 2/4/6 can't be removed, now refused)
- [ ] Old jobs 2,4,5,6 refused but can't be removed by us (owned by another database user)
- [ ] Owner: switch off public sign-up in Supabase Auth settings if not needed

## Design and comfort pass 2 (approved 2026-11-30)
- [x] Pop-ups close on outside click / Esc; asks "Discard changes?" when typed; blocked while saving
- [x] Styled confirmation box replaces 15 browser confirms
- [x] Quick-and-calm motion, unified toast look, last plain "Loading..." texts replaced, red trash buttons, keyboard focus ring
- [ ] Signed-in click-through of team pages (signed-in checks not available here; owner checks)

## Monthly invoices (Dec 2026)
- [x] Bank accounts: German Bank + Media Marketing Payoneer, Webs Workers removed
- [x] Sender stops before the ~150 s edge limit and continues in a fresh run
- [x] Daily catch-up: same time budget + continuation, so every due client is reached
- [x] Watch the 09:00 UTC catch-up send the remaining December invoices (done 1 Dec: 66 of 68 sent, 2 not due)

## Design QA round 3 (approved 2026-11-30)
- [x] Leftover offer and portal status colours moved to status colours
- [x] Page fade-in, staggered Today cards, table rows fade, count-up numbers, status pulse on change, tab pop, shimmer loading
- [ ] Check-mark pop on save buttons (not done: needs per-form changes)
- [ ] Signed-in visual check of the new motion (owner)

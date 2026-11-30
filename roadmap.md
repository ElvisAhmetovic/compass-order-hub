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
- [ ] Step 3: old role checks — waiting on owner's choice of roles for 18 accounts without a role + 1 mismatch
- [ ] Step 4: "send me my login" reset-link change — waiting on approval of email change
- [ ] Step 5: secret code for automatic email jobs

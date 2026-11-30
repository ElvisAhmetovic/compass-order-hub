# Fresh look across the whole team CRM

Bring every admin/team page and the sidebar onto the same "calm workspace" look the client portal now uses. The public website stays exactly as it is.

## What you will see

- **Sidebar**: deep navy panel with a clean company logo mark + "Media Marketing" wordmark at the top (replacing the plain "Media Marketing - CRM" text), consistent line icons in one size and weight, soft highlighted pill for the active page, small section headings, and a button to collapse it to icons only (remembered per browser). Show/hide and "More..." keep working.
- **Top bar on every team page**: page title, breadcrumb trail, quick search (Ctrl/⌘+K), and your account menu.
- **Fonts**: Plus Jakarta Sans everywhere in the CRM, clearer heading sizes, tabular numbers in money and date columns.
- **Buttons**: rounder, slightly taller, softer shadows, clear focus ring; one consistent set (main, secondary, outline, quiet, danger) used on all pages.
- **Status buttons and badges**: one colour meaning everywhere — green = paid/done, amber = waiting, red = overdue/problem, blue = in progress, grey = draft/cancelled — replacing the many hand-picked colours on orders, invoices, reminders, tickets, replies, offers, tasks and work hours.
- **Cards, tables, dialogs, inputs, tabs**: white cards with soft shadows, sticky table headers, row hover, tidy empty states and loading placeholders, matching dialogs and form fields.
- **Dashboard**: "Today" strip (overdue invoices, open tickets, new replies, tasks due) and quick actions (new order, new invoice, new offer). Finance totals stay owner-only.
- **Dark mode** reworked to match.

## Build order

1. Shared pieces: restyle buttons, badges, inputs, cards, tabs, dialogs, tables globally for the CRM; add status colour tokens.
2. Sidebar logo, icon set, collapse-to-icons; top bar on every team page.
3. Dashboard "Today" strip and quick actions.
4. Page by page: Orders, Invoices, Invoice Status, Reminders, Offers/Proposals, Clients + profile, Customer Tickets, Tech Support, AI Outreach + Replies, Work Hours (+ Admin), Client Portal Activity, Invoice Audit Log, Team Chat, Tasks, Social Media, Settings — page header, status badges, empty states.
5. Check light/dark and desktop/phone.

## Technical details

- All look changes stay under `html.workspace` (set by `WorkspaceScope` via `isPublicSitePath`); `src/components/ui/button.tsx`, `badge.tsx`, `card.tsx`, `table.tsx`, `tabs.tsx`, `dialog.tsx`, `input.tsx` get refined variants driven by tokens so the public site, which uses the same components, is visually unchanged (workspace-scoped CSS for shape/shadow; new variants opt-in).
- New tokens `--success/--warning/--danger/--info` (+ foreground) in `src/index.css` and `tailwind.config.ts`; `StatusBadge` uses them; replace hard-coded `bg-green-*/bg-red-*/bg-yellow-*` etc. in pages/components (Invoices, MultiStatusBadges, PaymentReminderCard, TaskManager, InternalChat, InquiriesList, WorkHoursTable, InvoiceAuditLogPage, …) with `statusTone`/`StatusBadge`. Invoice preview/PDF colours stay untouched.
- Logo: SVG mark component in `src/components/layout/BrandMark.tsx`, used in sidebar and portal header. Icons stay lucide-react (no new packages), unified `size-4`/stroke 1.75.
- `AppTopBar` with breadcrumbs from route map; mounted in the admin layout.
- Sidebar collapse state in localStorage; labels unchanged so Settings show/hide still matches.
- Unchanged logic: `canViewFinanceTotals`, `isTeamRole`, portal ownership, `must()` load errors, sidebar config store.
- Tests: `statusTone` mapping tests extended for new statuses; sidebar tests updated for collapse; no snapshot tests.

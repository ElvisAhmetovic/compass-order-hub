# Redesign QA sweep: team CRM and client portal

## What the audit found
- No team page uses the new page header yet; each page still has its own title style.
- 85 places still show status with plain badges, and about 30 files still use old fixed colours (for example the order rows, multi-status badges, assign-orders dialog, Work Hours Admin, payment reminder card, order search, rankings, offers, inventory, activity feeds). In dark mode these look wrong, and the colours don't match the new status colours.
- Several pages still show a plain "Loading..." text instead of the new loading placeholders (Customer Tickets, ticket detail, Monthly Packages, Invoice detail, Invoice Audit Log).
- Empty lists mostly show a plain line of text instead of the new empty-state card.
- The portal overview, phone-friendly lists and chat-style support are still open on the roadmap.

## Plan, in order
1. **Status colours everywhere**: every status (orders, invoices, monthly packages, offers, tickets, replies, reminders, work hours, inventory) uses the shared status badge: green = paid/done, amber = waiting, red = overdue/problem, blue = in progress, grey = draft/cancelled. Add any statuses that aren't mapped yet.
2. **Old colours swapped**: replace the fixed colours in the files above with the workspace colours, so light and dark mode both look right. Invoice preview stays as it is, because it must match the PDF.
3. **Page headers**: every team page gets the same header (title, short description, main buttons on the right): Dashboard, Orders, Invoices, Invoice Status, Monthly/Yearly Packages, Offers, Proposals, Clients, Companies, Customer Tickets, Support, Tech Support, AI Outreach, Assistant, Reminders, Inventory, Work Hours, Work Hours Admin, Rankings, Team Chat, User Management, Analytics, Settings, Profile, Text Library, Email Management, audit and activity logs.
4. **Buttons and icons**: one button style per job (main action, secondary, delete in red, icon-only buttons with a tooltip); same icon size and set in tables and headers; remove leftover odd styles.
5. **Loading and empty states**: replace "Loading..." with loading placeholders and plain "nothing found" lines with the empty-state card, with a helpful button where it makes sense ("New order", "Clear filters").
6. **Tables, dialogs, forms**: sticky table headers, row hover, same spacing; dialogs with the same header and button order (Cancel left, main action right); form fields with labels and clear error text.
7. **Client portal finish**: overview cards ("what you owe", "in progress"), card lists instead of tables on phones, chat-style support conversation. Load failures keep showing the retry card.
8. **QA rounds**: open every team and portal page in light and dark mode, on desktop and phone width, and fix whatever still looks off. Confirm the public website is unchanged.

## What stays the same
- No data, permissions, emails, invoices/PDFs or prices change.
- Finance totals stay owner-only; show/hide in Settings keeps working.
- The public website keeps its own look.

## Technical details
- Extend `src/lib/statusTone.ts` with missing statuses and its test; migrate `MultiStatusBadges`, `OrderRow`, `OrderModal` and page-level `<Badge>` status usages to `StatusBadge`.
- Replace raw `text/bg/border-<colour>-<n>` classes in non-public, non-PDF components with `--status-*`/success/warning/info tokens; `InvoicePreview.tsx` excluded (mirrors PDF).
- `PageHeader`, `EmptyState`, `TableSkeleton` from `src/components/layout/` applied per page; portal layouts keep `must()`/retry cards.
- Verification: typecheck/build log, existing tests, signed-out browser check of `/login` and `/` (public unchanged); signed-in pages can't be opened here, so a screenshot pass needs the user.
- Update `roadmap.md` as each step is done.

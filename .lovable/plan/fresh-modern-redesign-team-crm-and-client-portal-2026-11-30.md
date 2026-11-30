# Fresh modern redesign: team CRM and client portal

The public website stays exactly as it is. Only the pages your team and your clients sign in to change. No data, prices, permissions or wording rules change, only how things look and feel to use.

## Visual direction: "Calm workspace"
- Light, airy background with white cards, soft shadows and rounded corners; a deep navy accent kept from your brand, plus one brighter blue for buttons and active states.
- Clear colour meaning everywhere: green = paid/done, amber = waiting, red = overdue/problem, grey = draft/cancelled.
- A clean, modern font with bigger, bolder page titles and calmer body text.
- Dark mode reworked to match, with proper contrast.

## Team CRM
1. **Sidebar**: grouped sections (Work, Sales, Finance, Clients, Team, Settings) with small headings, a slimmer look, a clearer active page, and an option to collapse it to icons only.
2. **Top bar on every page**: page title, breadcrumbs, a global search (clients, orders, invoices) opened with Ctrl/⌘+K, and your profile menu.
3. **Dashboard**: tidier cards with icons and trend arrows, a "Today" strip (late work hours, open tickets, overdue invoices) and quick actions (new order, new invoice, new client). Finance totals stay owner-only.
4. **Tables (orders, invoices, clients, tickets, replies)**: sticky header, row hover, consistent status badges, a clear empty state, loading placeholders instead of blank screens, and remembered filters per page.
5. **Forms and dialogs**: consistent layout, clear required fields, inline error messages, and a confirm step before anything destructive.
6. **Small QOL**: toasts in one corner with consistent wording, keyboard shortcut for search, "back to list" that keeps your place, and fast page switching without flashes.

## Client portal
1. New portal layout: simple top navigation (Overview, Orders, Invoices, Support, Settings) that works well on phones.
2. **Overview**: a friendly welcome, "what you owe" and "what's in progress" cards, and a big clear Pay button when something is open.
3. **Orders and invoices**: card list on phone, table on desktop, clear status badges, and download/pay buttons right on each row.
4. **Support**: chat-style message thread with clear "waiting for you / waiting for us" status.
5. Load failures keep showing the retry card, never an empty "nothing owed".

## Build order
1. Design tokens (colours, font, shadows, radius) and shared building blocks (page header, status badge, empty state, loading placeholder).
2. CRM sidebar and top bar with search.
3. Dashboard.
4. Main tables and forms, page by page.
5. Client portal layout, then its pages.
6. Check every changed page in light and dark mode, on desktop and phone.

## Technical details
- Tokens in `src/index.css` / `tailwind.config.ts` (HSL, semantic only); public marketing pages keep their own styles untouched.
- New shared components in `src/components/layout/` (`AppTopBar`, `PageHeader`, `StatusBadge`, `EmptyState`, `TableSkeleton`) and `src/components/client-portal/PortalLayout`.
- Command search via the existing shadcn `Command` dialog querying `clients`, `orders`, `invoices` with current RLS (team only).
- Sidebar grouping keeps existing labels so Settings show/hide choices and "More..." still work.
- `canViewFinanceTotals`, `isTeamRole`, portal ownership and `must()` error handling stay as they are; existing tests must keep passing, plus tests for the status-colour mapping and search result filtering.
- No new packages.

# Settings: show/hide every sidebar entry

The Settings page "Sidebar" tick list is missing several entries that exist in the sidebar, so they can't be shown or hidden today.

## Entries to add to the tick list
- Work Hours Admin
- Client Portal Activity
- Invoice Status
- Reminders
- Invoice Audit Log
- Offers
- AI (the whole AI group: Assistant, AI Outreach, Services Knowledge)
- Social Media (the whole Social Media group)

Unticking works the same as today: the entry moves out of the main list into the "More..." section at the bottom, so nothing becomes unreachable. Dashboard and Settings stay always visible.

## Technical details
- `src/pages/Settings.tsx`: extend `ALL_SIDEBAR_ITEMS` with the labels above, ordered like the sidebar.
- `src/components/dashboard/Sidebar.tsx`: AI and Social Media groups check `isHidden('AI')` / `isHidden('Social Media')`; when hidden, the group renders inside the "More..." section instead of its normal spot.
- Small test: when "AI" is hidden, the AI group is rendered under More and not in the main list (extend `SidebarAiGroup.test.tsx`).
- No database change: labels are stored in the existing `sidebar_config.hidden_items`.

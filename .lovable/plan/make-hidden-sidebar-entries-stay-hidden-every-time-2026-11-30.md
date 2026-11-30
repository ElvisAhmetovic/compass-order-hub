# Make hidden sidebar entries stay hidden, every time

## What's still left
- The AI and Social Media groups are drawn separately from the other entries, so they can still pop up for a moment before your choices load.
- The sidebar and the Settings page each load your choices on their own, and the sidebar loads them again every time you open a new page. Every load is a fresh chance for a flash or for different pages to disagree.
- If loading your choices fails, the sidebar quietly shows every entry.

## Fix
- Load your sidebar choices once for the whole app and share them, so every page and the Settings checklist always agree and moving between pages never reloads them.
- While your choices are loading, also hold back the AI and Social Media groups, not just the single entries.
- If loading fails, keep the last known choices instead of showing everything, and try again quietly.
- Ticking or unticking in Settings updates the sidebar instantly, and other open tabs follow live as before.

## Technical details
- `src/hooks/useSidebarConfig.ts`: move state into a module-level store (single fetch, single realtime channel, subscribers via `useSyncExternalStore`), keep the localStorage cache, retry once on fetch error, never reset to `[]` on error.
- `src/components/dashboard/Sidebar.tsx`: gate `renderAiGroup`/`renderSocialGroup` and the "More..." block on `ready`.
- Tests: cached "Work Hours Admin" hidden on first render; fetch error keeps the cached list; two hook users share one fetch.

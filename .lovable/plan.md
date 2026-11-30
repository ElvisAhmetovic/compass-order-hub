# Stop hidden sidebar items flashing after refresh

## What's happening
Your choice is saved correctly: "Work Hours Admin" is in the saved list of hidden items. But after a refresh, the sidebar first draws every entry, then a moment later loads your saved choices and moves the unticked ones into "More...". That's why Work Hours Admin (and every other unticked entry) briefly shows up.

## Fix
- The sidebar remembers the last known hidden list in the browser and uses it right away on refresh, so unticked entries start in "More..." immediately.
- On the very first load (nothing remembered yet), the sidebar waits for the saved settings before showing the entries you can hide, instead of showing them all first.
- The saved settings stay the source of truth: once loaded they replace the remembered list, and changes made in Settings still update the sidebar live.

## Technical details
- `src/hooks/useSidebarConfig.ts`: initialise `hiddenItems` from a localStorage cache (`sidebar_hidden_items`), add a `loaded` flag, write the cache after the fetch, on realtime updates and in `toggleItem`.
- `src/components/dashboard/Sidebar.tsx`: while `!loaded` and no cache exists, render only always-visible items (Dashboard, Settings) so nothing flashes.
- Add a small test: given a cached hidden list containing "Work Hours Admin", the hook reports it hidden on first render.

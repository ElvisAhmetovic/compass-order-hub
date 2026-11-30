# Design QA round 3 + more animations (team CRM and client portal only)

Public website, invoice/offer PDFs, data and permissions stay unchanged. All motion stays short (150–300 ms) and switches off when a device asks for less motion.

## 1. QA sweep (find what earlier rounds missed)
- Scan every team and portal page for leftovers: plain status text without coloured badges, old fixed colours, plain "Loading..."/"No data" text, buttons without icons or with mixed sizes, uneven spacing, cards without the new style, inconsistent icon sizes.
- Check light and dark mode, desktop and phone width on the pages reachable without sign-in, plus a code-level check of every signed-in page.
- Fix each finding in the same round; list anything only visible when signed in.

## 2. New animations
- Page change: content fades and rises slightly when moving between pages.
- Lists and cards: rows and dashboard cards appear one after another (short stagger) on first load.
- Numbers: Today strip and dashboard counts count up briefly when they load (counts only, money totals unchanged and still owner-only).
- Sidebar: smooth width change when collapsing, active item highlight slides to the new item.
- Tabs: underline/pill slides to the selected tab.
- Status changes: a badge briefly pulses when its status changes.
- Success feedback: a small check-mark pop on save buttons after a successful save.
- Skeleton loading placeholders get a soft shimmer.
- Portal: overview cards lift slightly on pointer, unread badge gently pulses once.

## 3. Checks
- Full test suite, build, Playwright screenshots of login and portal login in light/dark, desktop/phone; confirm public homepage unchanged and reduced-motion turns animations off.

## Technical details
- CSS-only keyframes and utility classes under `html.workspace` in `src/index.css` (no new packages); stagger via a `--i` CSS variable set inline.
- Page transition via a keyed wrapper in `Layout.tsx` and `ClientLayout.tsx` on `location.pathname`.
- Count-up as a small hook `src/hooks/useCountUp.ts` with a unit test (ends on the exact value, instant under reduced motion).
- Tabs/sidebar slides via CSS transitions on existing `ui-tab`/`sb-item` markers.
- `roadmap.md` gets a "Design QA round 3" checklist.

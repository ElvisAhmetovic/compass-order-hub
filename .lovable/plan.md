# Design and comfort pass 2: closing, motion, confirmations, final QA

The team CRM and client portal only. The public website and invoice PDFs stay unchanged.

## What we found (checked today)
- **Clicking outside doesn't close windows:** 20 pop-up windows can only be closed with the X. Examples: New/Edit Client, New/Edit Company, Order, Status change, Add/Edit User, Send invoice, Reminders, Monthly package, Tech support, Import, Text library.
- **Plain browser warnings for deletes:** 15 delete or move actions use the browser's grey "OK / Cancel" box instead of a styled one. Examples: deleting an order, a company, a ticket or a user, and moving an order to yearly packages.
- **Two kinds of notifications:** most screens use one notification style and 5 use another, so they look different.
- **Loading text:** 6 places still show plain "Loading..." text, including work hours, an inquiry, the reminder history and order search.
- **Little motion:** buttons give almost no feedback when pressed, and windows and menus open with the basic default fade.

## What changes
1. **Closing windows the natural way:** every pop-up closes by clicking outside it or pressing Esc, as well as with X or Cancel. If you've typed something and haven't saved, it asks "Discard changes?" first, so nothing is lost by accident. While a save or send is running, it can't close mid-way.
2. **One styled confirmation box:** it replaces all 15 browser warnings. Delete actions get a red button, and the box shows the name of what you're deleting.
3. **Motion style "quick and calm":**
   - Buttons press in slightly when clicked.
   - Windows zoom in softly and fade out when closing.
   - Menus and dropdowns slide in from their button.
   - Rows and cards show a soft highlight when you point at them.
   - Tabs and the sidebar move smoothly.
   - All of it lasts 150–200 ms and is switched off for people whose device asks for less motion.
4. **One notification style:** every success or error message looks and animates the same. Each has an icon and status colour, and closes on its own or with a swipe.
5. **Loading:** the last 6 "Loading..." texts become loading placeholders or spinners. Buttons show a spinner while saving, and can't be double-clicked.
6. **Icons and buttons:**
   - Icons get one size per place (buttons, tables, sidebar) and one line weight.
   - Icon-only buttons get a tooltip and a clear outline when you move to them with the keyboard.
   - Delete buttons are red everywhere.
7. **QA rounds:** before and after screenshots of all main team pages and portal pages, in light and dark mode, at desktop and phone width. I fix anything that looks off and give you a short report. Pages that need a login are checked as far as the preview allows, and I'll list which ones you need to check yourself.

## Not changing
Data, permissions, prices, emails, PDFs and the public website.

## Technical details
- `src/components/ui/dialog.tsx`: add a `guardClose` / `dirty` and `busy` prop. Outside click and Esc call `onOpenChange(false)`, unless `busy` is set, or `dirty` is set and the discard prompt is cancelled. Remove the `onPointerDownOutside`/`onFocusOutside` preventDefault from the 20 files, and pass `dirty` from each form's state.
- New `src/components/layout/ConfirmDialog.tsx` + `useConfirm()` promise hook (AlertDialog). Replace the 15 `confirm()` calls with it, keeping the same conditions and the same follow-up actions.
- Notifications: route the 5 `sonner` users through the shared toaster, or style sonner to match. No package changes.
- Motion: workspace-only CSS in `index.css`, plus `ui-*` classes for press, pop-in and menu slide (`active:scale-[0.98]`, `data-[state]` keyframes), behind `prefers-reduced-motion`.
- Tests: a dialog close-guard test (outside click closes a clean form, asks on a dirty one, blocked while busy) and a confirm-hook test (resolves true/false). The existing suite and a build must stay green.
- Browser QA with Playwright on the pages reachable without login. Signed-in pages are listed for a manual check.

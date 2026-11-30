# Monthly invoices on 1 December: no Wise account

## What I checked
- The automatic monthly run is scheduled for the 1st of each month at 08:00 UTC (09:00 German time). The next run is tomorrow, 1 December.
- The daily catch-up run (09:00 UTC) doesn't create its own PDF. It uses the same monthly function.
- That function, deployed this morning, lists only: **German Bank Account** (DE91 2407 0368 0071 5722 00) and **Webs Workers LTD Revolut** (GB40 REVO 2301 2083 3444 14).
- Neither Wise account (BE75… or BE79…) is in it. A test blocks either one from coming back.
- The manual "Send monthly invoice" button also uses German + Revolut only.

## Changes
None needed.

## Optional after tomorrow's run
- Open one of the monthly PDFs sent on 1 December and confirm that only the German and Revolut accounts appear.

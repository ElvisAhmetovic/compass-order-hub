# Fix #8: lock the clients list to admins and agents

## What we found (checked today)
- The clients list has 4 overlapping rules: anyone signed in can add a client, and anyone can read, change or delete client rows they created. Admins can do everything.
- Who created the 774 client rows today: 749 by admins, 1 by a client account, 24 by accounts that no longer have a role.
- Agents can currently only see clients they created themselves, not all clients.
- No client portal page reads the clients list. Only team pages, quick search and server jobs do. Server jobs aren't affected by these rules.

## Decision needed (will ask before building)
Should agents see all clients, like admins, or only the ones they created, like today? The plan uses "same as today" by default, so nothing changes for agents.

## Scenarios
- Given an admin, when they open Clients, then they see, add, edit and delete every client (unchanged).
- Given an agent, when they open Clients, then they see and edit the clients they created, and can add new ones (unchanged).
- Given a client account, when it asks for the clients list, then it gets nothing and can't add, change or delete anything. This includes the 1 row that client created.
- Given an account with no role, when it asks, then it gets nothing.
- Given a visitor who isn't signed in, then they get nothing.
- Given an agent, when they try to move a client to another person's name, then it's refused.

## Steps
1. One new migration that replaces the 4 rules with one rule per action (read, add, change, delete). Each rule requires an admin or agent first, and agents are also limited to their own rows.
2. Read-only checks as each type of account: admin, agent, client, no role, logged out. The checks run inside a transaction that's rolled back, so no data changes.
3. Click through Clients, quick search and a client profile in the preview.
4. Undo path: a ready-made migration that brings back the old rules.

## Technical details
- Drop: "Users can create their own clients", "Users can manage their clients", "Users can view their clients", "Users can view their own clients".
- Create, all TO authenticated:
  - select: `is_admin() OR (is_team() AND auth.uid() = user_id)`
  - insert: check `is_team() AND auth.uid() = user_id` (plus `OR is_admin()`)
  - update: using the same as select, with a matching WITH CHECK
  - delete: same as select
- No data changes and no app code changes. Grants are unchanged.

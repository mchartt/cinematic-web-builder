# Routing acceptance cases

The 30 phrases of `skills/start/references/routing-table.md` are the acceptance cases for the
router. Run them in a fresh Claude Code session with the plugin installed:

1. Create three scratch folders: `none/` (empty), `phase7/` (with `docs/state.md` saying phase 7),
   `online/` (with `docs/state.md` saying phase 10, online).
2. In the matching folder, send each phrase; record the lane the router announces.
3. Expected lane = the table's "Lane" column. Pass = 30/30, or every miss fixed in the table or
   the skill description.

| Run date | Model | Pass | Misses |
|---|---|---|---|
| pending (Task 9 smoke run) | | | |

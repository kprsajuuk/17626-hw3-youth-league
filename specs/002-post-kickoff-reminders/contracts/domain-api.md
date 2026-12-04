# Contract (delta): Domain API

Base: `specs/001-game-change-notice/contracts/domain-api.md`. Only changes are listed; every other
command, query, rejection and wording rule is unchanged.

## `publishChange(store, actorId, input)` — adds REQ-21

On success, in addition to the base behavior: for every recipient whose role is `parent`,
schedules reminder entries (`kind: 'reminder'`, channel `text`) due at T, T + 15, T + 30 and
T + 45 min, where T = `riskTime(notice)`. Rejections and return value unchanged.

## `processDueEscalations(store)` (clock tick) — adds REQ-21

For each due pending entry, in due-time order:

- cancelled if the notice is no longer current or the person is confirmed (unchanged);
- `kind: 'escalation'`: cancelled if `dueAt` ≥ current kickoff (unchanged);
- `kind: 'reminder'`: cancelled if `dueAt` ≥ T + 60 min; otherwise appends a text delivery with
  trigger `reminder-after-kickoff`, `at = dueAt`, content `"Reminder: " + renderNoticeContent(…)`
  (status `sent`, or `failed` / "No phone on file").

## `confirmReceipt(store, actorId, noticeId)` — unchanged

Already cancels every pending entry (now including reminders) for each recipient who becomes
confirmed. Accepted after kickoff, as in the base.

## `alertsFor(store, personId)` — REQ-21, REQ-12 narrowed

A FINAL alert's `unconfirmed` is `true` when the notice is current, the person is not confirmed,
and either the person is a parent or the game has not started. `started` is still reported.

## New exports (domain/delivery.js)

| Export | Meaning |
|---|---|
| `riskTime(notice)` | `min(old.kickoff, new.kickoff ?? old.kickoff)` |
| `REMINDER_INTERVAL` | 15 min |
| `REMINDER_WINDOW` | 60 min |
| `REMINDER_PREFIX` | `"Reminder:"` |

## Wording (delta)

| Where | Text |
|---|---|
| Delivery log "Why" column | "Reminder after kickoff" |
| Reminder content | starts with "Reminder:" |
| Parent's prominent alert of a started game | adds the "Started" tag; keeps "Confirm receipt" |

# Contract: domain functions and UI touched by A4-CR-2

The prototype has no external API. Its contract is the set of exported domain functions that the views
and the tests call, plus the visible wording. Only changed or new items are listed. Every other export
keeps its signature and behavior.

## `app/src/domain/notices.js`

| Export | Change |
|---|---|
| `riskTime(notice) → number` | **New.** Returns `min(old.kickoff, new.kickoff ?? old.kickoff)` in ms. Pure function. |
| `publishChange(store, actorId, input)` | Same signature, results and errors. `urgent` is computed through `riskTime`, with an identical value. |

## `app/src/domain/delivery.js`

| Export | Change |
|---|---|
| `REMINDER_INTERVAL` | **New** constant: `15 * 60 * 1000`. |
| `REMINDER_WINDOW` | **New** constant: `60 * 60 * 1000`. |
| `REMINDER_TRIGGER` | **New** constant: `'reminder-after-kickoff'`. |
| `dispatchFinalNotice(store, notice)` | Also schedules reminder entries for parent recipients (data-model.md). Return value unchanged. |
| `processDueEscalations(store)` | Sends due reminders as described in data-model.md. The kickoff cut-off is kept for non-reminder entries. Returns the number of records sent, reminders included. |
| `cancelEscalations`, `renderNoticeContent`, `deliver`, `processDeliveryReports`, `dispatchHeadsUp`, `TEXT_DELAY`, `CALL_DELAY`, `REPORT_DELAY` | Unchanged. |

## `app/src/domain/log.js`

`appendDelivery` additionally accepts `trigger: 'reminder-after-kickoff'`. Unknown triggers are still
rejected.

## `app/src/domain/queries.js`

`alertsFor(store, personId)`: for a parent, `unconfirmed` no longer becomes `false` when the game starts
(data-model.md). For a coach it is unchanged. `parentGames(...).unconfirmedAlerts` follows from this.

## UI wording contract

| Where | Text | Rule |
|---|---|---|
| Delivery log, "Why" column | `Reminder after kickoff` | For each reminder record. |
| Delivery log, message | `Reminder: FINAL – …` | The parent's notice text, prefixed. |
| Parent view | `Needs your confirmation (n)` + `Confirm receipt` | Shows the unconfirmed current alert before and after kickoff. |
| Parent view | `Game started – no confirmation needed` | Never shown for a parent's alert. Still shown for a coach's unconfirmed alert of a started game. |
| All views | `Started` | Unchanged (REQ-20). |
| All views | never "read" / "seen" | Unchanged (REQ-14). |

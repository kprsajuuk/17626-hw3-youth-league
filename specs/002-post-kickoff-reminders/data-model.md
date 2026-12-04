# Data Model (delta): Post-kickoff reminders (A4-CR-2)

Base: `specs/001-game-change-notice/data-model.md`. Only changes are listed.

## Escalation (changed)

| Field | Change |
|---|---|
| `kind` | **New.** `'escalation'` (base 5-minute text, 2-minute call) or `'reminder'` (REQ-21). |
| `channel` | Reminders are always `'text'`. |
| `dueAt` | For reminders: T, T + 15, T + 30, T + 45 min. |

State transitions are unchanged (`pending` → `sent` | `cancelled`). A reminder is cancelled when
its notice is superseded, when the parent becomes confirmed, or if its due time falls outside
`[T, T + 60 min)`. Created only for recipients whose role is `parent`.

## DeliveryRecord (changed)

- `trigger` gains `'reminder-after-kickoff'` (shown as "Reminder after kickoff").
- For a reminder, `content` = `"Reminder: "` + the notice text rendered for that recipient;
  `at` = the reminder's due time.

## Derived values (new / changed)

- **riskTime(notice)** *(new)* = `min(old.kickoff, new.kickoff ?? old.kickoff)` (REQ-21).
- **FINAL alert `unconfirmed`** *(changed)* = notice current ∧ not confirmed ∧ (recipient is a
  parent ∨ game not started). Base: notice current ∧ not confirmed ∧ game not started.

## Validation rules (delta)

| Rule | Requirement |
|---|---|
| At most 4 reminders per parent per notice, none at or after T + 60 | REQ-21, NC-2 |
| No reminder after the parent's children are confirmed or after a newer notice | REQ-21, REQ-04, REQ-10 |
| Base 5-minute text / urgent text / 2-minute call still never at or after current kickoff | REQ-20 (unchanged), NC-2 |

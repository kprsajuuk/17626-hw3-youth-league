# Data Model: Post-kickoff reminders (A4-CR-2)

Only the deltas are listed. All other entities are unchanged: Person, Family, Child, Team, Game,
Restriction, HeadsUp, Confirmation, Activity entry.

## FINAL notice (existing, unchanged fields)

Fields: `id, gameId, kind: 'final', changeType, old {kickoff, field}, new {kickoff?, field?},
instruction, verification, authorId, publishedAt, urgent, state, supersededBy, recipients`.

**Derived (new)**: `riskTime(notice) = min(old.kickoff, new.kickoff ?? old.kickoff)` (spec: risk time T).

- Cancellation: `new` is `{}`, so T is `old.kickoff`.
- Invariant: `T > publishedAt`. Publishing is refused once the current kickoff has passed, and a new
  kickoff must be in the future.
- `urgent` is now computed as `riskTime(notice) − publishedAt ≤ 2 h`. This is the same value as before.

## Scheduled escalation (existing entity, one new optional field)

`{ id, noticeId, personId, channel: 'text' | 'call', dueAt, state: 'pending' | 'sent' | 'cancelled', trigger? }`

- **New** `trigger`: absent on the existing 5-minute text and 2-minute call entries (their trigger is
  still derived from `channel`). It is `'reminder-after-kickoff'` on reminder entries.
- **Reminder entries**: created at publish for every recipient with `familyId !== null` (parents only),
  with `channel 'text'` and `dueAt ∈ {T, T+15, T+30, T+45}` (minutes), so 4 per parent per notice.

State transitions:

```text
pending ──(due, notice current, person unconfirmed[, before kickoff if not a reminder])──▶ sent
pending ──(due, but notice superseded / person confirmed / non-reminder at or after kickoff)──▶ cancelled
pending ──(confirmReceipt makes the person confirmed)──▶ cancelled
pending ──(newer FINAL notice for the game)──▶ cancelled
```

Validation rules:

- No reminder entry has `dueAt < T` or `dueAt ≥ T + 60 min` (FR-002).
- Coaches have no reminder entries (FR-004). Heads-ups never create entries (FR-005).
- Reminder entries are text only (FR-006).

## Delivery record (existing, frozen, append-only)

`{ id, messageId, personId, channel, status: 'sent' | 'delivered' | 'failed', reason, trigger, content, at, reportFor }`

- **New trigger value** `'reminder-after-kickoff'`, added to the allowed list in `log.js`. It is shown
  in the delivery log's "Why" column as **"Reminder after kickoff"**.
- Reminder record values:
  - `channel 'text'`
  - `at` = the entry's `dueAt`
  - `content` = `'Reminder: ' + renderNoticeContent(notice, recipient)`
  - `status` = `'sent'`, or `'failed'` with reason `'No phone on file'`
- A `'sent'` reminder gets the usual `'delivered'` report 1 minute later (`trigger: 'delivery-report'`).
  Reports are not reminders.

## Parent alert (derived view model, `alertsFor` → `finalAlertsFor`)

Fields are unchanged. Only the rule for `unconfirmed` changes:

| Recipient | Before (V2, CR-6) | After (A4-CR-2) |
|---|---|---|
| Parent | `current && !confirmed && !started` | `current && !confirmed` |
| Coach | `current && !confirmed && !started` | unchanged |

`started` stays on the alert. It is still used by the coach's "Game started – no confirmation needed"
badge and by the game's "Started" tag.

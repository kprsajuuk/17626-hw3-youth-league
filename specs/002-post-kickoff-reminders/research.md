# Research: Post-kickoff reminders (A4-CR-2)

Continues the base research numbering (`specs/001-game-change-notice/research.md`, R-1…R-16).

## R-17 Where reminders are scheduled

- **Decision**: at publish time, add up to four entries per parent recipient to the existing
  escalation queue, due at T, T + 15, T + 30, T + 45, each marked `kind: 'reminder'` (existing
  entries get `kind: 'escalation'`).
- **Rationale**: the queue already gives exact due-time stamps across clock jumps (base R-3),
  cancellation on confirmation (base R-15) and on a newer notice (REQ-04). All four AC rules then
  come for free: stop on confirmation, cancel when superseded, due-time stamps after a large jump.
- **Alternatives**: computing reminders on each tick from the notice and confirmations (no queue
  entries) — rejected: duplicates the cancel/supersede logic and makes "which reminders are
  pending" invisible; scheduling the next reminder only after sending one — rejected: a single
  large jump would then stamp later reminders with the jump time, failing SC-102.

## R-18 Risk time and the window

- **Decision**: `T = min(old.kickoff, new.kickoff ?? old.kickoff)`, the same value the base code
  uses for urgency. A reminder is sent only if its due time is in `[T, T + 60 min)`; this is
  re-checked when processing, so the window holds even if the schedule were changed.
- **Rationale**: matches the spec definition exactly; for S3 (later kickoff), T is 10:00 even
  though the game has not started then.
- **Alternatives**: the current kickoff (would miss S3's 10:00 risk) — rejected by the spec.

## R-19 Interaction with the base "nothing at or after kickoff" rule

- **Decision**: the base check `dueAt >= current kickoff → cancel` stays for `kind: 'escalation'`
  only; reminders use the window check instead.
- **Rationale**: keeps NC-2 — before T each parent still gets at most one text and one call per
  notice; the 5-minute text, urgent text and 2-minute call never follow kickoff.

## R-20 Alert stays actionable; reminder content

- **Decision**: in `alertsFor`, a FINAL alert is `unconfirmed` when the notice is current and the
  person is not confirmed, and, for a coach only, the game has not started. Reminder content is
  `"Reminder: " + renderNoticeContent(notice, recipient)`, with a new delivery trigger
  `reminder-after-kickoff` labelled "Reminder after kickoff" in the delivery log.
- **Rationale**: `renderNoticeContent` already names only the recipient's eligible children by
  first name + initial (REQ-08, REQ-18), and is rendered from the current notice (only current
  notices are processed), so SC-105 holds without new privacy code. Coaches are out of REQ-21's
  scope, so their alert keeps the base "Game started – no confirmation needed" behavior.
- **Alternatives**: reuse trigger `no-confirmation-5min` — rejected: the log must show why the text
  was sent (AC-1 counts reminder records separately).

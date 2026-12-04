# Feature Specification: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Feature Branch**: `a4-accumulated-lynn-chien`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "A4-CR-2 (accumulated change on top of specs/001-game-change-notice, which must stay byte-identical): post-kickoff reminders for unconfirmed parents. The new spec states only what changes and what must not change; it does not restate existing behavior."

**Base specification**: `specs/001-game-change-notice/spec.md` (V2). This document is a **delta**:
it adds REQ-21 and narrows REQ-20, REQ-12 and REQ-10 for parents. Every requirement, scenario,
definition and assumption of the base specification that this document does not name stays in
force unchanged. The base files are not edited; where the two disagree, this document wins.

## Change request

**A4-CR-2**, from **Mike, parent who works shifts with two children in the league**:

> "When I'm stuck at work and miss a cancellation, the app stops reminding me as soon as game time
> passes and quietly drops the alert. By then the sitter may already have taken my kids to an empty
> field, so that is exactly when I need the reminder most."

- **Stated reason**: a child left at a cancelled or moved field with no adult present is in real
  danger, and the family that never confirmed is the family most likely to make that mistake.
- **Quality**: safety. **Classification**: change of intent. The base rule (REQ-20) deliberately
  stops every text and call once kickoff has passed and moves an unconfirmed alert out of "Needs
  your confirmation" ("Game started – no confirmation needed"). For parents, that rule changes.
- **Refinement**: "the app stops reminding me as soon as game time passes" → "a parent who has not
  confirmed a cancellation or move keeps being reminded around game time, when the children may
  already be at the wrong field" → REQ-21 below.

## What changes and what does not

| Base text | Change |
|---|---|
| REQ-20: "Unconfirmed FINAL alerts for a started game MUST move out of 'Needs your confirmation' and MUST NOT trigger further texts or calls." | **Narrowed.** For **parents**, replaced by REQ-21: the alert stays under "Needs your confirmation" and post-kickoff reminder texts are sent. For coaches it still applies unchanged. |
| REQ-12: "… stay prominently visible … unless the game has started (REQ-20)." | **Narrowed.** The "unless the game has started" exception no longer applies to parents. |
| REQ-10 / REQ-11: "No text or call is sent once the game has started (REQ-20)." | **Narrowed.** Still true for the 5-minute text, the urgent text and the 2-minute call. The only exception is the REQ-21 reminder text. |
| US1 #13, US5 #4 (base acceptance scenarios) | US5 #4 is **replaced** for its alert part by US3 below; its "still listed, tagged Started" part stays. US1 #13 is unchanged. |
| Everything else (REQ-01…REQ-09, REQ-13…REQ-19, the rest of REQ-10, REQ-11, REQ-12, REQ-20) | **Unchanged.** In particular: per-child confirmation, restricted-parent rule, first-name-plus-initial names, "receipt confirmed" wording, "Started" tag, publish and heads-up refused after kickoff, heads-ups never escalate, a newer notice replaces the earlier one, one notice per change per channel per parent outside the reminder window. |

## Definitions

- **Risk time (T)**: the sooner of the game's kickoff before this notice and its kickoff after this
  notice. For a cancellation, the kickoff before the notice. (This is the same "sooner kickoff"
  that the base spec uses to decide whether a change is urgent.)
- **Reminder window**: from T up to, but not including, T + 60 minutes. Reminders fall due at T,
  T + 15, T + 30 and T + 45, so at most **4** reminders per parent per notice.
- **Unconfirmed / confirmed**: as in the base spec (REQ-10, per child).
- **Post-kickoff reminder**: a simulated text delivery record with its own reason, shown as
  "Reminder after kickoff", stamped with its due time, whose content is the current notice for that
  parent prefixed with "Reminder:".

## User Scenarios & Testing *(mandatory)*

All scenarios use the base seed data and demo clock (Saturday 08:30 at start; "Reset demo"
restores it). Each starts from a reset. Every publish is by Brenda at Sat 08:30, verified with
"Parks Department" at 08:20, unless stated.

| Scenario | Change | Risk time T |
|---|---|---|
| **S1** urgent cancellation | Cancel U10 Blue vs U10 Red (Sat 10:00, Field 3); instruction "No game today; do not travel." Nobody confirms. 15 parents notified. | Sat 10:00 |
| **S2** non-urgent move | Move U12 Red vs U12 Gold (Sun 10:00, Field 5) to Field 7. Nobody confirms. 8 parents notified. | Sun 10:00 |
| **S3** time move to later | Move U10 Blue vs U10 Red kickoff from Sat 10:00 to Sat 13:00 (field unchanged). Nobody confirms. | Sat 10:00 (sooner kickoff) |
| **S4** confirmations | As S1, then Erin Evans confirms at 09:00 (before T) and Dana Diaz confirms at 10:20 (inside the window). | Sat 10:00 |
| **S5** changed twice | Move U10 Blue vs U10 Red to Field 7 at 08:30, then to Field 9 at 09:40. Nobody confirms. | Sat 10:00 (both notices) |

### User Story 1 - An unconfirmed parent is reminded from the risk time (Priority: P1)

Mike missed a FINAL cancellation or move. At the risk time, and every 15 minutes after it for an
hour, he gets a text reminder with the current notice, so whoever has the children can still be
stopped from going to the wrong field.

**Why this priority**: this is the safety gap the change request names.

**Independent Test**: run S1, S2 or S3, advance the demo clock past T, read the delivery log.

**Acceptance Scenarios**:

1. **[REQ-21]** **Given** S1 and nobody has confirmed, **When** the demo clock reaches Sat 10:05,
   **Then** each of the 15 notified parents has one "Reminder after kickoff" text stamped Sat 10:00
   (Gus Gray, with no phone on file, has a "failed" record instead of "sent").
2. **[REQ-21]** **Given** S2, **When** the clock reaches Sun 10:05, **Then** each of the 8 notified
   parents has one reminder stamped Sun 10:00.
3. **[REQ-21]** **Given** S3 (the game now kicks off at 13:00), **When** the clock reaches Sat
   10:05, **Then** each of the 15 notified parents has one reminder stamped Sat 10:00.
4. **[REQ-21]** **Given** S1 or S2 and nobody ever confirms, **When** the clock reaches T + 90 min,
   by "+5 min" steps or by one jump from T − 1 min, **Then** each parent has exactly 4 reminders,
   stamped T, T + 15, T + 30 and T + 45, and none at or after T + 60.
5. **[REQ-21, REQ-10, REQ-11]** **Given** S1, **When** the delivery log is read for the time before
   T, **Then** each parent has exactly the urgent text at 08:30 and the call at 08:32 that the base
   spec requires, and nothing else; no coach has any reminder.

---

### User Story 2 - Reminders stop as soon as the children are confirmed (Priority: P1)

A parent who confirms, before or after kickoff, gets no further reminders, and the per-child rule
decides who counts as confirmed.

**Why this priority**: without it the reminders become noise for families who already acted.

**Independent Test**: run S4 to T + 90 min and count reminders for Erin, Wes and Dana.

**Acceptance Scenarios**:

1. **[REQ-21, REQ-10]** **Given** S4, **When** the clock reaches 11:30, **Then** Erin and Wes have 0
   reminders (Erin's confirmation at 09:00 covers Eli and Emma, so Wes is confirmed too).
2. **[REQ-21, REQ-12]** **Given** S4, **When** Dana taps "Confirm receipt" at 10:20 (after kickoff)
   and the clock reaches 11:30, **Then** her confirmation is accepted, she has exactly 2 reminders
   (10:00, 10:15) and none after 10:20, and the coach's and the administrator's "Not yet confirmed"
   list no longer shows Family D.

---

### User Story 3 - The alert stays actionable after kickoff (Priority: P1)

Mike opens the app after kickoff and still sees the unconfirmed alert under "Needs your
confirmation", with its "Confirm receipt" button.

**Why this priority**: a reminder is useless if the alert it points to has been quietly dropped.

**Independent Test**: run S1 or S2, advance to T + 20 min and T + 70 min, switch to Mike.

**Acceptance Scenarios**:

1. **[REQ-21, REQ-12]** **Given** S1 (or S2), **When** the clock is at T + 20 min or T + 70 min and
   Mike opens his view, **Then** the alert for Max (S2: Mia) is under "Needs your confirmation" with
   a "Confirm receipt" button, and "no confirmation needed" does not appear for it.
2. **[REQ-21, REQ-12]** **Given** the same view, **When** Mike taps "Confirm receipt" once, **Then**
   the alert shows "Receipt confirmed" and leaves "Needs your confirmation".
3. **[REQ-20]** **Given** the same view, **Then** the game is still listed and tagged "Started"
   (unchanged).

---

### User Story 4 - Reminders carry only the current notice, and only what the parent may see (Priority: P1)

**Why this priority**: an outdated or over-sharing reminder could send a child to the wrong field
or break a court order.

**Independent Test**: run S5 and S1 to T + 90 min and read the reminders.

**Acceptance Scenarios**:

1. **[REQ-21, REQ-04]** **Given** S5, **When** the clock reaches 11:30, **Then** every reminder
   belongs to the second notice and names Field 9; the first (superseded) notice has 0 reminders.
2. **[REQ-21, REQ-08, REQ-18]** **Given** S1, **When** the clock reaches 11:30, **Then** every
   reminder to Wes Evans names only "Emma E."; Xavier Bell receives none; Yolanda Bell's names
   "Bea B."; each reminder starts with "Reminder:" and contains "The game will not take place."

### Edge Cases

- **Notice published after its risk time**: cannot happen; publishing after kickoff is refused and
  a new kickoff must be in the future, so T is always after publishing.
- **Pre-T text due at or after T**: still never sent (base REQ-20); only reminders are due from T.
- **A newer notice inside the window**: every pending reminder of the earlier notice is cancelled;
  the newer notice gets its own reminders from its own T.
- **Coach unconfirmed at T**: no reminder, and the coach's alert behaves as in the base spec.
- **Heads-up**: never reminded (heads-ups never escalate).
- **Parent with no phone on file**: each reminder is a "failed" text record with "No phone on
  file", as for every other text.
- **Confirmation inside the window**: reminders not yet due are cancelled at once.

## Requirements *(mandatory)*

### Functional Requirements

- **REQ-21** *(new, A4-CR-2)*: **WHEN** a FINAL notice cancels or moves a game, **AND** a parent
  named in that notice still has an unconfirmed child when the game's risk time is reached,
  **THE SYSTEM SHALL** send that parent a simulated text reminder at the risk time and every 15
  minutes after it, until the parent's children in that notice are confirmed or 60 minutes have
  passed since the risk time, whichever comes first, **AND SHALL** keep that parent's alert under
  "Needs your confirmation", with its "Confirm receipt" button, until the children are confirmed.
  Scope: parents only, FINAL notices only, texts only (no extra calls). A restricted parent is
  never reminded about the restricted child. *Goals*: G-30, G-33, G-35, D-4 (supports G-02).
  *Evidence*: A4-CR-2 (Mike, see Change request above); consistent with YG:M73 (text fallback when
  there is no confirmation) and YH:M23. *Assumption*: the 15-minute interval, the 60-minute window
  and the risk-time definition are team decisions, not stakeholder-stated.
- **REQ-20** *(narrowed by A4-CR-2)*: its last sentence applies to coaches only; for parents,
  REQ-21 applies instead.
- **REQ-12** *(narrowed by A4-CR-2)*: the exception "unless the game has started (REQ-20)" applies
  to coaches only.
- **REQ-10, REQ-11** *(narrowed by A4-CR-2)*: "no text or call is sent once the game has started"
  does not cover REQ-21 reminders.

### Must not change (regression boundary)

- **NC-1**: Every requirement the base V2 prototype fully satisfies stays satisfied.
- **NC-2**: Before T, each parent still gets at most one text (and, when urgent, one call) per
  notice; after T + 60 minutes, nothing; outside the window, "one notice per change per channel
  per parent" (REQ-17) still holds.
- **NC-3**: Publishing and heads-ups for a game past its kickoff stay refused; the "Started" tag
  still appears in every view, and a started game stays listed for parents until the end of that
  day.
- **NC-4**: A confirmed alert, or an alert for a superseded notice, never shows "Confirm receipt".
  Wording only claims "receipt confirmed", never "read" or "seen".
- **NC-5**: The restricted-parent rule, first-name-plus-initial names, and per-child confirmation
  are unchanged; a restricted parent's confirmation never counts for the restricted child.
- **NC-6**: All 95 existing unit tests still pass, except the three that assert the rule this
  change replaces, which are rewritten to the new rule (not deleted):
  "REQ-20 / REQ-15 (CR-6, US5 #4) after kickoff Mike still sees the game, tagged started; its alert
  no longer needs confirmation", "REQ-10 / REQ-11 / REQ-20 (CR-6) calls due before kickoff are
  sent; nothing is sent at or after kickoff", and "REQ-20 (CR-6, US1 #13, US5 #4) admin, coach and
  parent views show "Started"; Mike's alert needs no confirmation".

### Key Entities

- **Post-kickoff reminder** (new kind of simulated delivery record): parent, notice, channel
  text, reason "Reminder after kickoff", due time, status (sent / delivered / failed), content
  "Reminder: " + that parent's current notice text.

## Success Criteria *(mandatory)*

Each criterion is checked twice: automated (unit tests on the tests page driving the domain and
the demo clock) and manually in the app ("+5 min", the administrator's delivery log, the parent
view).

### Measurable Outcomes

- **SC-101 (AC-1) First reminder at the risk time**: in S1, S2 and S3, at T + 5 min, 100% of the
  parents unconfirmed at T have a reminder stamped exactly T (S1: 15 of 15, S2: 8 of 8, S3: 15 of
  15). *Minimum*: 100% stamped no later than T + 5 min. No reminder to a parent confirmed before T,
  a coach, an unaffected team, or a restricted parent about the restricted child.
- **SC-102 (AC-2) Repeat, then stop**: in S1 and S2, at T + 90 min (stepwise and with one jump
  from T − 1 min), every unconfirmed parent has exactly 4 reminders at T, T + 15, T + 30, T + 45
  and none at or after T + 60. *Minimum*: 2 to 4 reminders inside the window, the first by T + 5,
  gaps of at least 10 minutes, none at or after T + 60.
- **SC-103 (AC-3) Stop on confirmation**: in S4, Erin and Wes have 0 reminders; Dana has exactly 2
  (T, T + 15) and 0 after 10:20; her post-kickoff confirmation is counted. No reminder ever follows
  a confirmation.
- **SC-104 (AC-4) Alert stays actionable**: in S1 (Mike, Max) and S2 (Mike, Mia), at T + 20 min and
  T + 70 min, the alert is under "Needs your confirmation" with "Confirm receipt", "no confirmation
  needed" does not appear for it, and one tap confirms it and moves it out. *Minimum*: the same at
  T + 20; at T + 70 the alert may leave the prominent area only if "Confirm receipt" is still
  reachable.
- **SC-105 (AC-5) Current and private**: in S5, 100% of reminders belong to the second notice and
  name Field 9 (0 for the superseded notice); in S1, 100% of Wes's reminders name only Emma E.,
  Xavier has 0, every reminder starts with "Reminder:" and contains "The game will not take
  place." No tolerance.

## Assumptions

- Base spec, seed data, demo clock and simulated delivery (base Constitution VI) are reused as is;
  no new data, persona or control is needed. Scenario S2 needs the clock advanced to Sunday, which
  "+5 min" can do (or one larger jump in the automated test).
- The 15-minute interval, the 60-minute window and T are team decisions (labelled Assumption in
  REQ-21); the reminder count per parent is therefore at most 4 per notice.
- Coaches keep the base REQ-20 behavior because the change request and REQ-21 scope it to parents;
  extending it to coaches would need its own change request.
- Delivery reports (base REQ-13, "sent" → "delivered" after one simulated minute) apply to
  reminders like any other text and are status updates, not extra messages.

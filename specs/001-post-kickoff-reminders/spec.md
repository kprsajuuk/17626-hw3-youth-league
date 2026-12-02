# Feature Specification: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Feature Branch**: `a4-discarded-ying` (spec directory `specs/001-post-kickoff-reminders`)

**Created**: 2026-12-01

**Status**: Draft

**Input**: Change request A4-CR-2 from Mike, a parent who works shifts and has two children in the league:
"When I'm stuck at work and miss a cancellation, the app stops reminding me as soon as game time passes
and quietly drops the alert. By then the sitter may already have taken my kids to an empty field, so that
is exactly when I need the reminder most."
Stated reason: a child left at a cancelled or moved field with no adult present is in real danger, and
the family that never confirmed is the family most likely to make that mistake.
Quality: safety. Classification: change of intent (it replaces the V2 rule that everything stops at kickoff).

## Scope of this change

This spec covers **only** change A4-CR-2. It states the behavior the prototype has today (recovered from
the code and the unit tests, because the earlier project documents were removed), what changes, and what
must not change. Requirement IDs REQ-01 … REQ-20 and change IDs CR-x are the ones the code and tests
already cite; this change adds **REQ-21**.

### Current behavior that this change replaces (V2, CR-6 / REQ-20)

Recovered from `app/src/domain/delivery.js`, `app/src/domain/queries.js`, `app/src/ui/components.js`,
`app/src/ui/parentView.js` and the tests named in the regression boundary:

- **B-1. No message at or after kickoff.** A scheduled text or call whose due time is at or after the
  game's current kickoff is cancelled and never sent ("nothing is due at or after kickoff").
- **B-2. The alert stops asking for confirmation.** Once a game has started, an unconfirmed FINAL alert
  leaves "Needs your confirmation", loses its "Confirm receipt" button, moves to "Earlier messages", and
  shows the tag "Game started – no confirmation needed".

### Current behavior that stays (recovered, relied on by this change)

- **K-1. Publishing a FINAL notice** (administrator only, with a verification source and time) sends
  in-app and email to every recipient at once. Recipients are every parent of the affected teams who has
  at least one non-restricted child on them, plus each affected team's coach. One entry per parent names
  all of that parent's eligible children (REQ-07, REQ-08, REQ-09, REQ-17).
- **K-2. Urgency.** A notice is urgent when the sooner of the kickoff before and after the notice is within
  2 hours of publication (REQ-10, OQ-1).
- **K-3. Escalation before kickoff.** Urgent: a text to every recipient at once, and a call 2 minutes later
  to each parent still unconfirmed. Not urgent: a text 5 minutes later to each recipient (parents and
  coaches) still unconfirmed, never a call. Every scheduled message is stamped with its own due time, so a
  large clock jump still sends it at the right time (REQ-10, REQ-11, CR-9).
- **K-4. Confirmation is per child.** A child is confirmed once any parent notified about that child
  confirms. A parent is confirmed once every child named in that parent's notice is confirmed. A coach is
  confirmed by their own action. Confirming stops pending texts and calls for every recipient who is now
  confirmed. A confirmation of a superseded notice is refused. A confirmation after kickoff is accepted
  (REQ-10, REQ-12, CR-8).
- **K-5. Restrictions.** A parent restricted for a child is never notified about that child and never
  counts for that child. In the seed data, Xavier Bell is restricted for his only child, Bea, so he receives
  nothing about U10 Blue. Wes Evans is restricted for Eli, so his notice names only Emma (REQ-08).
- **K-6. Supersession.** A newer FINAL notice for the same game supersedes the earlier one and cancels
  all of the earlier notice's pending texts and calls (REQ-04).
- **K-7. Started games.** A game counts as started once its current kickoff has passed. After that,
  publishing and heads-ups are refused, every view shows a "Started" tag, and the parent's game list keeps
  the game until the end of that day (REQ-20, REQ-15).
- **K-8. Delivery records.** Delivery is simulated. Each text record is "sent", or "failed" with reason
  "No phone on file" when the person has no phone (Gus Gray in the seed data). Each "sent" record gets a
  "delivered" report one simulated minute later. The administrator sees every record in the delivery log;
  a coach sees only the records for their own team (REQ-13, CR-7).
- **K-9. Wording.** Children are named by first name and last initial. Status wording only ever claims
  "receipt confirmed", never "read" or "seen" (REQ-14, REQ-18).
- **K-10. Heads-ups** from coaches are in-app and email only, labelled UNCONFIRMED, and never escalate
  (REQ-05).

## User Scenarios & Testing *(mandatory)*

All scenarios use the seed data and the demo clock (Saturday 2026-11-21 08:30 at start; "Reset demo"
restores it). Each starts from a reset. Each change is published by Brenda at Sat 08:30, verified with
"Parks Department" at 08:20.

| Scenario | Change | Risk time T |
|---|---|---|
| **S1** urgent cancellation | Cancel U10 Blue vs U10 Red (Sat 10:00, Field 3); instruction "No game today; do not travel." Nobody confirms. 15 parents notified. | Sat 10:00 |
| **S2** non-urgent move | Move U12 Red vs U12 Gold (Sun 10:00, Field 5) to Field 7. Nobody confirms. 8 parents notified. | Sun 10:00 |
| **S3** time move to later | Move U10 Blue vs U10 Red kickoff from Sat 10:00 to Sat 13:00 (field unchanged). Nobody confirms. | Sat 10:00 (sooner kickoff) |
| **S4** confirmations | As S1, then Erin Evans confirms at 09:00 (before T) and Dana Diaz confirms at 10:20 (inside the window). | Sat 10:00 |
| **S5** changed twice | Move U10 Blue vs U10 Red to Field 7 at 08:30, then to Field 9 at 09:40. Nobody confirms. | Sat 10:00 (both notices) |

Each scenario is checked twice: automated, as unit tests on the tests page that drive the domain
functions and the demo clock; and manually in the app, by advancing the demo clock with "+5 min" and
reading the administrator's delivery log and the parent view.

### User Story 1 - An unconfirmed parent keeps being reminded around game time (Priority: P1)

Mike has not confirmed a cancellation or move. When the game's risk time arrives, he gets a text
reminder. He gets another every 15 minutes until his children are confirmed or an hour has passed.

**Why this priority**: This is the core of the change request. It covers the moment when a child may
already be on the way to the wrong field.

**Independent Test**: Run S1, S2 or S3 with nobody confirming. Advance the clock and read the
post-kickoff reminders per parent in the delivery log.

**Acceptance Scenarios** (AC-1, AC-2):

1. **Given** S1 with nobody confirmed, **When** the clock reaches T + 5 min, **Then** each of the 15
   notified parents has a post-kickoff reminder stamped exactly Sat 10:00. Gus Gray, who has no phone,
   has a "failed" record instead of "sent".
2. **Given** S2, **When** the clock reaches T + 5 min, **Then** each of the 8 notified parents has a
   reminder stamped Sun 10:00.
3. **Given** S3, **When** the clock reaches T + 5 min (Sat 10:05, while the game is not yet started
   because its current kickoff is 13:00), **Then** each of the 15 notified parents has a reminder stamped
   Sat 10:00.
4. **Given** S1 or S2 with nobody confirming, **When** the clock reaches T + 90 min, **Then** every parent
   has exactly 4 reminders, at T, T + 15, T + 30 and T + 45, and none at or after T + 60.
5. **Given** S1 or S2 at T − 1 min, **When** the clock jumps once to T + 90 min, **Then** the reminders
   are still stamped T, T + 15, T + 30 and T + 45.
6. **Given** any of S1–S3, **Then** no coach, no parent of an unaffected team, and no parent confirmed
   before T receives a post-kickoff reminder. The texts and calls sent before T are the same as today
   (K-3).

---

### User Story 2 - Reminders carry only the current notice and only what the parent may see (Priority: P1)

A reminder repeats the current official notice for that parent, prefixed "Reminder:". It never repeats a
superseded notice and never names a child the parent is restricted for.

**Why this priority**: A reminder that sends a family to an outdated field, or that names a child under a
court-order restriction, does more harm than no reminder at all. Privacy and currency allow no tolerance.

**Independent Test**: Run S5 to T + 90 min and group the reminders by notice. Run S1 to T + 90 min and
read the reminders sent to Wes Evans, Yolanda Bell and Xavier Bell.

**Acceptance Scenarios** (AC-5):

1. **Given** S5, **When** the clock reaches T + 90 min, **Then** every post-kickoff reminder belongs to
   the second notice and names Field 9. The first (superseded) notice has 0 reminders.
2. **Given** S1, **When** the clock reaches T + 90 min, **Then** every reminder to Wes Evans names only
   "Emma E.", Yolanda Bell receives reminders naming "Bea B.", and Xavier Bell receives none.
3. **Given** S1, **Then** every reminder starts with "Reminder:" and contains "The game will not take
   place."

---

### User Story 3 - Reminders stop as soon as the children are confirmed (Priority: P2)

A parent who confirms, or whose children are confirmed by the other parent, gets no further reminders.
This holds whether the confirmation comes before kickoff or during the reminder window.

**Why this priority**: It keeps the noise bounded and makes confirming worthwhile. The safety value
itself comes from User Story 1.

**Independent Test**: Run S4 to T + 90 min. Count the reminders for Erin Evans, Wes Evans and Dana Diaz.

**Acceptance Scenarios** (AC-3):

1. **Given** S4, **When** Erin Evans confirms at 09:00, **Then** Eli and Emma are confirmed, so Erin and
   Wes are both confirmed and receive 0 post-kickoff reminders.
2. **Given** S4, **When** Dana Diaz confirms at 10:20 in the parent view, **Then** her confirmation is
   accepted and counted. She has exactly 2 reminders (10:00 and 10:15) and none after 10:20.
3. **Given** S4 after Dana's confirmation, **Then** Family D leaves the "Not yet confirmed" list in the
   administrator's and coach's notice status, just as it would before kickoff.

---

### User Story 4 - The alert stays actionable after kickoff (Priority: P2)

After kickoff, Mike's unconfirmed alert stays under "Needs your confirmation" with its "Confirm receipt"
button. One tap confirms it.

**Why this priority**: Reminders are only useful if the parent can still confirm. It also removes the
misleading "no confirmation needed" message.

**Independent Test**: Run S1 or S2. Advance to T + 20 min and to T + 70 min, then switch to Mike and read
the parent view.

**Acceptance Scenarios** (AC-4):

1. **Given** S1 (Mike, child Max), **When** the clock is at T + 20 min and again at T + 70 min, **Then**
   Mike's alert is under "Needs your confirmation" with a "Confirm receipt" button. The text "no
   confirmation needed" does not appear for it.
2. **Given** S2 (Mike, child Mia), **When** the clock is at T + 20 min and at T + 70 min, **Then** the
   same holds.
3. **Given** either case, **When** Mike taps "Confirm receipt" once, **Then** the alert is confirmed and
   leaves "Needs your confirmation".
4. **Given** either case, **Then** the game is still listed and tagged "Started" until the end of that day
   (S1: the game has started; S2 at T + 20 min: the game has started).

---

### Edge Cases

- **Confirmation by the other parent during the window**: per-child rule (K-4). Reminders stop for every
  parent whose named children are now all confirmed. A parent with an unconfirmed child left keeps
  getting them.
- **Restricted parent**: never reminded about the restricted child (Wes is reminded only about Emma, and
  Xavier not at all). A restricted parent's confirmation never counts for the restricted child.
- **No phone on file**: every due reminder is recorded as "failed" with reason "No phone on file", like
  any other text. Failed reminders count toward the 4 and stop on the same rules.
- **Notice superseded during the window or before T**: all pending reminders of the earlier notice are
  cancelled. The newer notice has its own risk time, taken from its own kickoffs before and after.
- **Time moved to later (S3)**: T is the earlier, original kickoff, even though the game is not "started"
  until the new kickoff. Reminders run from T while the game is still open for changes.
- **Time moved to earlier**: T is the new, earlier kickoff.
- **Risk time minutes after publication** (for example, a kickoff moved to one minute after publishing):
  the call or text that would fall due at or after the current kickoff is still not sent (B-1 stays for
  those messages). Reminders start at T.
- **Large clock jump**: reminders are stamped with their due times, never with the time the clock landed
  on. Due times at or after T + 60 are never sent.
- **Coach alerts**: unchanged. Coaches get no post-kickoff reminders, and a coach's unconfirmed alert of a
  started game still behaves as today (B-2 still applies to coaches).
- **Heads-ups**: never escalate and never produce reminders.
- **Confirmed or superseded alerts** never show a "Confirm receipt" button.

## Requirements *(mandatory)*

### Definitions

- **Risk time (T)** of a FINAL notice: the sooner of the game's kickoff before the notice and its kickoff
  after the notice. For a cancellation, this is the kickoff before the notice. It is the same "sooner
  kickoff" the prototype already uses for urgency (K-2). Because publishing is refused for a started game
  and a new kickoff must be in the future, T is always later than the notice's publication time.
- **Reminder window**: from T up to, but not including, T + 60 minutes. Reminders fall due at T, T + 15,
  T + 30 and T + 45, so a parent gets at most **4** per notice.
- **Unconfirmed / confirmed**: as in K-4, per child.
- **Post-kickoff reminder**: a text delivery record with its own trigger, shown in the delivery log as
  "Reminder after kickoff". It is stamped with its due time. Its content is the current notice's text for
  that parent (the same content the parent was sent for that notice), prefixed with "Reminder: ".

### Functional Requirements

**REQ-21 (new)**: WHEN a FINAL notice cancels or moves a game, AND a parent named in that notice still
has an unconfirmed child when the game's risk time is reached, THE SYSTEM SHALL send that parent a
simulated text reminder at the risk time and every 15 minutes after it, until the parent's children in
that notice are confirmed or 60 minutes have passed since the risk time, whichever comes first, AND SHALL
keep that parent's alert under "Needs your confirmation", with its "Confirm receipt" button, until the
children are confirmed.

Detailed, testable requirements:

- **FR-001**: For each current FINAL notice and each parent recipient, the system MUST send a post-kickoff
  reminder at each due time T, T + 15, T + 30 and T + 45 at which that parent is still unconfirmed for
  that notice.
- **FR-002**: The system MUST NOT send any post-kickoff reminder at or after T + 60, or before T.
- **FR-003**: Each reminder MUST be stamped with its due time, including when the demo clock jumps past
  one or more due times in a single step.
- **FR-004**: Reminders MUST go to parents only. Coaches MUST NOT receive them.
- **FR-005**: Reminders MUST be sent for FINAL notices only. Heads-ups MUST NOT produce reminders.
- **FR-006**: Reminders MUST be texts only. The change MUST NOT add any call.
- **FR-007**: A reminder MUST NOT be sent for a notice that has been superseded. Publishing a newer notice
  MUST cancel every pending reminder of the earlier one.
- **FR-008**: A reminder MUST NOT be sent to a parent who is confirmed for that notice (K-4) at its due
  time. Confirmation before T means no reminders at all.
- **FR-009**: Reminder content MUST be the parent's own text of the current notice, prefixed with
  "Reminder: ". It therefore names only that parent's non-restricted children, by first name and last
  initial, and contains the notice's current status (for example "The game will not take place.").
- **FR-010**: A reminder MUST be recorded like every other text: "sent" when a phone is on file,
  otherwise "failed" with reason "No phone on file". A "sent" reminder gets the usual "delivered" report
  one minute later. Delivery reports MUST NOT count as reminders.
- **FR-011**: The delivery log MUST show reminders with the reason "Reminder after kickoff", visible to
  the administrator, and to a coach for their own team's families under the existing scoping (K-8).
- **FR-012**: A parent's unconfirmed alert for the current notice MUST stay under "Needs your
  confirmation" with a "Confirm receipt" button after the game has started, until the parent is
  confirmed. It MUST NOT show "Game started – no confirmation needed".
- **FR-013**: A parent MUST be able to confirm receipt after kickoff (already true, K-4). The confirmation
  MUST stop that parent's remaining reminders, and those of any other parent who is now confirmed, and
  update the "Not yet confirmed" lists.

### Requirements that must not change (regression boundary)

- **FR-014**: The texts and calls sent before T MUST stay exactly as today (K-3). Before T, each parent
  gets at most one text, and, when urgent, one call, per notice.
- **FR-015**: Texts and calls other than post-kickoff reminders that fall due at or after the game's
  current kickoff MUST still not be sent (B-1 stays for them).
- **FR-016**: Publishing a FINAL notice and sending a heads-up for a started game MUST stay refused. The
  "Started" tag MUST still appear in the administrator, coach and parent views. A started game MUST stay
  in the parent's game list until the end of that day (K-7).
- **FR-017**: Confirmation MUST stay per child (K-4), and the restriction rules MUST stay unchanged (K-5).
- **FR-018**: A confirmed alert, or an alert for a superseded notice, MUST NOT show a "Confirm receipt"
  button. Wording MUST still claim only "receipt confirmed", never "read" or "seen" (K-9).
- **FR-019**: Coach alerts MUST behave as today, including after kickoff.
- **FR-020**: Outside the reminder window, the rule "one notice per change per channel per parent" MUST
  still hold.
- **FR-021**: Every requirement that V2 fully satisfies MUST stay satisfied. All 95 existing unit tests
  MUST still pass, except the three tests that assert the rule this change replaces. Those three MUST be
  rewritten to the new rule, not deleted:
  - "REQ-20 / REQ-15 (CR-6, US5 #4) after kickoff Mike still sees the game, tagged started; its alert no
    longer needs confirmation" (`app/tests/queries.test.js`)
  - "REQ-10 / REQ-11 / REQ-20 (CR-6) calls due before kickoff are sent; nothing is sent at or after
    kickoff" (`app/tests/queries.test.js`)
  - "REQ-20 (CR-6, US1 #13, US5 #4) admin, coach and parent views show "Started"; Mike’s alert needs no
    confirmation" (`app/tests/wording.test.js`)

### Key Entities

- **FINAL notice** (existing): game, change type (cancelled / moved), kickoff and field before and after,
  instruction, author, publication time, urgency, state (current / superseded), recipients. New derived
  value: its **risk time T**.
- **Recipient** (existing): a parent (with the non-restricted children named for them) or a coach.
- **Scheduled message** (existing): a pending text or call for one recipient of one notice, with a due
  time and a state (pending / sent / cancelled). Post-kickoff reminders are scheduled messages of the
  text channel with their own trigger.
- **Delivery record** (existing): recipient, channel, status, reason, trigger, content, time. New trigger
  value: "Reminder after kickoff".
- **Confirmation** (existing): notice, person, time. Unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 (AC-1)**: In S1, S2 and S3, 100% of parents unconfirmed at T have a reminder stamped exactly at
  T (S1: 15 of 15, S2: 8 of 8, S3: 15 of 15). Minimum acceptable: 100% stamped no later than T + 5 min.
  0 reminders go to coaches, to unaffected teams, to parents confirmed before T, or to a restricted parent
  about the restricted child.
- **SC-002 (AC-2)**: In S1 and S2 with nobody confirming, every parent has exactly 4 reminders, at T,
  T + 15, T + 30 and T + 45, and 0 at or after T + 60. This holds for "+5 min" steps and for one jump from
  T − 1 to T + 90. Minimum acceptable: at least 2 reminders inside the window (the first by T + 5), at most
  4, gaps of at least 10 minutes, and 0 at or after T + 60.
- **SC-003 (AC-3)**: In S4, Erin and Wes each have 0 reminders. Dana has exactly 2 (10:00 and 10:15) and
  0 after 10:20, and her post-kickoff confirmation is counted. No reminder ever follows a confirmation.
- **SC-004 (AC-4)**: In S1 and S2, at T + 20 and T + 70, Mike's alert is under "Needs your confirmation"
  with "Confirm receipt", and "no confirmation needed" does not appear for it. One tap confirms it.
  Minimum acceptable: the same at T + 20; at T + 70 the alert may leave the prominent area only if
  "Confirm receipt" is still reachable in the view.
- **SC-005 (AC-5)**: In S5, 100% of reminders belong to the second notice and name Field 9, and 0 belong
  to the first. In S1, 100% of reminders to Wes name only Emma E., Xavier receives 0, and every reminder
  starts with "Reminder:" and contains "The game will not take place." No tolerance.
- **SC-006 (regression)**: All 95 existing unit tests pass, with the three named tests rewritten to the
  new rule, plus new tests that cover S1–S5.

## Assumptions

- The 60-minute window, the 15-minute interval and the "Reminder:" prefix are taken as given in the
  change request; they need no further decision.
- "Reading the administrator's delivery log, filtered by time" means reading its "Time" column. The log
  is listed newest first and has no time filter today; this change does not add one.
- The reminder content is the text the parent was originally sent for the current notice. Notices are
  immutable once published, so this is always the current status.
- The "Needs your confirmation" area keeps an unconfirmed parent alert there until it is confirmed or
  superseded, also after the reminder window ends. This follows the "until the children are confirmed"
  clause of REQ-21 and meets the target of AC-4 at T + 70 min.
- A cancellation is final, so no notice can follow it. Only a move can be superseded.
- No new seed data is needed. S1–S5 use the existing families, restrictions and contacts.
- Delivery remains simulated. Nothing leaves the browser.

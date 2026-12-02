# Research: Post-kickoff reminders (A4-CR-2)

Numbering continues the research ids the code already cites (R-2 … R-15).

Technical Context had no NEEDS CLARIFICATION items. The stack, the harness and the storage model are
fixed by the existing prototype. The decisions below are about where the new rule fits in it.

## R-16 One definition of risk time

- **Decision**: Add `riskTime(notice)` to `app/src/domain/notices.js`, returning
  `Math.min(notice.old.kickoff, notice.new.kickoff ?? notice.old.kickoff)`. `publishChange` uses it in
  place of its local `soonestKickoff`.
- **Rationale**: The spec defines T as "the same sooner kickoff the prototype already uses to decide
  whether a change is urgent" (K-2). One function keeps the two from drifting. A cancellation has an
  empty `new`, so T is the old kickoff, as the spec requires. A notice is immutable once published, so
  the value is derived on demand and never stored.
- **Alternatives considered**: Storing `riskAt` on the notice is redundant with immutable data. Using the
  game's *current* kickoff would give the wrong T for S3 (13:00 instead of 10:00).

## R-17 Schedule reminders as escalation entries at publish time

- **Decision**: In `dispatchFinalNotice`, after the existing per-recipient channels, schedule 4 pending
  entries per parent recipient in `store.state.escalations`: `{ channel: 'text', trigger:
  'reminder-after-kickoff', dueAt: T + k × 15 min }` for k = 0, 1, 2, 3. Constants:
  `REMINDER_INTERVAL = 15 min` and `REMINDER_WINDOW = 60 min`. The count is the window divided by the
  interval, which is 4.
- **Rationale**: The escalation queue already provides every property the spec asks for:
  - due-time stamping across clock jumps (FR-003);
  - processing on every clock change;
  - cancellation on supersession (FR-007) and on confirmation (FR-008, FR-013);
  - per-recipient content (FR-009).

  Because no entry exists at or after T + 60, FR-002 holds by construction. Scheduling only
  `familyId` recipients gives FR-004, and the heads-up path never schedules, which gives FR-005.
- **Alternatives considered**:
  - Deriving reminders on each tick from the delivery log, like delivery reports. This needs a second
    set of stop rules and duplicates what the queue already does.
  - Scheduling only the next reminder after each send (a chain). A jump from T − 1 to T + 90 would then
    need a loop, and stamping each due time is harder.
  - A separate `reminders` collection. This duplicates the queue and the cancel logic for no gain.

## R-18 Exempt reminders from the kickoff cut-off, and only reminders

- **Decision**: In `processDueEscalations`, the condition `e.dueAt >= currentKickoff → cancel` applies
  only to entries without `trigger === 'reminder-after-kickoff'`. The other conditions apply to all
  entries: notice superseded, or recipient confirmed. A sent reminder uses its own trigger, and its
  content is prefixed with `'Reminder: '`.
- **Rationale**: FR-014 and FR-015 keep the 5-minute text and the 2-minute call exactly as today,
  including the cut-off (B-1). Only the new messages may run after kickoff. Entries are processed in
  `dueAt` order, so on a large jump each message is still stamped with its own time.
- **Alternatives considered**: Dropping the cut-off altogether would change the pre-T texts and calls,
  which FR-014 and FR-015 forbid. Moving the cut-off from the current kickoff to T would change today's
  behavior for S3 non-reminder entries; there is no requirement to change that.

## R-19 Stopping needs no new code

- **Decision**: Reuse `confirmReceipt` → `cancelEscalations(store, noticeId, nowConfirmed)` and
  `publishChange` → `cancelEscalations(store, previous.id)`.
- **Rationale**: `nowConfirmed` is computed with the per-child rule (K-4). When Erin confirms, it
  includes Wes, so his reminders are cancelled too (AC-3). `processDueEscalations` also re-checks
  `isConfirmedFor` and `notice.state`, as a second safeguard. Since a confirmation can only happen at
  the current clock time, any reminder due at or before that moment has already been processed. A
  reminder can therefore never follow a confirmation.
- **Alternatives considered**: none needed.

## R-20 Keep the parent's alert under "Needs your confirmation" after kickoff

- **Decision**: In `finalAlertsFor` (`app/src/domain/queries.js`), compute
  `unconfirmed = n.state === 'current' && !confirmed && (!started || r.familyId !== null)`. No change
  to `alertCard` or `parentView` logic is needed:
  - `parentView` lists `a.unconfirmed` under "Needs your confirmation", and `alertCard` renders those
    with "Confirm receipt".
  - The "Game started – no confirmation needed" badge is only drawn in the other branch, for alerts that
    are not unconfirmed. An unconfirmed, current parent alert never reaches that branch.
  - `parentGames.unconfirmedAlerts` follows automatically, so the "Needs your confirmation" badge on the
    game card stays as well.
- **Rationale**: This is the smallest change that meets FR-012. It keeps coach behavior, because the
  spec limits the change to parents (FR-019). The "Started" tag on the game is computed separately, so
  it is unaffected (FR-016).
- **Alternatives considered**: Changing `alertCard` instead would leave `unconfirmed` false, so the alert
  would still sit in "Earlier messages". Removing the `started` term altogether would change coach alerts.

## R-21 Tests

- **Decision**:
  - Add `app/tests/reminders.test.js` and register it in `app/tests/index.html`.
  - Add the scenario helpers `publishS1` … `publishS5` and a `reminders(store, noticeId)` record filter
    (sent and failed records with the reminder trigger, excluding delivery reports) to
    `app/tests/fixtures.js`.
  - Rewrite the three tests named in FR-021 in place, under new names that state the new rule. They
    keep their pre-kickoff and "Started" assertions and replace the post-kickoff ones.
  - Advance the clock with `advanceClock` in 5-minute steps (the manual path), and with one `tick`
    for the single-jump check in AC-2.
- **Rationale**: The acceptance criteria name "unit tests on the tests page that drive the domain
  functions and the demo clock". One file per change matches the existing per-topic files.
- **Alternatives considered**: Spreading the new tests across the existing files makes the AC-to-test
  trace harder to read.

## Note: manual run of S2

S2's risk time is Sunday 10:00, 25½ hours after the demo start, which is about 306 clicks on "+5 min".
The app already exposes `window.__store` "for debugging in the browser console only" (`main.js`).
Setting `__store.state.now` to Sun 09:55 and waiting one real second lets the running clock's next tick
process everything due up to then. After that, the run continues with "+5 min". `quickstart.md` lists
this as an optional shortcut. No new UI control is added, since the spec does not ask for one.

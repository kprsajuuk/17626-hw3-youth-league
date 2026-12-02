---

description: "Task list for A4-CR-2 post-kickoff reminders"
---

# Tasks: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Input**: Design documents from `specs/001-post-kickoff-reminders/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/domain-api.md, quickstart.md

**Tests**: Requested. The acceptance criteria require unit tests on the tests page (`/tests/`) for every
scenario, and FR-021 requires three existing tests to be rewritten. Tests come first in each story and
must fail before the implementation task that makes them pass.

**Organization**: Tasks are grouped by user story (spec.md US1–US4) so each story can be implemented and
checked on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1 … US4 from spec.md
- Paths are relative to the repository root. The app lives in `app/`.

## Conventions for every task

- **Tools**: read files with Read; edit with Edit or Write; use Bash only to run tests and for
  `git add` / `git commit`, as single plain commands (no `cd … &&`, pipes, heredocs or `git -C`).
- **Run tests**: start `python3 -m http.server 8000 --directory app` in the background (repository root
  as working directory), open `http://localhost:8000/tests/` in the browser, and read the summary line
  `N / N tests passed` and any `FAIL` lines.
- **Traceability (gate G5)**: tag new code and tests with `REQ-21` / `A4-CR-2` in comments and test names.
  New test names start with the AC id and scenario, for example `AC-1 S1 …`.
- **Time constants**: `T_SAT = at('2026-11-21T10:00')` (S1, S3, S4, S5) and
  `T_SUN = at('2026-11-22T10:00')` (S2). `MIN = 60 * 1000`.
- **Commits**: one commit at the end of `/speckit-implement`, per the agreed workflow.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Record the baseline and prepare the test scaffolding.

- [X] T001 Run the tests page and confirm the baseline `95 / 95 tests passed` before any change (`app/tests/index.html`). Record the result in the implementation report.
- [X] T002 [P] Add the scenario helpers to `app/tests/fixtures.js` (import `advanceClock` from `../src/domain/clock.js`):
  - `stepTo(store, ts)`: calls `advanceClock(store, 5)` until `store.state.now >= ts`. This mirrors the manual "+5 min" path.
  - `publishS1(store)`: `publishChange(store, ADMIN, canceledInput())`. Throws on `!ok` and returns the notice.
  - `publishS2(store)`: `publishChange(store, ADMIN, verifiedInput({ gameId: 'g-u12', newField: 'Field 7', instruction: 'Go to Field 7 at the original time.' }))`. Returns the notice.
  - `publishS3(store)`: `publishChange(store, ADMIN, verifiedInput({ newField: undefined, newKickoff: at('2026-11-21T13:00'), instruction: 'Arrive for the new kickoff at Sat 13:00.' }))`. Returns the notice.
  - `publishS5(store)`: `publishField7(store)`, then `stepTo(store, at('2026-11-21T09:40'))`, then `publishChange(store, ADMIN, verifiedInput({ newField: 'Field 9', instruction: 'Go to Field 9 at the original time.' }))`. Returns `{ first, second }` notices.
  - `reminders(store, noticeId, personId = null)`: delivery records with `trigger === 'reminder-after-kickoff'` (never `'delivery-report'`) for that notice, optionally for one person.
  - Exports `T_SAT`, `T_SUN`, `MIN`, and `U12_GOLD_COACH = 'coach-u12-gold'`.
- [X] T003 [P] Create `app/tests/reminders.test.js` with a header comment (`A4-CR-2 / REQ-21 post-kickoff reminders: AC-1 … AC-5 on scenarios S1–S5`) and imports (`test, assertEqual, assertTrue, assertDeepEqual` from `./harness.js`; fixtures). Register it in `app/tests/index.html` with `import './reminders.test.js';` before `run();`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared definitions that every story uses. There is no behavior change yet.

**⚠️ CRITICAL**: No user-story work can begin until this phase is complete.

- [X] T004 In `app/src/domain/notices.js`, export `riskTime(notice)`, returning `Math.min(notice.old.kickoff, notice.new.kickoff ?? notice.old.kickoff)`, with comment `REQ-21 (A4-CR-2), REQ-10: risk time T = the sooner kickoff (research R-16)`. In `publishChange`, compute `urgent` with it after building the notice object, replacing the local `soonestKickoff`. The value must stay identical: `riskTime(notice) - nowTs <= URGENT_WINDOW`.
- [X] T005 [P] In `app/src/domain/log.js`, add `'reminder-after-kickoff'` to `TRIGGERS`, with comment `REQ-21 (A4-CR-2)`.
- [X] T006 [P] In `app/src/ui/components.js`, add `'reminder-after-kickoff': 'Reminder after kickoff', // REQ-21 (A4-CR-2)` to `TRIGGER_TEXT`.
- [X] T007 In `app/src/domain/delivery.js`, add and export the constants `REMINDER_INTERVAL = 15 * 60 * 1000`, `REMINDER_WINDOW = 60 * 60 * 1000` and `REMINDER_TRIGGER = 'reminder-after-kickoff'` (comment: `REQ-21 (A4-CR-2): reminders at T, T+15, T+30, T+45; none at or after T+60`). Extend `schedule(store, notice, personId, channel, dueAt, trigger = null)` so that it stores `trigger` on the escalation entry only when it is given. Import `riskTime` from `./notices.js`.
- [X] T008 Run the tests page: still `95 / 95 tests passed` (no behavior change).

**Checkpoint**: Foundation ready.

---

## Phase 3: User Story 1 - An unconfirmed parent keeps being reminded around game time (Priority: P1) 🎯 MVP

**Goal**: Parents who are unconfirmed at T get a text at T, T+15, T+30 and T+45 (spec FR-001 … FR-006,
FR-010, FR-014, FR-015, AC-1, AC-2).

**Independent Test**: The S1, S2 and S3 tests in `app/tests/reminders.test.js` pass. In the app,
Brenda's delivery log shows "Reminder after kickoff" rows at the due times.

### Tests for User Story 1 (write first; they must fail before T013–T015)

- [X] T009 [P] [US1] In `app/tests/reminders.test.js`, add the AC-1 tests:
  - `AC-1 S1 every parent unconfirmed at T gets a reminder stamped exactly Sat 10:00 (15 of 15); Gus Gray's is failed`:
    - `publishS1`, then `stepTo(T_SAT + 5*MIN)`.
    - The parent recipients (`familyId !== null`) number exactly 15.
    - Each parent has exactly one reminder with `at === T_SAT`, `channel 'text'`.
    - Gus's has `status 'failed'` and `reason 'No phone on file'`; all others have `status 'sent'`.
  - `AC-1 S2 … stamped exactly Sun 10:00 (8 of 8)`: `publishS2`, then `stepTo(T_SUN + 5*MIN)`. Each of the 8 parents has one reminder at `T_SUN`.
  - `AC-1 S3 time move to later: reminders at the sooner kickoff Sat 10:00 (15 of 15)`: `publishS3`, then `stepTo(T_SAT + 5*MIN)`. Each of the 15 parents has one reminder at `T_SAT`, and `gameStatus(s, 'g-u10').started === false`.
- [X] T010 [P] [US1] In `app/tests/reminders.test.js`, add the AC-1 boundary tests:
  - `AC-1 S1 boundary: no reminder to coaches, unaffected teams, Xavier, or a parent confirmed before T`:
    - `publishS1`, then `confirmReceipt(s, 'ana-adams', n.id)` at 08:30, then `stepTo(T_SAT + 90*MIN)`.
    - Assert 0 reminders for `RAY`, `U10_RED_COACH`, `X` and `'ana-adams'`.
    - Assert 0 reminder records whose person is not a parent recipient of `n`.
    - Assert 0 reminder records on any other notice.
  - `AC-1 S1 boundary: texts and calls before T are unchanged (urgent)`:
    - `publishS1`, then `stepTo(T_SAT + 90*MIN)`.
    - For every recipient, non-reminder, non-report records are: exactly 1 text with trigger `'urgent'` at 08:30.
    - Parents only: exactly 1 call at 08:32 (trigger `'no-confirmation-2min'`).
    - Coaches: 0 calls.
  - `AC-1 S2 boundary: texts before T are unchanged (not urgent)`:
    - `publishS2`, then `stepTo(T_SUN + 90*MIN)`. Use the jump shortcut `tick(s, T_SUN - MIN)` after first stepping past 08:35, so the test stays fast.
    - Every recipient, both coaches included, has exactly 1 `'no-confirmation-5min'` text at 08:35 and 0 calls.
    - Coaches have 0 reminders.
- [X] T011 [P] [US1] In `app/tests/reminders.test.js`, add the AC-2 tests:
  - `AC-2 S1 nobody confirms: exactly 4 reminders per parent at T, T+15, T+30, T+45; none at or after T+60`:
    - `publishS1`, then `stepTo(T_SAT + 90*MIN)`.
    - For each of the 15 parents, `reminders(...).map(d => d.at)` deep-equals `[T_SAT, T_SAT+15*MIN, T_SAT+30*MIN, T_SAT+45*MIN]`.
    - No escalation with the reminder trigger remains `'pending'`.
  - `AC-2 S2 … same at Sun 10:00`: steps to 08:40, then `tick(s, T_SUN - 5*MIN)`, then `stepTo(T_SUN + 90*MIN)`. Same assertion with `T_SUN`.
  - `AC-2 S1 single large jump T-1 → T+90 keeps due times`: `publishS1`, `tick(s, T_SAT - MIN)`, `tick(s, T_SAT + 90*MIN)`. Same 4 due times per parent.
- [X] T012 [US1] In `app/tests/queries.test.js`, rewrite (in place, not delete) the test `REQ-10 / REQ-11 / REQ-20 (CR-6) calls due before kickoff are sent; nothing is sent at or after kickoff`:
  - New name: `REQ-10 / REQ-11 / REQ-20 / REQ-21 (CR-6, A4-CR-2) calls due before kickoff are sent; no call or 5-minute text at or after kickoff; only post-kickoff reminders after it`.
  - Keep the first part unchanged (calls at 08:32 only, for the 08:40 move).
  - Keep the second part's "no call after the 08:31 kickoff" assertion.
  - Replace the check that every escalation is cancelled with two checks:
    - every escalation without the reminder trigger is `'cancelled'`;
    - after `advanceClock(s2, 30)` (now 09:00), each parent recipient has reminder records at exactly 08:31 and 08:46, and no coach has any.

### Implementation for User Story 1

- [X] T013 [US1] In `app/src/domain/delivery.js` `dispatchFinalNotice`, after the existing per-recipient loop body:
  - For every recipient with `r.familyId` (parents only; coaches have `familyId: null`), call `schedule(store, notice, r.personId, 'text', riskTime(notice) + k * REMINDER_INTERVAL, REMINDER_TRIGGER)` for each `k` with `k * REMINDER_INTERVAL < REMINDER_WINDOW`, which is k = 0…3.
  - Add the comment `REQ-21 (A4-CR-2, research R-17): parents only, texts only, FINAL only`.
  - Data-model rule, verbatim: "No reminder entry has `dueAt < T` or `dueAt ≥ T + 60 min`".
- [X] T014 [US1] In `app/src/domain/delivery.js` `processDueEscalations`:
  - Let `isReminder = e.trigger === REMINDER_TRIGGER`.
  - Cancel when `notice.state !== 'current' || isConfirmedFor(store, notice, e.personId) || (!isReminder && e.dueAt >= kickoff)`.
  - Trigger: `e.trigger ?? (e.channel === 'call' ? 'no-confirmation-2min' : 'no-confirmation-5min')`.
  - Content: `(isReminder ? 'Reminder: ' : '') + renderNoticeContent(store, notice, r)`.
  - Keep the `dueAt` sort and stamping with `e.dueAt`.
  - Update the REQ-20 comment: "the kickoff cut-off applies to the 5-minute text and 2-minute call only; REQ-21 reminders run from T to T+60 (A4-CR-2, research R-18)".
- [X] T015 [US1] Update the header comment of `app/src/domain/delivery.js`. Replace "V2 (CR-6, REQ-20): nothing is due at or after kickoff" with "V2 (CR-6, REQ-20): no text or call from REQ-10/REQ-11 is due at or after kickoff. A4-CR-2 (REQ-21): unconfirmed parents get reminder texts at T, T+15, T+30, T+45 (T = sooner kickoff)".
- [X] T016 [US1] Run the tests page. T009–T012 must pass, and every other test must still pass. The two tests that T024–T025 will rewrite still assert the old alert rule, but `queries.js` is unchanged at this point, so they pass. If any existing test other than the three named in FR-021 fails, stop and report it: it would be a regression, or a test of the replaced rule that the spec did not list.

**Checkpoint**: Reminders are sent and stop at the end of the window. US1 is shippable as the MVP.

---

## Phase 4: User Story 2 - Reminders carry only the current notice and only what the parent may see (Priority: P1)

**Goal**: Reminders carry only the current notice, prefixed "Reminder:", and never name a restricted
child (FR-007, FR-009, AC-5).

**Independent Test**: The AC-5 tests in `app/tests/reminders.test.js` pass.

### Tests for User Story 2

- [X] T017 [P] [US2] In `app/tests/reminders.test.js`, add:
  - `AC-5 S5 changed twice: every reminder belongs to the second notice and names Field 9; 0 for the first`:
    - `publishS5`, then `stepTo(T_SAT + 90*MIN)`.
    - `reminders(s, first.id).length === 0`.
    - Every reminder of `second` contains `'Field 9'` and has `messageId === second.id`.
    - Each of the 15 parents has 4 reminders on `second`.
    - The first notice has no pending escalations.
  - `AC-5 S1 restrictions and content: Wes only Emma E.; Yolanda Bea B.; Xavier none; every reminder starts "Reminder:" and says "The game will not take place."`:
    - `publishS1`, then `stepTo(T_SAT + 90*MIN)`.
    - Every reminder to `W` contains `'For: Emma E.'` and not `'Eli'`.
    - Every reminder to `Y` contains `'Bea B.'`.
    - `reminders(s, n.id, X).length === 0`.
    - Every reminder's `content.startsWith('Reminder: FINAL – Cancelled.')` and includes `'The game will not take place.'`.
    - Content equals `'Reminder: ' +` that parent's in-app record content.

### Implementation for User Story 2

- [X] T018 [US2] Verify that T013/T014 already satisfy T017. Supersession already cancels pending escalations through `cancelEscalations(store, previous.id)` in `app/src/domain/notices.js` `publishChange`, and content uses the per-recipient `renderNoticeContent`. If T017 fails, fix it in `app/src/domain/delivery.js` only, without changing recipient rules in `app/src/domain/recipients.js`.

**Checkpoint**: US1 + US2 pass.

---

## Phase 5: User Story 3 - Reminders stop as soon as the children are confirmed (Priority: P2)

**Goal**: Confirming, by the parent or by the other parent of the same children, stops further
reminders, including during the window (FR-008, FR-013, FR-017, AC-3).

**Independent Test**: The AC-3 test in `app/tests/reminders.test.js` passes.

### Tests for User Story 3

- [X] T019 [P] [US3] In `app/tests/reminders.test.js`, add:
  - `AC-3 S4 Erin confirms at 09:00 (Wes covered, 0 reminders each); Dana confirms at 10:20: exactly 10:00 and 10:15, none after; Family D leaves "Not yet confirmed"`:
    - `publishS1`, `stepTo(at('2026-11-21T09:00'))`, `confirmReceipt(s, ERIN, n.id)`.
    - `stepTo(at('2026-11-21T10:20'))`, then assert that `confirmReceipt(s, DANA, n.id).ok === true`.
    - Assert `noticeStatus(s, n.id, ADMIN).notConfirmed` and `noticeStatus(s, n.id, RAY).notConfirmed` contain no `'Family D'`.
    - `stepTo(T_SAT + 90*MIN)`.
    - Assert 0 reminders for `ERIN` and `W`.
    - Dana's reminder times deep-equal `[T_SAT, T_SAT + 15*MIN]`.
    - Other unconfirmed parents (for example `MIKE`) still have 4.
- [X] T020 [P] [US3] In `app/tests/reminders.test.js`, add `AC-3 S1 a reminder never follows a confirmation (confirm exactly at a due time)`:
  - `publishS1`, `stepTo(T_SAT + 15*MIN)`, `confirmReceipt(s, MIKE, n.id)`, `stepTo(T_SAT + 90*MIN)`.
  - Mike's reminder times deep-equal `[T_SAT, T_SAT + 15*MIN]`, and every reminder `at` is `<=` his confirmation time.

### Implementation for User Story 3

- [X] T021 [US3] Verify that `confirmReceipt` in `app/src/domain/confirmations.js` (it cancels pending escalations of every recipient who is now confirmed) and the `isConfirmedFor` check in `processDueEscalations` already satisfy T019–T020. Expected: no code change. If a change is needed, keep the per-child rule (K-4) intact and update the comment in `app/src/domain/confirmations.js` to mention REQ-21 reminders.

**Checkpoint**: US1–US3 pass.

---

## Phase 6: User Story 4 - The alert stays actionable after kickoff (Priority: P2)

**Goal**: An unconfirmed parent alert stays under "Needs your confirmation" with "Confirm receipt" after
kickoff, and "no confirmation needed" never appears for it. Coaches are unchanged (FR-012, FR-016,
FR-018, FR-019, AC-4).

**Independent Test**: The AC-4 tests and the two rewritten tests pass. In the app, Mike's alert is
actionable at T+20 and T+70.

### Tests for User Story 4

- [X] T022 [P] [US4] In `app/tests/reminders.test.js`, add `AC-4 S1 and S2 Mike's alert stays under "Needs your confirmation" at T+20 and T+70; Ray's alert (coach) does not`:
  - For S1 (`T_SAT`, child Max) and S2 (`T_SUN`, child Mia), at `T+20*MIN` and `T+70*MIN`, `alertsFor(s, MIKE)` for the notice has:
    - `unconfirmed === true`, `confirmed === false`, `started === true`, `superseded === false`;
    - `parentGames(s, MIKE)` for that game has `started === true` and `unconfirmedAlerts.length === 1`.
  - For S1, `alertsFor(s, RAY)` for the notice has `unconfirmed === false` (FR-019).
  - For S2, use `tick` to jump close to `T_SUN` before stepping.
- [X] T023 [P] [US4] In `app/tests/reminders.test.js`, add `AC-4 S1 parent view at T+20: "Needs your confirmation (1)", "Confirm receipt", no "no confirmation needed"; one tap confirms`:
  - Import `* as parentView` from `../src/ui/parentView.js`.
  - `publishS1`, `stepTo(T_SAT + 20*MIN)`.
  - Render into `document.createElement('div')`; the `textContent` includes `'Needs your confirmation (1)'`, `'Confirm receipt'` and `'Started'`, and not `'no confirmation needed'`.
  - Find the `BUTTON` whose `textContent === 'Confirm receipt'` with a recursive `childNodes` search, as in `app/tests/wording.test.js`, and `.click()` it.
  - Re-render into a new div; it includes `'Needs your confirmation (0)'` and `'Receipt confirmed'`, and not `'Confirm receipt'`.
- [X] T024 [US4] In `app/tests/queries.test.js`, rewrite (in place, not delete) `REQ-20 / REQ-15 (CR-6, US5 #4) after kickoff Mike still sees the game, tagged started; its alert no longer needs confirmation`:
  - New name: `REQ-20 / REQ-15 / REQ-21 (CR-6, A4-CR-2, US5 #4) after kickoff Mike still sees the game, tagged started; his unconfirmed alert still needs confirmation`.
  - Keep the "before kickoff" and `started` assertions.
  - Change them to `g.unconfirmedAlerts.length === 1` and `alert.unconfirmed === true`.
  - Keep `alert.confirmed === false`.
  - Add `alertsFor(s, RAY)` for `n.id`: `unconfirmed === false` (coach unchanged). Import `RAY` from fixtures.
- [X] T025 [US4] In `app/tests/wording.test.js`, rewrite (in place, not delete) `REQ-20 (CR-6, US1 #13, US5 #4) admin, coach and parent views show "Started"; Mike’s alert needs no confirmation`:
  - New name: `REQ-20 / REQ-21 (CR-6, A4-CR-2, US1 #13, US5 #4) admin, coach and parent views show "Started"; Mike’s alert still needs confirmation`.
  - Keep the "Started" loop.
  - Replace the two Mike assertions with: includes `'Needs your confirmation (1)'`, includes `'Confirm receipt'`, and does not include `'no confirmation needed'`.

### Implementation for User Story 4

- [X] T026 [US4] In `app/src/domain/queries.js` `finalAlertsFor`, change the rule to `unconfirmed: n.state === 'current' && !confirmed && (!started || r.familyId !== null)`. Update the inline comment to "REQ-12, REQ-20, REQ-21 (A4-CR-2): a parent's unconfirmed alert stays in 'Needs your confirmation' after kickoff; a coach's leaves it". Update the file header line "REQ-20 (V2, CR-6): alerts of started games need no confirmation" to "… need no confirmation for coaches; parents keep confirming (REQ-21, A4-CR-2)".
- [X] T027 [P] [US4] In `app/src/ui/components.js`, update the comment above the "Game started – no confirmation needed" badge to "REQ-20 (CR-6): only a coach's unconfirmed alert of a started game reaches this branch; a parent's stays unconfirmed (REQ-21, A4-CR-2)". There is no logic change.
- [X] T028 [P] [US4] In `app/src/ui/parentView.js`, update the header comment line "REQ-20 (V2, CR-6): started games tagged "Started"; their alerts move to "Earlier messages"." to "REQ-20 (V2, CR-6): started games tagged "Started". REQ-21 (A4-CR-2): an unconfirmed alert stays under "Needs your confirmation" after kickoff." There is no logic change.
- [X] T029 [US4] Run the tests page. All tests pass: 95 existing (3 rewritten) plus every `reminders.test.js` test.

**Checkpoint**: All user stories pass.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T030 Read `app/src/domain/delivery.js`, `app/src/domain/notices.js`, `app/src/domain/queries.js` and `app/src/domain/log.js` once more. Check that no unused import was added, that every new line carries a REQ-21 / A4-CR-2 tag where the file's style does, and that `riskTime` is the only definition of the sooner kickoff.
- [X] T031 Regression check against spec FR-014 … FR-021, using the full test page:
  - the count is `95 + n / 95 + n`;
  - the three rewritten tests appear under their new names;
  - no other existing test name changed.
- [X] T032 Manual walkthrough of `specs/001-post-kickoff-reminders/quickstart.md`, S1 (including AC-4 at 10:20 and 11:10) and S4, in the browser at `http://localhost:8000/`. Use the console shortcut for S2. Report what was observed.
- [X] T033 Stage and commit the implementation (`git add` with the explicit paths of the changed files, then `git commit`, as two single commands), with the message `Implement A4-CR-2: post-kickoff reminders for unconfirmed parents (speckit-implement)` and the Co-Authored-By trailer. Do not stage `notes.txt`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none. T002 and T003 can run in parallel after T001.
- **Foundational (Phase 2)**: after Setup. Blocks every story. T005 and T006 can run in parallel; T007 depends on T004 (imports `riskTime`).
- **US1 (Phase 3)**: after Phase 2. It is the MVP.
- **US2 (Phase 4)** and **US3 (Phase 5)**: their tests can be written after Phase 2, but they pass only once T013–T014 (US1) exist, because they observe reminders.
- **US4 (Phase 6)**: independent of US1–US3 in code (only `queries.js`). It can be done right after Phase 2.
- **Polish (Phase 7)**: after all stories.

### User Story Dependencies

- **US1 (P1)**: depends only on Foundational.
- **US2 (P1)**: tests depend on US1's reminder sending; no code of its own expected.
- **US3 (P2)**: tests depend on US1's reminder sending; no code of its own expected.
- **US4 (P2)**: no dependency on other stories.

### Within Each User Story

- Tests first; they fail before the implementation task.
- Shared-file edits are sequential: `app/tests/reminders.test.js` tasks are marked [P] only against tasks in other files, so run them one after another within the file.
- Run the tests page at each checkpoint.

### Parallel Opportunities

- T002 ‖ T003; T005 ‖ T006.
- US4's implementation (T026–T028, `queries.js` / `components.js` / `parentView.js`) ‖ US1's implementation (T013–T015, `delivery.js`).
- T024 (`queries.test.js`) ‖ T025 (`wording.test.js`) ‖ T009–T011 (`reminders.test.js`).

---

## Parallel Example: User Story 1 with User Story 4

```text
Task: "T013–T015 schedule and send reminders in app/src/domain/delivery.js"
Task: "T026 keep parent alerts unconfirmed after kickoff in app/src/domain/queries.js"
Task: "T025 rewrite the Started/confirmation wording test in app/tests/wording.test.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1 → Phase 2 (still 95/95).
2. Phase 3: reminders sent at T … T+45. This is the safety value of the change request.
3. Stop and validate with the S1–S3 tests and Brenda's delivery log.

### Incremental Delivery

1. US1: reminders.
2. US2: content and currency verified (privacy, no tolerance).
3. US3: stop on confirmation verified.
4. US4: alert stays actionable, and the remaining two rewritten tests turn green.
5. Polish, the manual walkthrough and the single commit.

---

## Notes

- Totals: 33 tasks (Setup 3, Foundational 5, US1 8, US2 2, US3 3, US4 8, Polish 4).
- Expected code change: `delivery.js` (logic), `queries.js` (one condition), `notices.js` (helper),
  `log.js` (trigger), and comments or a label in `components.js` and `parentView.js`.
- `recipients.js`, `confirmations.js`, `store.js`, `clock.js`, `seed.js`, `adminView.js` and
  `coachView.js` are not expected to change.

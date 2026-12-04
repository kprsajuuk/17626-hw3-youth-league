# Tasks: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Input**: Design documents from `specs/002-post-kickoff-reminders/` (spec, plan, research R-17…R-20,
data-model, contracts/domain-api.md, quickstart).

**Tests**: requested by the spec (every SC is checked by unit tests on `app/tests/`).

**Rule**: `specs/001-game-change-notice/` MUST stay byte-identical. Every code change carries a
`// REQ-21 (A4-CR-2)` comment (Constitution II).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `app/tests/reminders.test.js` with shared helpers (scenario publishers S1…S5 built on `freshStore`, `publishChange`, `canceledInput`, `verifiedInput` from `app/tests/fixtures.js`; `reminders(s, noticeId)` = delivery records with trigger `'reminder-after-kickoff'`; `jumpTo(s, iso)` via `tick`) and import it from `app/tests/index.html`

---

## Phase 2: Foundational (blocks all stories)

- [X] T002 Add trigger `'reminder-after-kickoff'` to `TRIGGERS` in `app/src/domain/log.js`, and its label "Reminder after kickoff" to `TRIGGER_TEXT` in `app/src/ui/components.js`
- [X] T003 In `app/src/domain/delivery.js`, add exports `riskTime(notice)` = `min(old.kickoff, new.kickoff ?? old.kickoff)`, `REMINDER_INTERVAL` (15 min), `REMINDER_WINDOW` (60 min), `REMINDER_PREFIX` ("Reminder:"), and a `kind` field on escalation entries (`'escalation'` default, `'reminder'`)

**Checkpoint**: base suite still 95 / 95 (no behavior change yet).

---

## Phase 3: User Story 1 — Reminded from the risk time (P1) 🎯 MVP

**Goal**: parents unconfirmed at T get reminders at T, +15, +30, +45; nothing at or after T + 60; base pre-T texts and calls unchanged.

**Independent test**: S1, S2, S3 to T + 90; delivery log.

- [X] T004 [P] [US1] Tests in `app/tests/reminders.test.js`: SC-101 (S1 15/15, S2 8/8, S3 15/15 stamped exactly T at T + 5; Gus Gray "failed" / "No phone on file"; no coach, no reminder for a parent confirmed before T); SC-102 (S1 and S2 at T + 90, stepwise by +5 and by one jump from T − 1: exactly 4 per parent at T, T+15, T+30, T+45, none ≥ T + 60); NC-2 (S1 before T each parent has exactly one urgent text and one call)
- [X] T005 [US1] In `dispatchFinalNotice` (`app/src/domain/delivery.js`), for each recipient with role `parent`, schedule `kind: 'reminder'` text entries at T, T + 15, T + 30, T + 45 ("At most 4 reminders per parent per notice, none at or after T + 60")
- [X] T006 [US1] In `processDueEscalations` (`app/src/domain/delivery.js`), keep the `dueAt >= current kickoff` cancel for `kind: 'escalation'` only; for `kind: 'reminder'` cancel when `dueAt >= riskTime + REMINDER_WINDOW`; send reminders with trigger `'reminder-after-kickoff'`, `at = dueAt`, content `REMINDER_PREFIX + ' ' + renderNoticeContent(...)`

**Checkpoint**: T004 green.

---

## Phase 4: User Story 2 — Stop on confirmation (P1)

**Independent test**: S4 to 11:30.

- [X] T007 [P] [US2] Tests in `app/tests/reminders.test.js`: SC-103 (S4: Erin and Wes 0 reminders; Dana exactly 10:00 and 10:15, none after 10:20; Dana's 10:20 confirmation accepted; `noticeStatus` for Ray and Brenda no longer lists Family D)
- [X] T008 [US2] Verify `confirmReceipt` in `app/src/domain/confirmations.js` cancels pending reminders through the existing `cancelEscalations` call (no code change expected; add a `REQ-21` note to its comment)

---

## Phase 5: User Story 3 — Alert stays actionable (P1)

**Independent test**: S1 / S2 at T + 20 and T + 70, Mike's view.

- [X] T009 [P] [US3] Tests in `app/tests/reminders.test.js`: SC-104 (S1 Max, S2 Mia: `alertsFor(MIKE)` alert `unconfirmed` at T + 20 and T + 70; rendered parent view has "Needs your confirmation (1)", "Confirm receipt", no "no confirmation needed"; one `confirmReceipt` moves it out and shows "Receipt confirmed"; game still tagged "Started"; coach Ray's alert still leaves at kickoff)
- [X] T010 [US3] In `finalAlertsFor` (`app/src/domain/queries.js`), set `unconfirmed = current && !confirmed && (recipient is a parent || !started)`; update header comments in `app/src/domain/queries.js` and `app/src/ui/parentView.js`
- [X] T011 [US3] In `alertCard` (`app/src/ui/components.js`), show the "Started" tag on a prominent (unconfirmed) alert of a started game; keep the "Game started – no confirmation needed" badge (now coaches only) and note it in the comment
- [X] T012 [US3] Rewrite (not delete) the two base tests in `app/tests/queries.test.js` named "REQ-20 / REQ-15 (CR-6, US5 #4) after kickoff Mike still sees the game, tagged started; its alert no longer needs confirmation" and "REQ-10 / REQ-11 / REQ-20 (CR-6) calls due before kickoff are sent; nothing is sent at or after kickoff" to the new rule (alert stays unconfirmed; no call/5-min text after kickoff, only reminders), and the base test in `app/tests/wording.test.js` "REQ-20 (CR-6, US1 #13, US5 #4) admin, coach and parent views show "Started"; Mike’s alert needs no confirmation" (Started in all views; Mike's alert still needs confirmation)

---

## Phase 6: User Story 4 — Current and private (P1)

**Independent test**: S5 and S1 to 11:30.

- [X] T013 [P] [US4] Tests in `app/tests/reminders.test.js`: SC-105 (S5: all reminders on the second notice, naming Field 9; first notice 0; S1: Wes's name only "Emma E." and never "Eli"; Xavier 0; Yolanda's name "Bea B."; each starts "Reminder:" and contains "The game will not take place.")

(No code task expected: superseding already cancels pending entries, and content uses the per-recipient renderer.)

---

## Phase 7: Polish

- [X] T014 Run the tests page (`python3 -m http.server 8000 --directory app`, open `http://localhost:8000/tests/`; done under Node with a DOM stub, see quickstart); expect every test to pass (95 base, 3 of them rewritten, plus the new ones)
- [X] T015 Run quickstart walkthrough O as scripted checks against the domain and rendered views; record results under "Last validated" in `specs/002-post-kickoff-reminders/quickstart.md`
- [X] T016 Confirm `git diff --stat -- specs/001-game-change-notice` is empty and `grep -rn "REQ-21" app/src` lists every touched module

## Dependencies

- T001 → all test tasks; T002, T003 → T005, T006.
- US1 (T005, T006) → US2, US4 tests (they count reminders). US3 depends only on Phase 2.
- T014–T016 after all stories.

## Parallel opportunities

- T004, T007, T009, T013 touch the same new file, so write them in sequence but independently of code tasks.
- T010/T011 (US3) can run in parallel with T005/T006 (US1): different files.

## Implementation strategy

MVP = Phases 1–3 (reminders sent and stopped at the window). Then US2 and US4 are verification-only, and US3 changes the alert view. Validate with T014–T016.

# Quickstart (delta): Post-kickoff reminders (A4-CR-2)

Setup, personas and the base walkthroughs A–N are in
`specs/001-game-change-notice/quickstart.md`. Walkthrough L step 3 and the "after 08:40 no further
text" part of step 4 are superseded for parents by walkthrough O below; the rest of L is unchanged.

```sh
python3 -m http.server 8000 --directory app
# App:   http://localhost:8000/
# Tests: http://localhost:8000/tests/
```

## Automated

Open <http://localhost:8000/tests/>. Expect all tests to pass, including the `REQ-21 (A4-CR-2)`
tests for S1–S5 and the three rewritten base tests (spec NC-6).

## O. Post-kickoff reminders — each step starts with Reset demo

Scenario setup (S1…S5) is in [spec.md](spec.md#user-scenarios--testing-mandatory). Read the
administrator's (Brenda's) delivery log; reminders show "Reminder after kickoff" in "Why".

1. **S1** — publish the cancellation. Press "+5 min" until 10:05. Expect one reminder at Sat 10:00
   for each of the 15 parents (Gus Gray: failed, "No phone on file"); no coach reminder; before
   10:00 only the 08:30 urgent texts and 08:32 calls. Continue to 11:30: each parent has reminders
   at 10:00, 10:15, 10:30, 10:45 and nothing at or after 11:00. Wes's name only Emma E.; Xavier has
   none; each starts "Reminder:" and says "The game will not take place." (SC-101, 102, 105)
2. **S1, parent view** — at 10:20 switch to Mike: the alert for Max is under "Needs your
   confirmation" with "Confirm receipt" and a "Started" tag; "no confirmation needed" is absent.
   Repeat at 11:10. Tap "Confirm receipt": the alert moves out, shows "Receipt confirmed".
   (SC-104)
3. **S2** — publish the U12 move to Field 7. Advance to Sun 10:05 (many "+5 min" presses; the
   console `__store` jump is acceptable for a quick check). Expect 8 reminders at Sun 10:00; at Sun
   10:20 Mike's Mia alert is still under "Needs your confirmation". (SC-101, 104)
4. **S3** — publish the time move 10:00 → 13:00. At 10:05: 15 reminders at Sat 10:00, although the
   game is not yet "Started". (SC-101)
5. **S4** — publish the cancellation; at 09:00 confirm as Erin; at 10:20 confirm as Dana. At 11:30:
   Erin and Wes have 0 reminders; Dana has exactly 10:00 and 10:15; Ray's "Not yet confirmed"
   list no longer shows Family D. (SC-103)
6. **S5** — publish the move to Field 7; at 09:40 publish a move to Field 9. At 11:30: every
   reminder belongs to the Field 9 notice; the Field 7 notice has none. (SC-105)

## Last validated

**2026-12-04** (A4-CR-2 build, tasks T001–T016):

- Unit tests: **110 / 110 passed** (95 base tests, 3 of them rewritten to REQ-21 per spec NC-6,
  plus 15 new `REQ-21 (A4-CR-2)` tests for S1–S5). Run under Node with a DOM stub; headless
  Chrome `--dump-dom` returned before the module tests finished on this machine, so the browser
  page should still be opened once by hand.
- Against the pre-change source, 16 of the new/rewritten tests fail (the other 2 new tests are
  regression guards that pass on both), and the base suite at the previous commit is 95 / 95.
- Walkthrough O, as scripted checks on rendered views (S1): Mike's alert is under "Needs your
  confirmation (1)" with "Confirm receipt" and "Started" at 10:20 and 11:10, with no "no
  confirmation needed"; the admin delivery log shows "Reminder after kickoff" records starting
  "Reminder: FINAL – Cancelled"; 60 reminders (15 parents × 4) by 11:10; no stray text. S2–S5 are
  covered by the unit tests. A hands-on click-through is still recommended.
- `specs/001-game-change-notice/` unchanged (empty diff).

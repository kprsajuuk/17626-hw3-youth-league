# Quickstart: verifying A4-CR-2 (post-kickoff reminders)

## Prerequisites

- Python 3, used only as a static file server. No install step is needed.
- Start the server from the repository root: `python3 -m http.server 8000 --directory app` (the same
  command as the `game-change-notice` configuration in `.claude/launch.json`).

## Automated run

1. Open `http://localhost:8000/tests/`.
2. Expected:
   - The summary reads `N / N tests passed`, where N = 95 + the number of tests in
     `app/tests/reminders.test.js`.
   - The three rewritten tests (spec FR-021) appear under their new names and pass.
   - Every `reminders.test.js` name starts with its acceptance-criterion id (AC-1 … AC-5) and its
     scenario (S1 … S5).

## Manual run

Open `http://localhost:8000/`. Before each scenario, click **Reset demo**, then publish the change as
Brenda (Source "Parks Department", "Confirmed at" 08:20). The scenarios are in the spec's
"User Scenarios & Testing" table. The demo clock also runs at real speed. Reminders are stamped with
their due times, so this does not affect the expected times.

| Scenario | Steps | Expected (see spec SC-001 … SC-005) |
|---|---|---|
| S1 | Cancel the U10 game. Click "+5 min" until 11:30. Read Brenda's delivery log (newest first, "Time" column). | Each of the 15 parents has "Reminder after kickoff" texts at Sat 10:00, 10:15, 10:30 and 10:45, and none at 11:00 or later. Gus Gray's are "failed – No phone on file". No coach, and no Xavier Bell. Wes Evans's texts name only "Emma E.". Every message starts "Reminder: FINAL – Cancelled" and contains "The game will not take place." The text at 08:30 and the call at 08:32 are unchanged. |
| S1 (AC-4) | At 10:20 and at 11:10, switch to Mike Moreno. | The alert is under "Needs your confirmation" with "Confirm receipt", and no "no confirmation needed". The game card shows "Started". One tap on "Confirm receipt" moves the alert out. |
| S2 | Move U12 Red vs U12 Gold to Field 7. Advance to Sun 11:30 (see the shortcut below). | Each of the 8 parents has reminders at Sun 10:00, 10:15, 10:30 and 10:45. No coach has any. The coaches' 5-minute texts at 08:35 are unchanged. |
| S3 | Move the U10 kickoff to 13:00, field unchanged. Advance to 10:05. | Each of the 15 parents has a reminder at Sat 10:00. Mike's alert is still under "Needs your confirmation". |
| S4 | As S1. At 09:00 switch to Erin Evans and confirm. At 10:20 switch to Dana Diaz and confirm. Advance to 11:30. | Erin and Wes have no reminders. Dana has exactly 10:00 and 10:15. In the U10 notice status, Family D is no longer under "Not yet confirmed". |
| S5 | Move the U10 game to Field 7 at 08:30, advance to 09:40, then move it to Field 9. Advance to 11:30. | All reminders belong to the Field 9 notice ("… → Field 9"). None carry the Field 7 notice. |

**Shortcut for S2** (optional, using the existing debug hook in `main.js`): in the browser console, run
`__store.state.now = new Date('2026-11-22T09:55').getTime()`. Wait one second for the next real-time
tick, then continue with "+5 min".

## Regression check

The full test page passes, and the pre-existing walkthrough behavior is unchanged:
- Publishing or sending a heads-up for a started game is refused with the "already started" message.
- "Started" appears in every view.
- A coach's unconfirmed alert of a started game still shows "Game started – no confirmation needed".

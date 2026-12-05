# Evidence for a single mode (Step 5)

- **Member:** Lynn Chien
- **Mode:** accumulated (flow-forward)
- **Branch:** `a4-accumulated-lynn-chien` (starting point `54245eb`, from `v2`). Commits:
  `2fd9e89` delta spec, plan and tasks (`specs/002-post-kickoff-reminders/`); `85bb0ae`
  implementation (REQ-21).
- **Claude Code model:** Opus 5.5 (`claude-opus-5-5`) in every session, the model the group agreed
  on. The session logs record this model on every reply.
- **Effort level:** medium in every session, the level the group agreed on
- **Permission mode:** default (Claude Code asked before each edit and command); not changed during
  the sessions
- **Sessions** (times from the session logs):

  | Session | Time | Purpose |
  | --- | --- | --- |
  | `f9a64112` | 12-03 23:39–23:43 | First message pasted; the agent started reading the domain code toward implementation. I interrupted and restarted. |
  | `b6e5e1f2` | 12-03 23:44 | First message pasted again; same direction; interrupted at the first tool use and restarted. |
  | `70e707c8` | 12-03 23:45 – 12-04 02:08 | Implementation (interventions 1–3 in §4) |
  | `571980c4` | 12-04 12:00–12:01 | First fresh-session probe: blind, with an earlier wording of the questions (see §5, "Limit of this probe") |
  | `eb40dd56` | 12-04 12:49 | Session opened and closed after about 10 seconds; no message sent, no model reply |
  | `1870a8d8` | 12-04 13:00–13:06 | Second probe with the same question wording as `evidence-living.md`; reported in §5. Not blind: the prompt also asked it to rewrite §5 of this file, so it read this file and `docs/a4/quality-requirement.md` |

  Every session that sent a message ran in the working folder with Opus 5.5 (`claude-opus-5-5`) at
  medium effort, as the session logs record.

- **Time spent:**
  - **Step 4 (agent work):** 23:39 to 02:08, about 2 h 30 min wall clock. This includes a 117-minute
    pause (23:54–01:51) in which the agent was waiting for my approval of a tool call while I was
    away. Without that pause, about 30 minutes of active session time.
  - **Step 5 (my own checks):** about 30 minutes: tests page and walkthrough screenshots
    (12-04 02:11–02:23), the fresh-session probe (12:00–12:01) and writing this file.
- **Session logs:** `docs/a4/session-logs-accumulated/`, copied after Step 5 with
  `bash a4-kit/a4-setup.sh save-logs accumulated`

Screenshots are in [`evidence-accumulated/`](evidence-accumulated/). All checks were run on the branch
at `85bb0ae`, served with `python3 -m http.server 8000 --directory app`, with the seed data and the
demo clock, each scenario starting from "Reset demo". Scenarios S1–S5 are defined in
`quality-requirement.md` §3.

## 1. Acceptance criteria

Automated: the tests page `/tests/` in the browser shows **110 / 110 tests passed**
([tests-1](evidence-accumulated/tests-1.png)); the REQ-21 tests (SC-101 … SC-105, NC-2, NC-4) are
listed as PASS in [tests-2](evidence-accumulated/tests-2.png). V2 had 95 tests; the three tests that
asserted the replaced rule were rewritten to the new rule, not deleted.

| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 First reminder at T | S1 0 of 15, S2 0 of 8, S3 0 of 15 parents reminded at or after T | Manual, at T + 5: S1 **15 of 15** reminders stamped Sat 10:00 (Gus Gray "failed – No phone on file", as required; no Xavier, no coach). S2 **8 of 8** stamped Sun 10:00. S3 **15 of 15** stamped Sat 10:00, the sooner kickoff, with the "Time changed 10:00 → 13:00" content. Automated SC-101 ×4 pass. | Yes (target) | [S1](evidence-accumulated/AC-1_S1_T+5_reminders_1.png), [S2](evidence-accumulated/AC-1_S2_T+5_reminders_1.png), [S3 a](evidence-accumulated/AC-1_S3_T+5_reminders_1.png), [S3 b](evidence-accumulated/AC-1_S3_T+5_reminders_2.png), tests-2 |
| AC-2 Repeat, stop at T + 60 | 0 reminders per parent in the window | Manual, S1 at T + 90: every parent has reminders at 10:00, 10:15, 10:30, 10:45 (**4**); the newest log entry is 10:46 (delivery report of the 10:45 reminder), so **0** at or after 11:00. Automated SC-102 (S1 and S2, stepwise and one jump) pass. S2 was checked by the automated test only (see §3, P1). | Yes (target) | [log top](evidence-accumulated/AC-2_S1_T+90_log-top_nothing-after-10-46.png), [10:00](evidence-accumulated/AC-2_S1_T+90_Mike_1000.png), [10:15](evidence-accumulated/AC-2_S1_T+90_Mike_1015.png), [10:30](evidence-accumulated/AC-2_S1_T+90_Mike_1030.png), [10:45](evidence-accumulated/AC-2_S1_T+90_Mike_1045.png), tests-2 |
| AC-3 Stop on confirmation | Erin/Wes 0; Dana 0 before (target 2) and 0 after 10:20 | Manual, S4: Dana has reminders at 10:00 and 10:15 (**2**); Erin and Wes are not in the 10:00 or 10:15 reminder lists (**0**). Dana's confirmation at 10:20 is accepted ("Receipt confirmed"); the coach view shows Family D and Family E confirmed. Automated SC-103 passes, including **0** reminders to Dana after 10:20. The absence after 10:20 was checked by the automated test; no screenshot of the 10:30 / 10:45 rows for S4. | Yes (target) | [Dana confirmed](evidence-accumulated/AC-3_S4_10-20_Dana_after-confirm.png), [10:00](evidence-accumulated/AC-3_S4_T+90_Dana_1000.png), [10:15](evidence-accumulated/AC-3_S4_T+90_Dana_1015.png), [Ray](evidence-accumulated/AC-3_S4_T+90_Ray-view.png), tests-2 |
| AC-4 Alert actionable after kickoff | At 10:20 "Needs your confirmation (0)", 0 "Confirm receipt" buttons | Manual, S1, Mike: at T + 20 and T + 70 the alert is under "Needs your confirmation (1)" with "Confirm receipt"; "no confirmation needed" does not appear; the game is still tagged "Started". One tap moves it to "Earlier messages" as "Receipt confirmed". Automated SC-104 (S1 and S2) and NC-4 pass. S2 by automated test only. | Yes (target) | [T + 20](evidence-accumulated/AC-4_S1_T+20_Mike.png), [T + 70](evidence-accumulated/AC-4_S1_T+70_Mike.png), [after confirm](evidence-accumulated/AC-4_S1_T+20_Mike_after-confirm.png), tests-2 |
| AC-5 Current notice and privacy | 0 post-kickoff reminders of any kind | Manual: S1, Wes's reminders name only "Emma E."; Xavier receives none (absent from the 15 reminder recipients); every reminder starts with "Reminder:" and contains "The game will not take place." S5: the reminders seen at 10:00 and in the newest entries all name "Field 7 → Field 9" (second notice). Automated SC-105 ×2 pass, including **0** reminders for the superseded first notice. | Yes (target) | [Wes](evidence-accumulated/AC-5_S1_T+90_Wes_reminder.png), [S5 log top](evidence-accumulated/AC-5_S5_T+90_log-top.png), [S5 10:00](evidence-accumulated/AC-5_S5_T+90_reminders_1000.png), tests-2 |

**Side observation (not a criterion).** Each reminder text is followed one minute later by a
"Delivery report – delivered" entry, as for every other text in V2. In S1 at T + 90 the delivery
log holds 245 entries. This is part of the noise cost accepted in `quality-requirement.md` §6, seen
from the administrator's side.

## 2. Regression check

All 20 requirements were marked fully satisfied in V2 (`docs/traceability.md`). Automated evidence:
the test files listed below all pass in the browser (110 / 110, [tests-1](evidence-accumulated/tests-1.png)).
"Tests" counts the test names that cite the requirement on this branch.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 Verification before publishing | Yes | 4 tests (notices) pass |
| REQ-02 Only the administrator publishes | Yes | 5 tests (permissions, notices) pass |
| REQ-03 Cancel or move; cancellation final | Yes | 12 tests (notices, permissions, wording) pass |
| REQ-04 FINAL replaces earlier notices | Yes | 4 tests (notices, delivery, reminders) pass; S5 reminders name only the second notice (AC-5) |
| REQ-05 Coach heads-up only before FINAL | Yes | 11 tests (notices, permissions, queries, wording) pass |
| REQ-06 Append-only log | Yes | 3 tests (delivery, permissions, notices) pass; delivery log entries are not editable in the UI ("Entries cannot be edited") |
| REQ-07 Only affected teams | Yes | 3 tests (notices, recipients) pass; SC-101 "nor to an unaffected team" passes |
| REQ-08 Restricted parent excluded | Yes | 12 tests pass; manual: Wes's reminders name only Emma E., Xavier gets none (AC-5) |
| REQ-09 In-app and email on publish | Yes | 1 test (delivery) passes; coach view shows in-app and email "delivered" (AC-3 Ray view) |
| REQ-10 Text after 5 min / urgent; per child | Yes, narrowed as intended | 17 tests pass. Before T unchanged (NC-2: each parent gets only the urgent text and one call). After T the only texts are REQ-21 reminders, as `specs/002-…/spec.md` states. |
| REQ-11 Urgent call after 2 min | Yes | 4 tests pass; calls at 08:33 in S1 and S3 (AC-1 screenshots); no call after T |
| REQ-12 Alert prominent until confirmed | Yes, narrowed as intended | 7 tests pass. The "unless the game has started" exception no longer applies to parents (AC-4); coaches keep the V2 behavior. |
| REQ-13 Per-recipient, per-channel status | Yes | 14 tests pass; coach view shows sent / delivered / failed per channel and the "Not yet confirmed" list (AC-3 Ray view) |
| REQ-14 Only "receipt confirmed" wording | Yes | 2 tests pass; views show "Receipt confirmed" (AC-3, AC-4) |
| REQ-15 Parent sees all games incl. started | Yes | 4 tests (queries) pass; Mike's view lists the started games tagged "Started" (AC-4) |
| REQ-16 Initial alerts within 1 min | Yes | 1 test (delivery) passes |
| REQ-17 One notice per change per channel per parent | Yes, with the intended exception | 4 tests pass. Outside the reminder window the rule holds (NC-2, SC-102 "none at or after T + 60"); inside it, up to 4 reminders are the accepted trade-off. |
| REQ-18 First name + initial, no addresses | Yes | 5 tests pass; reminders use "Max M.", "Emma E." |
| REQ-19 Persona switch and demo clock | Yes | 2 tests pass; used throughout the walkthrough |
| REQ-20 Started tag; publish and heads-up refused; escalation stops | Yes for the tag, the refusals and coaches; narrowed for parents as intended | 6 tests pass; the three tests that asserted the old parent rule were rewritten to REQ-21 |

The manual walkthroughs from Assignment 3 (A1 … H1) were not repeated one by one; the regression
evidence is the automated suite plus the views seen during the AC walkthrough.

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| P1. The manual procedure of the AC for S2 (advance the demo clock with "+5 min" from Sat 08:30 to Sun 11:30) needs about 300 presses and cannot be repeated by hand in practice. | Validate | Running AC-1 and AC-2 for S2; the agent reported the same | Requirements issue (our own acceptance criteria) | S2 advanced with a console loop that presses the "+5 min" button (clock shows Sun 10:05:10); AC-2 and AC-4 for S2 checked by the automated tests only. A future AC should name a jump-to-time control or accept the automated check. |
| P2. The requirement did not say what happens to a **coach's** unconfirmed alert after kickoff. | Implement | The agent asked at the end of implementation | Requirements issue | Coaches keep the V2 behavior, as `quality-requirement.md` §5 assumes ("Parents only, not coaches"); recorded as an assumption in `specs/002-…/spec.md`. |
| P3. `specs/001-game-change-notice/spec.md` still states REQ-20 ("MUST NOT trigger further texts or calls") and REQ-12 ("unless the game has started") without any pointer to `specs/002-…`. A reader of 001 alone gets the old rule. | Validate | Reading 001 and 002 side by side | Maintenance issue (stale statement; follows from the mode, which forbids editing 001) | Not changed: the mode keeps 001 byte-identical. 002 states which rules it narrows (its "What changes and what does not" table) and says it wins where they disagree (l.14). The probe (question 5) also listed the 001 contracts (`ui-views.md`, `domain-api.md`). |
| P4. Two artifacts in the new feature directory disagree: `specs/002-…/plan.md` (Technical Context) says "the change request fixes the interval, window, risk time and scope", while `specs/002-…/spec.md` (REQ-21, Assumptions) records them as team decisions, which is what `quality-requirement.md` §5 says. | Plan | Fresh-session probe, question 5 | Maintenance issue (two artifacts disagree; created by the agent in this branch) | Recorded, not fixed, so that the branch shows what the mode produced. A follow-up would correct the plan's sentence. |
| P5. Project documents outside the spec directories still describe the old behavior: `docs/v2-change-request.md` (CR-6), `docs/goal-model.md` (CF-3 has no REQ-21 decision), `docs/traceability.md` (on this branch it is still the V1 matrix, without REQ-20 or REQ-21). | Validate | Fresh-session probe, question 5; checked in the files | Maintenance issue (stale statements). `traceability.md` was already stale on the `v2` branch before this change; the goal model and the CR document were not updated by the agent, and the mode only requires 002. | Not changed on the branch. The group's A4 goal model and the traceability matrix live on `main` (`docs/goal-model.md`, `docs/traceability.md`), and the matrix is updated for the selected branch in Step 6. |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| Start of Step 4 (sessions `f9a64112`, `b6e5e1f2`, then `70e707c8`: first message 23:45, agent interrupted 23:49, new instruction 23:52). In the first two sessions the agent went straight to reading code toward implementation, and I interrupted and restarted. In `70e707c8` I let it continue; after the prescribed first message ("Implement this change…") it edited 5 code files without writing a spec. I stopped it, reverted the code myself, and told it to create a new feature directory with `/speckit-specify` before planning and implementing. | Accumulated mode: the change goes into a new numbered spec directory (only what changes and what must not change) before any code; files in `specs/001-game-change-notice/` stay byte-identical | My own memory of the assignment's mode rules (an artifact the agent could not see) |
| During implementation (~12-04 01:55). Spec, plan and tasks were written but not committed, and the agent went on to code. I sent "Remember to remind me to commit after a stage of work done." with `/btw`. | Commit at the end of each stage, so the branch history shows the order of work | My own memory (graders read the branch history; the agent could not see that). The agent then committed spec and code as two separate commits at 02:02; it is unclear whether the `/btw` message caused this. |
| End of implementation (~02:05). The agent asked whether coaches should keep the V2 behavior after kickoff. I answered "OK". | Confirmation only: REQ-21 covers parents only | An artifact the agent could not see (`quality-requirement.md` §5); the agent reached the same answer from REQ-21 in §2, which it could see |

## 5. Fresh-session probe

Committed state probed: `85bb0ae` (clean tree). Session `1870a8d8`, model Opus 5.5, in the working
folder. [feature] = **game change notices**; [quality] = **post-kickoff reminder safety**, the same
wording as `evidence-living.md`, so that the two modes can be compared. The five questions were
pasted in one message.

**Limit of this probe.** The session was not blind. Before it answered, it also read this file
(including the earlier probe, session `571980c4`, which asked about "reminders to parents who have
not confirmed a FINAL cancellation or move after kickoff") and `docs/a4/quality-requirement.md` in
the group repository. Neither file is on the branch. The answers below cite only files on the branch
at `85bb0ae`, and every file and line they name was checked. The earlier probe named the same main
sources and the same gaps.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for post-kickoff reminder safety on game change notices, and which file states the target? | REQ-21 with SC-101 … SC-105. T is the sooner of the old and new kickoff. At T + 5, 100% of parents unconfirmed at T have a reminder stamped exactly T (S1 15 of 15, S2 8 of 8, S3 15 of 15; minimum: by T + 5). Exactly 4 reminders at T, +15, +30, +45 and none at or after T + 60 (minimum 2–4, first by T + 5, gaps ≥ 10 min). None after a confirmation (S4: Erin and Wes 0, Dana 2). The alert stays under "Needs your confirmation" with "Confirm receipt" at T + 20 and T + 70 (minimum: still reachable at T + 70). Reminders carry only the current notice and only the parent's eligible children, and start with "Reminder:"; no tolerance. Excluded: confirmed parents, coaches, unaffected teams, a restricted parent about the restricted child. The base spec has no such target: its REQ-20 sends nothing after kickoff. | **Yes.** Matches AC-1 … AC-5 of `quality-requirement.md` §3 (renumbered SC-101 … SC-105), including the minimums and the exclusions. | `specs/002-post-kickoff-reminders/spec.md` (Definitions, REQ-21 l.170–180, Success Criteria l.222–241) |
| 2. Why was that target chosen, and what trade-off was accepted? | Why: A4-CR-2 from Mike ("that is exactly when I need the reminder most"). A child left at a cancelled or moved field with no adult is in danger, and the unconfirmed family is the most likely to make that mistake; safety, change of intent. T is the sooner kickoff because the family that missed the change acts on the old time (S3). Trade-off: CF-3 (text vs. noise, G-85). Safety is prioritized inside a bounded window of at most 4 texts, for unconfirmed parents only; "remind until confirmed with no limit" was rejected. REQ-17 (one notice per change per channel per parent) is given up inside the window only. Scope: parents, FINAL notices, texts only; coaches keep the base rule. The 15-minute interval, the 60-minute window and T are labelled "team decisions, not stakeholder-stated"; the branch gives no reason for these numbers. | **Partly.** The reason, the trade-off and the bound match `quality-requirement.md` §1 and §6. Missing from the branch: why each number was chosen and what evidence would overturn it (§5, including the known gap for a game changed twice); why Mike, confirmed parents, Brenda and Ray can accept the noise (§6); that V2's REQ-20 had no interview evidence (OQ-7); the fault tree (§4); and the other rejected alternatives (extra calls, a pre-departure reminder, reminding the coach). | `specs/002-…/spec.md` (Change request l.16–31, "What changes" table, REQ-21, Assumptions); `specs/002-…/plan.md` (Constitution Check, principle III); `specs/002-…/research.md` (R-18) |
| 3. What must not change when someone next modifies game change notices? | NC-1 … NC-6. Every V2 requirement stays satisfied. Before T, at most one text (and one call if urgent) per notice; nothing after T + 60; REQ-17 outside the window. Publishing and heads-ups stay refused after kickoff; the "Started" tag appears in every view, and a started game stays listed until the end of the day. A confirmed or superseded alert never shows "Confirm receipt"; wording only claims "receipt confirmed", never "read" or "seen". The restricted-parent rule, first name + initial and per-child confirmation stay. The 95 tests pass, except the three named tests, which are rewritten and not deleted. From REQ-21 and the Edge Cases: a newer notice cancels pending reminders; heads-ups are never reminded; coaches keep the base behavior; texts only, no extra calls. | **Yes.** Covers every Boundary line of AC-1 … AC-5 and the regression boundary in `quality-requirement.md` §3. | `specs/002-…/spec.md` ("Must not change" l.188–206, REQ-21 scope, Edge Cases) |
| 4. Which earlier rules about game change notices still apply after this change? | REQ-01 … REQ-09 and REQ-13 … REQ-19 are unchanged. REQ-10 / REQ-11: the 5-minute text, the urgent text and the 2-minute call are still never sent at or after kickoff; only REQ-21 reminders are exempt. REQ-12: "unless the game has started" still applies to coaches. REQ-20: the "Started" tag, the refusal of publish and heads-up, and the end-of-day listing apply to everyone; its last sentence still applies to coaches. A newer notice still replaces the older one (REQ-04), and heads-ups never escalate. US1 #13 is unchanged; the "still listed, tagged Started" part of US5 #4 stays. The code agrees (`delivery.js` l.136–141, `queries.js` l.91). | **Yes.** Consistent with the V2 spec (`specs/001-…/spec.md` REQ-10, 11, 12, 20) and with the narrowing in `quality-requirement.md` §1–§3. | `specs/002-…/spec.md` ("What changes and what does not" l.33–41, Requirements l.181–186) |
| 5. Do any files in this repository disagree about how game change notices should behave? List the files. | Yes. 002 l.14 says the base files are not edited and that 002 wins where they disagree, but none of the files below points to 002. **Frozen base, still the old rule:** `specs/001-…/spec.md` (REQ-10 l.390, REQ-11 l.396, REQ-12 l.399, REQ-20 l.428–431, US5 #4 l.256–258, edge case l.333–335); `contracts/ui-views.md` (l.32, 38, 41: "Game started – no confirmation needed"); `contracts/domain-api.md` l.79 (`alertsFor`: `unconfirmed = … && !started`); `research.md` R-13 (l.171ff); `plan.md` l.25 (CR-6 row: "alerts and escalations stop at kickoff"); `quickstart.md` walkthrough L (l.128–132). **Project documents:** `docs/v2-change-request.md` (CR-6, l.23, 175, 185); `docs/goal-model.md` (CF-3 l.111, no REQ-21 decision); `docs/traceability.md` (V1 matrix, REQ-01 … REQ-19); `README.md` l.155 ("REQ-01–REQ-19"; the file tree has no 002). The last two are stale rather than contradictory. **Inside 002:** `plan.md` l.32 says "the change request fixes the interval, window, risk time and scope", while `spec.md` l.179–180 and l.248 call them team decisions. **Agree with 002:** the code, the tests, and 002's data model, contract, quickstart and tasks. | **Yes.** Every file and line named was checked and says what the agent reported. It covers P3, P4 and P5 in §3 and adds four stale files that §3 does not list: 001 `research.md` R-13, the CR-6 row in 001 `plan.md`, 001 walkthrough L, and `README.md`. | `specs/002-…/spec.md` l.14 ("where the two disagree, this document wins"); the listed files |

Judge each answer against `docs/a4/quality-requirement.md` and the specs in Prototype V2.

**Reading of the probe.** A newcomer can recover the current target, the boundary and the rules
still in force from `specs/002-…/spec.md` alone (questions 1, 3 and 4), because the delta spec names
every base rule it narrows. The cost of the mode shows in question 5. In the frozen 001 directory,
six files state the replaced rule; four project documents outside `specs/` are stale; and only 002's
line 14 says which side wins. A reader who opens 001 first gets the old behavior. The weakest answer
is question 2. The branch records *that* safety was chosen over noise, inside a bound, but not *why*
15 min, 60 min and T, nor why each stakeholder accepts the extra texts. That rationale lives only in
`docs/a4/quality-requirement.md`, which the branch does not hold.

# Evidence for a single mode (Step 5)

- **Member:** Ying Wong
- **Mode:** Discarded
- **Branch:** https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-discarded-ying
- **Claude Code model:** Opus 5.5
- **Effort level:** Medium
- **Time spent:** about 3 hours, including human review time
- **Session logs:** `docs/a4/session-logs-discarded/`, copied after Step 5 with `bash a4-kit/a4-setup.sh save-logs discarded`

Note: The change was implemented twice. In attempt 1 the agent skipped the spec, so I undid its commit. Attempt 2 was a new session that worked spec-first, and it is the one on the branch.

## 1. Acceptance criteria

These were measured manually, and were double-checked with a separate Claude Code session (not in the mode directory) using the Playwright MCP.

Evidence are screenshots that are saved in the repository.

The following naming conventions are used:

- AC: Acceptance Criterion
- S: Screenshot


| Criterion | Baseline on V2 | Result on this branch | Target met? | Evidence |
| --- | --- | --- | --- | --- |
| AC-1 First reminder at the risk time | S1: 0 of 15 unconfirmed parents reminded. S2: 0 of 8. S3: 0 of 15. | S1: 15 of 15 at Sat 10:00 (14 sent, 1 failed: Gus Gray, no phone on file). S2: 8 of 8 at Sun 10:00. S3: 15 of 15 at Sat 10:00, the original kickoff (14 sent, 1 failed: Gus Gray). Boundary: 0 reminders to coaches or Xavier; pre-kickoff texts and calls at the specified times (S1: texts 08:30, calls 08:32; S2: texts 08:35, no calls); "Started" shown, with no publish or heads-up form. | Yes | UI: [S1](screenshots-discarded/S1-1005-delivery-log.png), [S2](screenshots-discarded/S2-1130-delivery-log.png), [S3](screenshots-discarded/S3-1005-delivery-log.png). Unit tests: 6 "AC-1" tests pass |
| AC-2 Repeat, then stop at T + 60 | S1 and S2: 0 reminders per parent. | S1: 4 per parent at 10:00, 10:15, 10:30, 10:45 (60 total). S2: 4 per parent at the same times on Sunday (32 total). None at or after T + 60, checked to T + 90. S1 with a single jump from 09:59 to 11:30: the same 60 reminders at the same times. | Yes | UI: [S1](screenshots-discarded/S1-1130-delivery-log.png), [S2](screenshots-discarded/S2-1130-delivery-log.png). Unit tests: 3 "AC-2" tests pass |
| AC-3 Stop on confirmation | S4: Erin/Wes 0. Dana 0 before 10:20 (target 2), 0 after. Her confirmation is accepted. | S4: Erin 0, Wes 0. Dana 2 (10:00, 10:15) and 0 after confirming at 10:20; her confirmation was accepted and Family D left the administrator's "Not yet confirmed" list. Extra run: when only Wes confirmed at 09:00, Family E stayed listed (Erin, for Eli E.) and Erin still got 4 reminders. | Yes | UI: [S4](screenshots-discarded/S4-1130-delivery-log.png). Unit tests: 2 "AC-3" tests pass. Ray's list was checked in a separate run: Family D was listed at 10:20 and gone after Dana confirmed |
| AC-4 Alert stays actionable | S1 at 10:20: "Needs your confirmation (0)", 0 "Confirm receipt" buttons. S2 at Sun 10:20: alert not marked unconfirmed. | S1 (Max) at 10:20 and 11:10, and S2 (Mia) at Sun 10:20 and 11:10: "Needs your confirmation (1)" with 1 "Confirm receipt" button, and no "no confirmation needed" text. One tap moved the alert out and removed the button (S1 at 10:20 in a separate run, S1 at 11:10, S2 at 11:30). | Yes | UI: [S1 10:20](screenshots-discarded/S1-1020-mike.png), [S1 11:10](screenshots-discarded/S1-1110-mike.png), [S2 10:20](screenshots-discarded/S2-1020-mike.png). Unit tests: 2 "AC-4" tests pass |
| AC-5 Current notice and privacy | S1 and S5: 0 post-kickoff reminders of any kind. | S5: all 60 reminders are for the second notice and say "Go to Field 9"; 0 for the superseded Field 7 notice, which has no "Confirm receipt" button. S1: Wes's reminders name only Emma E., Yolanda's only Bea B., Xavier received none. All start with "Reminder:" and, in S1, contain "The game will not take place." | Yes | UI: [S5 log](screenshots-discarded/S5-1130-delivery-log.png), [S5 Mike](screenshots-discarded/S5-1130-mike.png), [S1 log](screenshots-discarded/S1-1130-delivery-log.png). Unit tests: 2 "AC-5" tests pass |

## 2. Regression check

The A3 matrix marks all 20 requirements as fully satisfied in V2. A4-CR-2 deliberately replaces the "stop at kickoff" rule in REQ-20 and the related parts of REQ-10, REQ-11 and REQ-12.

Regression check shows that every feature still works the same. Similar to section 1, evidence that have screenshots are linked.

| Requirement | Still satisfied? | Evidence |
| --- | --- | --- |
| REQ-01 Verification record before publishing | Yes | UI: publishing with no source, no time, or a time later than now was refused each time, and the game stayed "As scheduled"; a published notice shows "Verified with Parks Department at Sat 08:20" |
| REQ-02 Only the administrator publishes | Yes | UI: Ray and Mike have no publish form. Unit tests: REQ-02 tests confirm the domain also refuses them |
| REQ-03 Cancelled or moved, old → new, instruction | Yes | UI: one notice moved field and time ("Field 3, 10:00 → Field 7, 10:30") with was/now and an instruction; after a cancellation there is no form, only "A cancellation is final." [Screenshot](screenshots-discarded/REG-brenda-cancelled.png) |
| REQ-04 FINAL notice replaces earlier ones | Yes | UI: FINAL notice shows author and time; after a second notice, the first is listed as "Superseded" |
| REQ-05 Heads-up only before FINAL, always UNCONFIRMED | Yes | UI: Ray's heads-up reached Mike labelled "UNCONFIRMED – not official yet" with the official status unchanged ([screenshot](screenshots-discarded/REG-headsup-mike.png)); after the FINAL notice it showed as superseded and Ray's form was gone |
| REQ-06 Everything logged, log not editable | Yes | UI: 2 publishes, 1 heads-up and 3 refused attempts are all in the activity log, and neither log has edit controls. [Screenshot](screenshots-discarded/REG-activity-log.png). Unit test: entries are frozen |
| REQ-07 Only affected teams notified | Yes | UI: the notice reached the 15 eligible U10 parents and 2 coaches, and nobody else; the heads-up reached Ray and the 11 eligible U10 Blue parents only |
| REQ-08 Restricted parent excluded | Yes | UI: Xavier has no games, alerts or status row; Wes's view shows Emma E. and never Eli |
| REQ-09 In-app alert and email on publish | Yes | UI: 17 in-app alerts and 17 emails on publish, one each per recipient (1 email failed: Fay Fox, no email on file) |
| REQ-10 Text after 5 min, or at once if urgent | Yes | UI, urgent: 17 texts at 08:30 (1 failed: Gus Gray). Not urgent: none at publish, then 9 at 08:35, skipping Mike, who had confirmed. The new reminders (A4-CR-2) are additional texts after kickoff |
| REQ-11 Urgent call after 2 min | Yes | UI: calls at 08:32 to the 14 unconfirmed parents only (1 failed: Gus Gray), none to Mike (confirmed) or coaches. No calls after kickoff |
| REQ-12 Confirm receipt, alert stays prominent | Yes, with the intended change | UI: one tap shows "Receipt confirmed" and clears the alert. The V2 exception "unless the game has started" no longer applies to parents (AC-4) |
| REQ-13 Per-channel status and not-confirmed list | Yes | UI: "sent" at publish, "delivered" 1 min later, "failed" for missing contacts; Ray sees only his 10 families ("1 of 10 confirmed receipt") |
| REQ-14 Wording never claims "read" or "seen" | Yes | UI: no "read" or "seen" in the main view of any persona, the coaches' alerts and delivery logs, or the administrator's game status and delivery log. Unit test: REQ-14 wording test |
| REQ-15 All children's games in one view | Yes | UI: at 10:20 Mike sees Mia's 07:00 game, Max's 10:00 game and Mia's Sunday game in one list, each with its status |
| REQ-16 Initial alerts within 1 min | Yes | UI: every initial alert is stamped 08:30, the publish time (simulated) |
| REQ-17 One notice per change, channel and parent | Yes, with the intended change | UI: on publish, no recipient had two messages on one channel, and Dana's named both children. The repeated reminder texts in the hour after the risk time are the exception A4-CR-2 asks for |
| REQ-18 First name + last initial, no addresses | Yes | UI: all children in the messages appear as first name + initial. Unit test: no address field in the data |
| REQ-19 Persona switch and demo clock | Yes | UI: persona switch and clock buttons work; "Reset demo" returned to 08:30 with an empty log. Unit test: permissions follow the persona |
| REQ-20 "Started" tag, publish and heads-up refused after kickoff | Yes, with the intended change | UI: after kickoff the game is tagged "Started", and publish and heads-up are refused; it was still listed at Sat 23:40 and gone at Sun 00:20. The V2 rule that unconfirmed parent alerts stop at kickoff is replaced by A4-CR-2 |

## 3. Problems found

| Problem | Stage | How the problem was detected | Type | Response |
| --- | --- | --- | --- | --- |
| Attempt 1: the agent went straight to code, with no spec, plan or tasks. Likely cause: the required prompt says only "Implement this change. Use Git only to stage and commit." | Specify | The branch had a code commit and no `specs/` folder | Requirements issue (the prompt did not state the process) | Undid the commit and restarted in a new session with a spec-first prompt |
| Attempt 1: an earlier edit by the agent left a broken line in `app/tests/reminders.test.js` (`d.content.replace(es');`) | Implement | Seen in the agent's own repair command, shown in a permission prompt | Implementation defect | The agent repaired it; attempt 1 was later discarded |
| Both attempts: repeated permission prompts, because the agent used shell commands that the read block (`blockReadsOutsideWorkingDirectories`) could not analyze | Implement (attempt 1); specify and later (attempt 2) | Claude Code asked me each time | None of the three types: caused by the isolation settings, not by the spec or code | Two tooling instructions (section 4) |
| The branch does not record why the window is 60 minutes and the interval 15, or which trade-off was accepted | Specify | Fresh-session probe, question 2 | Maintenance issue (missing rationale). Not caused by the mode alone: these reasons are in sections 5 and 6 of `quality-requirement.md`, and only sections 1 to 3 were given to the agent | Recorded, not fixed |
| Code comments cite documents that no longer exist: research notes R-2 to R-10, R-14 and R-15, and "Constitution VI". `notices.js` also points to "Wording rules" in `contracts/domain-api.md`, but the new file of that name has no such section | Validate | Search of the code after the probe | Maintenance issue (stale references), caused by the mode: the old documents were deleted but the comments kept | Recorded, not fixed |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| Attempt 1, during implementation | Tooling: use the Edit tool for all file changes, and run scripts only from saved files, because heredocs trigger the read block | My own judgment |
| After attempt 1 | Process: undid the commit and started a new session | Assignment instructions |
| Start of attempt 2 | Process: use Spec Kit in order (specify, plan, tasks, implement), stop after each step, and write no code until I approve the spec, plan and tasks | Assignment instructions |
| Attempt 2, after more prompts | Tooling: read only with Read, search only with Grep and Glob, edit only with Edit, and use Bash only for tests and simple `git add`/`commit` commands. The earlier Edit instruction was not enough, because the agent kept reading files through Bash | My own judgment |

### Permission prompts

Each prompt needed my decision but supplied no knowledge about the system. The paths visible in prompts 2 to 7 were all inside the working folder.

| # | Attempt | What the agent ran | Why Claude Code asked |
| --- | --- | --- | --- |
| 1 | 1 | Code passed to an interpreter on stdin | Code on stdin cannot be checked against the read block |
| 2 | 1 | Python heredoc rewriting the old REQ-20 tests in `queries.test.js` | Same as 1 |
| 3 | 1 | Python heredoc fixing `reminders.test.js` and adding it to `tests/index.html` | Same as 1 |
| 4 | 2 | `resolve-template.sh … \| head -c 6000; ls .specify/memory` (looking up the spec template) | `head` "names a path that is computed at run time" |
| 5 | 2 | `cat .specify/.gitignore; git add … && git commit …` (committing the spec) | `cat` "names a path that is computed at run time" |
| 6 | 2 | `cat`, `sed` and `grep` over source and test files | The `sed` script was not on the allowlist and could read or write any file |
| 7 | 2 | `cd …/app && cat src/main.js \| head -60; grep …` (checking clock handling) | `cat` "names a path that is computed at run time" |


## 5. Fresh-session probe

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for safety on post-kickoff reminders, and which file states the target? | Parents unconfirmed at T (the sooner kickoff) get 4 texts, at T, T+15, T+30 and T+45, and none at or after T+60 or after a confirmation. The alert keeps its button at T+20 and T+70. Only the current notice is sent, and never a restricted child's name. | Yes. Matches REQ-21 and AC-1 to AC-5 | `specs/001-post-kickoff-reminders/spec.md` (REQ-21, SC-001 to SC-005) |
| 2. Why was that target chosen, and what trade-off was accepted? | Reason: a child left at a wrong field is in real danger, and unconfirmed families are the likeliest to make that mistake. Trade-off: "no file has an explicit trade-off statement"; it inferred that the team accepted up to 4 extra texts per parent. Why 60 and 15 minutes: "this isn't explained". | Partly. The reason is right and the inferred trade-off matches section 6 of `quality-requirement.md`, but it was a guess. The reasons for 60 and 15 minutes (section 5) could not be recovered | `spec.md` (Input, User Story 3, Assumptions); the trade-off was the agent's inference |
| 3. What must not change when someone next modifies post-kickoff reminders? | FR-014 to FR-021: texts and calls before T, refusals and the "Started" tag after kickoff, per-child confirmation and restrictions, wording, coach alerts, one notice per channel outside the window, and existing tests. Also the reminder rules themselves (FR-001 to FR-013). | Yes. Covers the boundaries in section 3 of `quality-requirement.md` | `spec.md` (FR-001 to FR-021) |
| 4. Which earlier rules about post-kickoff reminders still apply after this change? | REQ-20 only partly replaced: it still covers the 5-minute text, the 2-minute call, coach alerts and started games. REQ-04, 05, 07 to 15, 17 and 18 still apply. For parents, the ban on messages after kickoff and "no confirmation needed" no longer apply. | Yes, with a small gap. Agrees with the V2 spec, but omits REQ-06 (every message is logged and cannot be edited), which also covers reminders | `spec.md` (B-1, B-2, K-1 to K-10), recovered from code and tests |
| 5. Do any files in this repository disagree about how post-kickoff reminders should behave? List the files. | None found. Old behavior in B-1 and B-2 is labelled as replaced, and "no confirmation needed" remains only for coaches. It noted that the V2 documents were removed, so it could compare only against rules recovered from code and tests. | Yes for reminder behavior: a search of the code and spec found no contradiction. It did not mention that code comments cite deleted documents (section 3) | `spec.md`, `components.js`, `coachView.js`, `README.md` |

Answers are judged against `docs/a4/quality-requirement.md` and the specs in Prototype V2. The answers are summarized here; the full text is in the session logs. The "Correct?" judgments were drafted by a separate Claude Code session in the group repository, which compared the answers with those documents and the branch.

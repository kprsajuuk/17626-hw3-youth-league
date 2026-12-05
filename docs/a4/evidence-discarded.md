# Evidence for a single mode (Step 5)

- **Member:** Ying Wong
- **Mode:** Discarded
- **Branch:** https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-discarded-ying
- **Claude Code model:** Opus 5.5 (`claude-opus-5-5`) in every session, the model the group agreed on
- **Effort level:** medium in every session, the level the group agreed on
- **Sessions** (times in EST, from the session logs; every session ran in the working folder, and its log records Opus 5.5 and medium effort):

  | Session | Time | Model / effort | Purpose |
  | --- | --- | --- | --- |
  | `9d44da67` | 12-01 18:44–19:50 | Opus 5.5 / medium | Attempt 1: the agent went straight to code without a spec; the commit was undone (§3) |
  | `3f90b726` | 12-01 19:50 – 12-03 14:00 | Opus 5.5 / medium | Attempt 2: spec, plan, tasks and implementation in Spec Kit order; the commits on the branch |
  | `31286818` | 12-03 20:41 – 12-04 12:56 | Opus 5.5 / medium | First fresh-session probe, with an earlier wording of the questions ([feature] = post-kickoff reminders); interrupted and resumed |
  | `94d3f32b` | 12-04 14:42–14:46 | Opus 5.5 / medium | Second fresh-session probe, with the same wording as the other two modes; reported in §5 |
- **Time spent:** about 4 hours, including human review time
- **Session logs:** `docs/a4/session-logs-discarded/`, copied after Step 5 with `bash a4-kit/a4-setup.sh save-logs discarded`

Note: The change was implemented twice. In attempt 1 the agent skipped the spec, so I undid its commit. Attempt 2 was a new session that worked spec-first, and it is the one on the branch.

## 1. Acceptance criteria

Evidence are screenshots that are saved in the repository.

The following naming conventions are used:

- AC: Acceptance Criterion
- S: Scenario (S1 to S5, defined in section 3 of `quality-requirement.md`)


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
| The branch does not record why the window is 60 minutes and the interval 15, or which trade-off was accepted | Specify | Both fresh-session probes, question 2 | Maintenance issue (missing rationale). Not caused by the mode alone: these reasons are in sections 5 and 6 of `quality-requirement.md`, and only sections 1 to 3 were given to the agent | Recorded, not fixed |
| Code comments cite documents that no longer exist: research notes R-2 to R-10, R-14 and R-15, and "Constitution VI". `notices.js` also points to "Wording rules" in `contracts/domain-api.md`, but the new file of that name has no such section | Validate | Search of the code after the first probe; the second probe (question 5) also found the `notices.js` case | Maintenance issue (stale references), caused by the mode: the old documents were deleted but the comments kept | Recorded, not fixed |
| The header comment of `permissions.js` still says "REQ-20 (nothing after kickoff)". That is true for publishing and heads-ups, but too broad now that reminders are sent after kickoff | Implement | Second probe, question 5 | Maintenance issue (stale statement) | Recorded, not fixed |
| Safety gap when a game is changed twice: if it moves from 10:00 to 13:00 and a second notice then changes only the field, T becomes 13:00 and the 10:00 reminders are cancelled. A family still expecting 10:00 gets no reminder then. S5 does not catch this, because both of its notices keep the 10:00 kickoff | Specify | Second probe, question 5; confirmed by reading `riskTime()` and the cancel rule, not by running it | Requirements issue. The code follows the requirement, and section 5 of `quality-requirement.md` already accepts this as a known gap | Recorded, not fixed |
| The minimum for AC-4 (SC-004) lets the alert leave the prominent area at T+70, but REQ-21 (FR-012) says it stays until confirmed | Specify | Second probe, question 5 | Requirements issue (minor): both statements come from our own `quality-requirement.md` | None needed on this branch, which meets the stricter rule |
| In S3 the log says "Reminder after kickoff" at 10:00, although the new kickoff is 13:00 | Specify | Second probe, question 5 | Requirements issue (minor, wording): the label is the example given in `quality-requirement.md` | Recorded, not fixed |

## 4. Interventions

| Moment | Knowledge supplied | Source of the knowledge |
| --- | --- | --- |
| Attempt 1, during implementation | Tooling: use the Edit tool for all file changes, and run scripts only from saved files, because heredocs trigger the read block | My own judgment |
| After attempt 1 | Process: undid the commit and started a new session | Assignment instructions |
| Start of attempt 2 | Process: use Spec Kit in order (specify, plan, tasks, implement), stop after each step, and write no code until I approve the spec, plan and tasks | Assignment instructions |
| Attempt 2, after more prompts | Tooling: read only with Read, search only with Grep and Glob, edit only with Edit, and use Bash only for tests and simple `git add`/`commit` commands. The earlier Edit instruction was not enough, because the agent kept reading files through Bash | My own judgment |
| Attempt 2, plan review: the agent reported that there was no constitution file and that it had used the principles cited in the code instead | Process: the constitution is missing by design; infer what is needed from the code and tests | Assignment instructions (an artifact the agent could not see) |
| Attempt 2, plan review: the agent pointed out that checking S2 by hand takes about 306 clicks, and asked which way I preferred | Decision: option 1, a browser console shortcut to move the clock, instead of clicking 306 times or adding a "+1 hour" button | My own judgment (closest category: my own memory) |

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

New session `94d3f32b…` in the working folder at commit `d889a75`, Opus 5.5, medium. [feature] = game change notices; [quality] = post-kickoff reminder safety, the same wording as `evidence-living.md` and `evidence-accumulated.md`, so that the three modes can be compared. The five questions were pasted in one message, with no hints. This is the second probe; the first is described below the table.

| Question | Answer from the agent | Correct? | File that supplied the answer |
| --- | --- | --- | --- |
| 1. What is the current target for post-kickoff reminder safety on game change notices, and which file states the target? | T is the sooner of the kickoff before and after the notice. Every parent unconfirmed at T gets a text stamped exactly T (minimum: by T+5). Exactly 4 texts at T, T+15, T+30 and T+45 (minimum: 2 to 4, at least 10 min apart), none at or after T+60 or after a confirmation. The alert keeps its button at T+20 and T+70. Only the current notice is sent, and never a restricted child's name. | **Yes.** Matches REQ-21 and the targets and minimums of AC-1 to AC-5 | `specs/001-post-kickoff-reminders/spec.md` (REQ-21, FR-001 to FR-013, SC-001 to SC-005) |
| 2. Why was that target chosen, and what trade-off was accepted? | Why: V2 went silent at kickoff, when a child may already be at an empty field, and the family that never confirmed is the likeliest to make that mistake. Trade-off: "No file has an explicit trade-off statement"; it inferred up to 4 extra texts per parent, limited by the 60-minute cap and by stopping on confirmation. Not recorded: why 15 and 60 minutes. | **Partly.** The reason is right, and the inferred trade-off matches section 6 of `quality-requirement.md`. The reasons for the numbers (section 5) could not be recovered | `spec.md` (Input, FR-020, Assumptions); the trade-off was the agent's inference |
| 3. What must not change when someone next modifies game change notices? | FR-014 to FR-021: messages before T, the kickoff cut-off for ordinary texts and calls, refusals and the "Started" tag after kickoff, per-child confirmation and restrictions, buttons and wording, coach alerts, and existing tests. Also the REQ-21 guarantees, above all the content and privacy rule (SC-005). | **Yes.** Covers nearly all boundaries in section 3 of `quality-requirement.md`. "One notice per change per channel" outside the window appears only in answers 2 and 4 | `spec.md` (FR-014 to FR-021, SC-005) |
| 4. Which earlier rules about game change notices still apply after this change? | REQ-01 to REQ-18 still apply; reminders are an exception to REQ-17 inside the window. REQ-20 is partly replaced: it still holds for ordinary texts and calls, coach alerts, publishing and heads-ups, but not for parent reminders or parent alerts. | **Yes.** Agrees with the V2 spec. It omits only REQ-19 (persona switch and demo clock), which is demo support and not a rule about notices | `spec.md` (K-1 to K-10), code and tests |
| 5. Do any files in this repository disagree about how game change notices should behave? List the files. | No direct contradiction between spec, code and tests. Files that could mislead: `spec.md` (B-1 and B-2 describe the old rule, labelled as replaced; the SC-004 minimum is looser than FR-012; status still "Draft"), `permissions.js` (header says "nothing after kickoff"), `components.js` and `log.js` ("Reminder after kickoff" label), and `notices.js` (cites documents that no longer exist). It also reported a safety gap when a game is changed twice (section 3). | **Yes.** The listed statements and the safety gap were checked in the files and are accurate | `spec.md`, `permissions.js`, `components.js`, `log.js`, `notices.js` |

**First probe.** Session `31286818…` used a narrower wording: [feature] = post-kickoff reminders, [quality] = safety. It was interrupted and resumed the next day. I repeated the probe because the other two members had asked about all game change notices. The judgments were the same: questions 1, 3, 4 and 5 correct, question 2 partly. The first probe's answer 4 omitted REQ-06, and its answer 5 found no disagreement and missed the stale references and the safety gap.

Answers are judged against `docs/a4/quality-requirement.md` and the specs in Prototype V2. The answers are summarized here; the full text is in the session logs.

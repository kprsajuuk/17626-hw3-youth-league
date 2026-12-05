# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

We classified each request by comparing it with what the V2 spec already stated. There are the main requests we chose: A4-CR-1, A4-CR-2, A4-CR-3 and A4-CR-4.

Changes of intent: "The coach's list reveals custody restrictions" (A4-CR-1) and "reminders stop at kickoff" (A4-CR-2). We classified them as so because V2 did what the spec said but the stakeholders now want something different.

Change of approach: "status marks are hard to read on a phone" (A4-CR-4), because the spec already expects coaches to find unconfirmed families quickly.

We then ranked the requests by how likely each problem is and how serious it is when it happens:

1. "Reminders stop at kickoff" (A4-CR-2): High likelihood, Major criticality. The side effects are mostly minor and Mike stated the need clearly.
2. "The coach's list reveals custody restrictions" (A4-CR-1): also High and Major, but the change is riskier and we still need an answer from Brenda.
3. "Status marks are hard to read on a phone" (A4-CR-4): High likelihood but Minor criticality, because the coach can still find the unconfirmed families in the list above the table.
4. "A reminder about an old move" (A4-CR-3): Low and Minor, because V2 already handles it.

We selected "reminders stop at kickoff" (A4-CR-2) to implement. Only one out of two changes of intent could be selected and we chose A4-CR-2 ultimately because its main side effect is extra messages, which we can limit by stopping the reminders after a set time.

Hardest disagreement: which maintenance mode was the best. At first, two members voted for the living spec and one member voted for accumulated changes. We resolved it by discussing the modes in depth and comparing our evidence files. After that, the third member decided that the living spec was the better one, so we all agreed on it.

## 2. Quality Requirement and Acceptance Criteria (group)

To get the exact number, first we need to start from the original words. For example, Mike stated that parents who have not seen the cancellation or change of venue may send their children to an empty venue. This sentence does not directly make a request, but there are two risks behind it: one is that parents did not notice the changes, and the other is that the system has no remedial measures. Then the risk is changed to measurable actions, and then we can derive numbers related to these actions, such as a 60-minute window and 15 minutes for each message. It also includes assumptions such as that coaches can only check their phone during shift breaks.

The assumptions, such as 60 minutes and 15 minutes, were deduced based on the scenario. For example, a 60-minute window can cover a U10/U12 match. The trade-off we have made is to sacrifice "less disturbance" in exchange for safety. G-82 requires sending as few notifications as possible, G-85 requires avoiding duplicate notifications, and V2's rule is "only send one notification per channel per change." The new requirement requires each unconfirmed family to receive up to 4 additional reminders after kickoff, in exchange for preventing families who did not see the notification from sending their children to an empty court.

We have not modified any acceptance criteria. Using V2 to check each item one by one, if none of them pass, it means that each standard can distinguish the existing behavior of V2 from the new requirements, and therefore does not need to be modified.

## 3. Maintenance Mode Observations (each member)



### Ying, Discarded

All five acceptance criteria were met and I found no regressions in REQ-01 to REQ-20, apart from the changes A4-CR-2 asks for. These are the main problems I observed:

- specify: In my first attempt, the agent went straight to writing code. I noticed because the branch had a code commit but no `specs/` folder. This was a requirements issue, because the prompt only said to implement the change and did not state the process. I undid the commit and started a new session that worked spec-first.
- implement: Also in the first attempt, an edit by the agent left a broken line in `reminders.test.js`. I saw it in a permission prompt. This was an implementation defect, because the agent's own edit caused it. The agent repaired it, and I later discarded that attempt.
- specify: The fresh-session probe could not find why we chose 60 minutes and 15 minutes. This was a maintenance issue, because the next person cannot recover the reasons from the branch.
- implement and validate: Some code comments cite documents that were deleted, and `permissions.js` still says "nothing after kickoff". I found these by searching the code and through the probe. These were maintenance issues, because the code changed or the documents were removed but the comments stayed. I recorded them but did not fix them.
- specify: If a game moves from 10:00 to 13:00 and a second notice only changes the field, the 10:00 reminders are cancelled. A family still expecting 10:00 gets no reminder then. The probe found this, and this was a requirements issue.

The probe results show that four of the five answers were correct and one was partly correct. The partly correct one was about why the target was chosen and what trade-off was accepted.

The mode preserved the existing behavior, because the agent could recover most of the earlier rules from the code and tests. It lost the old documents that explained past decisions. The probe found no direct contradiction between the spec, code and tests. However, the stale comments could still mislead the next person.

### Lynn, Accumulated

I did not encounter many significant challenges during this process. The main issue occurred during the implementation stage is that the agent initially started implementing the change without writing a specification first. I interrupted the process and instructed it to create a spec before proceeding with the plan and implementation. I believe this intervention helped prevent potential requirements and implementation issues by ensuring that the change was clearly defined before coding began.

After the specification and plan were completed, the agent proceeded with the implementation without encountering any major obstacles. I validated the implementation through manual testing. The automated test suite also passed, with 110 out of 110 tests passing. Based on these checks, I believe the mode handled the change well once the workflow was corrected.

Regarding the intervention notes and fresh-session probe, the mode preserved the existing requirements and behaviors while introducing the new post-kickoff reminder functionality. The probe showed that the new specification clearly described the updated behavior and its boundaries.

Overall, the implementation was successful, but the main areas for improvement were enforcing the specification-first workflow.

### Yunhan Li, Living

I worked on the living mode. Under this mode, there is only one version of the spec, and it describes how the system should work. All changes edit spec.md directly, then go through planning, then tasks, and then implementation. From this exercise, I feel that we don't need to focus on too many different files; we only need to take care of the spec diff, and then we can know what has changed within the requirements. All five criteria have been met, and there was no regression. I intervened twice to supplement the missing information and explanation for the agent.

The mode preserves most of the spec doc and only edits a small part of it. This makes it easier for humans to evaluate and review the change. However, the connections between different parts are lost, and we need to update other parts to match the changes, and it is hard to realize this issue. This issue happens in the design phase, but it is hidden; if we miss it, it will cause bigger issues in the development phase.

Thus, the problem is that the agent only modifies the main file, like the spec, tasks, and contracts, but does not update the rest of the md files. I think the way to solve this issue is to scan the whole repository after finishing editing everything, because there might be some conflicts that need to be detected before implementation.

The problem belongs to the maintenance category, and it is actually pretty hard to detect. The issue itself will not show up within git diff, so it is hard to catch it at the commit phase. However, the philosophy of SDD allows the agent to manage the docs itself. As long as we have this process, we can at least try to detect the issue. So basically I ask the LLM to scan the repository and present any conflicts within the requirements in the docs, like the outdated issues of R-13 and CR-6. In this way the issue can be addressed. It is still a maintenance issue. It costs little to fix in the early phase, but it will cause a lot of trouble if we miss it completely, because it will incorrectly guide the agent.

In the detection within the new session, 3/5 questions were answered correctly. Question 3 was mostly correct, and Question 2 was partially correct. Q2 asked why we chose this target value and what trade-offs we accepted, but these reasons were not recorded in this branch.

## 4. Mode Comparison (group)


| Measure                            | Living spec                                                                    | Accumulated changes                                                                                                                     | Discarded spec                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Acceptance criteria met            | Acceptance criteria met: 5/5, all reaching the target values                   | Acceptance criteria met: 5/5, all reaching the target values                                                                            | Acceptance criteria met: 5/5, all reaching the target values                                                        |
| Regressions found                  | 0                                                                              | 0                                                                                                                                       | 0                                                                                                                   |
| Interventions, by knowledge source | 2 knowledge-type interventions: pasting Sections 1–3 and the mode instructions | 3 interventions: 2 from my memory of the mode rules (spec before code, commit per stage), 1 from `quality-requirement.md` (coach scope) | 6 interventions: 3 from the assignment instructions (process) and 3 from my own judgment (2 on tools, 1 on testing) |
| Maintenance issues found           | 3 newly added, 2 pre-existing                                                  | 2 newly added, 1 pre-existing                                                                                                           | 3 newly added, 0 pre-existing                                                                                       |
| Probe answers correct, out of 5    | 3 questions fully correct, Q3 mostly correct, Q2 partially correct             | 4 questions fully correct, Q2 partially correct                                                                                         | 4 questions fully correct, Q2 partially correct                                                                     |
| Time spent                         | 2 hours                                                                        | 1 hour                                                                                                                                  | 4 hours, including a discarded first attempt                                                                        |


- **Our decision:** the living branch (`a4-living-yunhan`). Our main goal is that the intent stays recoverable at a low long-term maintenance cost.
- **Arguments for modes:**
  - The table does not separate the modes on outcome. All three meet 5/5 acceptance criteria with 0 regressions, and all three probes recover the current target, the boundary and the rules still in force (Q1, Q3, Q4).
  - Living: each rule is stated in one place, and a stale statement can be fixed in place. Its cost is that the agent edits the main files but does not update the documents that depend on them (Section 3, Yunhan), and the problem does not show in the git diff. Living has the highest count in the table (3 new, 2 pre-existing), but the count alone does not measure the cost. Only two issues come from the mode: a stale R-13 in `research.md` (P1) and a stale CR-6 row in `plan.md` (P2). Each can be fixed with a one-line "superseded" note, and the mode allows that fix. The third new issue, missing rationale (P3), appears in all three branches. The two pre-existing issues (`README.md`, `traceability.md`) were stale before A4. In the other two modes, the comparable issues cannot be fixed under the mode's rules, so they stay and grow with each change.
  - Accumulated: the delta spec is easy to read on its own, but the frozen `specs/001-…` still states the old REQ-12 and REQ-20 rules, and the mode forbids fixing them (P3). Only one line in 002 says which file wins. Contradictions of this kind will grow with each change.
  - Discarded: the spec has no contradictions with older specs, because those specs are gone. The cost is lost history: the code still cites deleted research notes (R-2 to R-15) and "Constitution VI", and the lost intent cannot be recovered.
  - Overall, we judge that the modes are not equivalent over many changes, and that living balances the trade-offs best. It is not perfect: it needs a repository-wide consistency scan after each change.
- **Differences and observations:**
  - Attributed to the mode: where contradictions end up and whether they can be fixed (living: fixable in place; accumulated: frozen in 001; discarded: references to deleted documents).
  - Not attributed to the mode:
    - Time spent is not comparable. The discarded run includes an abandoned first attempt, the accumulated run includes a 117-minute wait for a tool approval that we excluded, and the members did not count time in the same way.
    - Skipping the spec happened in both the accumulated run and the first discarded attempt. We attribute it to the prescribed first prompt ("Implement this change…"), which does not mention the process, and not to the mode.
    - Interventions on tools (discarded) and on commits (accumulated) depend on each member's habits and prompting.
    - Each member searched for maintenance issues in their own way, so the counts are not fully comparable.
  - Each mode was run once, by a different person, so these results are indicative, not conclusive.
- **Dissent:** none. All members agree with the decision.

## 5. Reflection (group)

- Which decisions in this assignment required human judgment rather than the agent's judgment?
  - **Which request to implement:** A4-CR-1 and A4-CR-2 were both High / Major. Choosing A4-CR-2 depended on weighing the risk of each change and on knowing that we still needed an answer from Brenda about A4-CR-1.
  - **The trade-off:** Accepting up to 4 extra texts (CF-3, G-85) to gain safety, and arguing why Mike, Brenda, Ray and confirmed parents can accept it (§6).
  - **Following the process:** In two of the three runs (accumulated, discarded attempt 1), the agent went straight to code. A human had to stop it and enforce spec-first and the mode's rules, which the agent could not see.
  - **Which mode to adopt:** This needed the comparison across all three branches and a judgment about long-term cost (Section 4).
- On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
  - **Living (`a4-living-yunhan`):** one file, `specs/001-game-change-notice/spec.md`, edited in place. A few supporting files in the same folder are stale, so the reader should trust `spec.md` over them.
  - **Accumulated (`a4-accumulated-lynn-chien`):** two files read together, the base `specs/001-…/spec.md` and the delta `specs/002-post-kickoff-reminders/spec.md`. A reader who opens 001 first gets the old rule.
  - **Discarded (`a4-discarded-ying`):** one new spec, `specs/001-post-kickoff-reminders/spec.md`, written from the code and tests. The old spec, research and constitution are gone, so the why behind older rules is only in the code and its comments.
- What will the next change request cost under each mode? What will the tenth change request cost?
  - **Living:** 
    - Next change: about the same as this one (2 hours). The agent edits one spec, plus a repository-wide scan for dependent files it missed.
    - Tenth change: still roughly constant, as long as each change fixes its stale files.
  - **Accumulated:** 
    - Next change: cheapest to write (1 hour active), because the agent writes only a small delta.
    - Tenth change: the most expensive to read. A reader must merge 001 with nine deltas in order and work out which rule wins, and every frozen file adds contradictions that the mode does not allow us to fix.
  - **Discarded:**
    - Next change: the most expensive (4 hours here, including a failed first attempt), because the spec is rebuilt from the code each time.
    - Tenth change: same cost each time, but each rebuild can lose more intent that was never in the code. The lost intent cannot be recovered.
- Under what project conditions would the group choose each mode?
  - **Living:** a long-lived product with frequent changes, where the team needs one current statement of behavior and can afford a consistency check after each change.
  - **Accumulated:** when the history of decisions must be auditable (for example regulated or contract work), or when changes are few and small.
  - **Discarded:** a short-lived prototype or a rewrite, where the old spec is badly out of date and the code is the real source of truth, and losing the history is acceptable.
- What evidence from your work would the group show management to argue for or against adopting a single mode across the company?
  - **For a single mode:** all three modes met 5/5 acceptance criteria with 0 regressions, so the mode did not affect whether the change worked. The difference was in what remained afterwards: living's stale notes could be fixed easily, while accumulated's old spec could not be changed and discarded lost its history.
  - **Against a single mode:** each mode was tried only once, by a different person, so the evidence is weak. Each mode also fits different projects (see the previous question).
  - **Our position:** living as the company default, with other modes allowed when a project needs them.


# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

Summarize how the group classified, analyzed and ranked the requests, and why the group selected the request it implemented. Explain the disagreement that was hardest to resolve and how the group resolved that disagreement.

We classified each request by comparing it with what the V2 spec already stated. There are the main requests we chose: A4-CR-1, A4-CR-2, A4-CR-3 and A4-CR-4.

Changes of intent: "The coach's list reveals custody restrictions" (A4-CR-1) and "reminders stop at kickoff" (A4-CR-2). We classified them as so because V2 did what the spec said but the stakeholders now want something different.

Change of approach: "status marks are hard to read on a phone" (A4-CR-4), because the spec already expects coaches to find unconfirmed families quickly.

We then ranked the requests by how likely each problem is and how serious it is when it happens:

1. "Reminders stop at kickoff" (A4-CR-2): High likelihood, Major criticality. The side effects are mostly minor and Mike stated the need clearly.
2. "The coach's list reveals custody restrictions" (A4-CR-1): also High and Major, but the change is riskier and we still need an answer from Brenda.
3. "Status marks are hard to read on a phone" (A4-CR-4): High likelihood but Minor criticality, because the coach can still find the unconfirmed families in the list above the table.
4. "A reminder about an old move" (A4-CR-3): Low and Minor, because V2 already handles it.

We selected "reminders stop at kickoff" (A4-CR-2) to implement. Only on out of two changes of intent could be selected and we chose A4-CR-2 ultimately because its main side effect is extra messages, which we can limit by stopping the reminders after a set time.

Hardest disagreement: which maintenance mode was the best. At first, two members voted for the living spec and one member voted for accumulated changes. We resolved it by discussing the modes in depth and comparing our evidence files. After that, the third member decided that the living spec was the better one, so we all agreed on it.

## 2. Quality Requirement and Acceptance Criteria (group)

Explain how the group got from the stakeholder's words to numbers. Discuss the assumptions and trade-offs that mattered most, and any criterion that the baseline measurement made the group revise.

## 3. Maintenance Mode Observations (each member)

Copy this block for each member.

### Member name, mode

Report every significant challenge or error you observed while the agent worked under your mode. No minimum number applies. For each challenge or error, explain:

- What happened, and at which stage (specify, plan, implement, validate).
- How you detected the problem.
- Whether the problem was an implementation defect, a requirements issue or a maintenance issue, and why you think so.
- What you did in response.

A run with few problems, or with none, is a valid finding. In that case, describe the checks you ran to look for problems and explain why you believe the mode handled this change well.

Then summarize your intervention notes and probe results. State what your mode preserved, and what your mode lost, duplicated or left in contradiction.

### Ying, Discarded

All five acceptance criteria were met and I found no regressions in REQ-01 to REQ-20, apart from the changes A4-CR-2 asks for. These are the main problems I observed:

- **The agent skipped the spec (specify).** In my first attempt, it went straight to code. I noticed because the branch had a code commit but no `specs/` folder. This was a requirements issue, because the prompt only said to implement the change and did not state the process. I undid the commit and started a new session that worked spec-first.
- **Broken test line (implement).** Also in the first attempt, an edit by the agent left a broken line in `reminders.test.js`. I saw it in a permission prompt. This was an implementation defect, because the agent's own edit caused it. The agent repaired it, and I later discarded that attempt.
- **Missing rationale (specify).** The fresh-session probe could not find why we chose 60 minutes and 15 minutes. This was a maintenance issue, because the next person cannot recover the reasons from the branch. The mode was not the only cause, since I only gave the agent sections 1 to 3 of `quality-requirement.md`. I recorded it but did not fix it.
- **Stale comments (implement and validate).** Some code comments cite documents that were deleted, and `permissions.js` still says "nothing after kickoff". I found these by searching the code and through the probe. These were maintenance issues, because the code changed or the documents were removed but the comments stayed. I recorded them but did not fix them.
- **Safety gap when a game changes twice (specify).** If a game moves from 10:00 to 13:00 and a second notice only changes the field, the 10:00 reminders are cancelled. A family still expecting 10:00 gets no reminder then. The probe found this and I confirmed it by reading the code. This was a requirements issue.

The probe results show that four of the five answers were correct and one was partly correct. The partly correct one was about why the target was chosen and what trade-off was accepted.

**What the mode preserved and lost:** The mode preserved the existing behavior, because the agent could recover most of the earlier rules from the code and tests. It lost the old documents that explained past decisions. The probe found no direct contradiction between the spec, code and tests. However, the stale comments could still mislead the next person.

### Lynn, Accumulated

I did not encounter many significant challenges during this process. The main issue occurred during the implementation stage is that the agent initially started implementing the change without writing a specification first. I interrupted the process and instructed it to create a spec before proceeding with the plan and implementation. I believe this intervention helped prevent potential requirements and implementation issues by ensuring that the change was clearly defined before coding began.

After the specification and plan were completed, the agent proceeded with the implementation without encountering any major obstacles. I validated the implementation through manual testing. The automated test suite also passed, with 110 out of 110 tests passing. Based on these checks, I believe the mode handled the change well once the workflow was corrected.

Regarding the intervention notes and fresh-session probe, the mode preserved the existing requirements and behaviors while introducing the new post-kickoff reminder functionality. The probe showed that the new specification clearly described the updated behavior and its boundaries.

Overall, the implementation was successful, but the main areas for improvement were enforcing the specification-first workflow.

## 4. Mode Comparison (group)

| Measure | Living spec | Accumulated changes | Discarded spec |
| --- | --- | --- | --- |
| Acceptance criteria met | | | |
| Regressions found | | | |
| Interventions, by knowledge source | | | |
| Maintenance issues found | | | |
| Probe answers correct, out of 5 | | | |
| Time spent | | | |

State which branch the group selected and why. Argue whether a particular mode was best or whether the modes were equivalent, citing differences in the table and specific observations from Section 3. Each mode was tried once, by a different person. Explain which differences the group attributes to the mode and which differences could come from other causes, such as a member's prompting or run-to-run variation in the agent. A member who disagrees with the group's conclusion records the dissent here.

## 5. Reflection (group)

- Which decisions in this assignment required human judgment rather than the agent's judgment?
- On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
- What will the next change request cost under each mode? What will the tenth change request cost?
- Under what project conditions would the group choose each mode?
- What evidence from your work would the group show management to argue for or against adopting a single mode across the company?

# Learning Log, Assignment 4

## 1. Change Impact and Prioritization (group)

Summarize how the group classified, analyzed and ranked the requests, and why the group selected the request it implemented. Explain the disagreement that was hardest to resolve and how the group resolved that disagreement.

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

### Lynn, Accumulated

I did not encounter many significant challenges during this process. The main issue occurred during the implementation stage is that the agent initially started implementing the change without writing a specification first. I interrupted the process and instructed it to create a spec before proceeding with the plan and implementation. I believe this intervention helped prevent potential requirements and implementation issues by ensuring that the change was clearly defined before coding began.

After the specification and plan were completed, the agent proceeded with the implementation without encountering any major obstacles. I validated the implementation through manual testing. The automated test suite also passed, with 110 out of 110 tests passing. Based on these checks, I believe the mode handled the change well once the workflow was corrected.

Regarding the intervention notes and fresh-session probe, the mode preserved the existing requirements and behaviors while introducing the new post-kickoff reminder functionality. The probe showed that the new specification clearly described the updated behavior and its boundaries.

Overall, the implementation was successful, but the main areas for improvement were enforcing the specification-first workflow.



### Yunhan Li, Living

I worked on the living mod. Under this mod, there is only one version of the spec, and it describes how the system should work. All changes edit [spec.md](http://spec.md) directly, then go through planning, then tasks, and then implementation. From this exercise, I feel that we don't need to focus on too many different files; we only need to take care of the spec diff, and then we can know what has changed within the requirements. So basically, there isn't much to determine, even though the process itself still changed many different files.

The mode preserves most of the spec doc and only edits a small part of it. This makes it easier for humans to evaluate and review the change. However, the connections between different parts are lost, and we need to update other parts to match the changes, and it is hard to realize this issue. This issue happens in the design phase, but it is hidden; if we miss it, it will cause bigger issues in the development phase.

Thus, the problem is that the agent only modifies the main file, like the spec, tasks, and contracts, but does not update the rest of the md files. I think the way to solve this issue is to scan the whole repository after finishing editing everything, because there might be some conflicts that need to be detected before implementation.

The problem belongs to the maintenance category, and it is actually pretty hard to detect. The issue itself will not show up within git diff, so it is hard to catch it at the commit phase. However, the philosophy of SDD allows the agent to manage the docs itself. As long as we have this process, we can at least try to detect the issue. So basically I ask the LLM to scan the repository and present any conflicts within the requirements in the docs. In this way the issue can be addressed. It is still a maintenance issue. I don't think it will cause a lot, but it will cause a lot of trouble if we miss it completely, because it will incorrectly guide the agent.

## 4. Mode Comparison (group)


| Measure                            | Living spec                                                                    | Accumulated changes | Discarded spec |
| ---------------------------------- | ------------------------------------------------------------------------------ | ------------------- | -------------- |
| Acceptance criteria met            | Acceptance criteria met: 5/5, all reaching the target values                   |                     |                |
| Regressions found                  | 0                                                                              |                     |                |
| Interventions, by knowledge source | 2 knowledge-type interventions: pasting Sections 1–3 and the mode instructions |                     |                |
| Maintenance issues found           | 3 newly added, 2 pre-existing                                                  |                     |                |
| Probe answers correct, out of 5    | 3 questions fully correct, Q3 mostly correct, Q2 partially correct             |                     |                |
| Time spent                         | 2 hours                                                                        |                     |                |


State which branch the group selected and why. Argue whether a particular mode was best or whether the modes were equivalent, citing differences in the table and specific observations from Section 3. Each mode was tried once, by a different person. Explain which differences the group attributes to the mode and which differences could come from other causes, such as a member's prompting or run-to-run variation in the agent. A member who disagrees with the group's conclusion records the dissent here.

## 5. Reflection (group)

- Which decisions in this assignment required human judgment rather than the agent's judgment?
- On each branch, where would a new teammate, or a new agent session, find the truth about how the system is supposed to behave?
- What will the next change request cost under each mode? What will the tenth change request cost?
- Under what project conditions would the group choose each mode?
- What evidence from your work would the group show management to argue for or against adopting a single mode across the company?


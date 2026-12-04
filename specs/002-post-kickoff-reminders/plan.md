# Implementation Plan: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Branch**: `a4-accumulated-lynn-chien` (feature directory `002-post-kickoff-reminders`) |
**Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Delta specification `specs/002-post-kickoff-reminders/spec.md`, on top of the base
`specs/001-game-change-notice/` (V2), which is read-only for this change.

## Summary

REQ-21: a parent still unconfirmed at a FINAL notice's risk time T (the sooner of the kickoff
before and after the notice) gets a "Reminder:" text at T, T + 15, T + 30 and T + 45, stopping as
soon as their children are confirmed or the notice is superseded; their alert stays under "Needs
your confirmation" after kickoff. Coaches keep the base REQ-20 behavior.

Technical approach: reuse the base escalation queue (base research R-3). Publishing also schedules
up to four reminder entries per parent recipient, tagged as reminders. The existing clock-driven
processor sends them with their due time, skips them once the parent is confirmed or the notice is
superseded, and exempts them from the "nothing at or after kickoff" rule (instead they must fall
inside the 60-minute window). The parent alert query drops the "started" exception for parents.
No new modules, no new dependencies. Details in [research.md](research.md).

## Technical Context

Unchanged from the base plan (`specs/001-game-change-notice/plan.md`): JavaScript ES modules, no
dependencies, in-memory store, browser test page `app/tests/index.html`, served by
`python3 -m http.server`.

**Testing (delta)**: one new test file `app/tests/reminders.test.js` for S1–S5 / SC-101…SC-105;
three base tests rewritten in place (spec NC-6). Run in headless Chrome against the tests page.

No NEEDS CLARIFICATION items: the change request fixes the interval, window, risk time and scope.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Pre | Post |
|---|---|---|---|
| I. Spec before implementation | Delta spec written first; every planned change maps to REQ-21 or a narrowed base REQ | ✅ | ✅ |
| II. Stakeholder traceability | REQ-21 has goals (G-30, G-33, G-35, D-4), evidence (A4-CR-2, Mike) and an Assumption label for team numbers; new code carries `// REQ-21 (A4-CR-2)` | ✅ | ✅ |
| III. Preserve conflicts | CF-3 (text vs. noise, G-85) is touched: the reminders add texts. Decision: **prioritize** safety (REQ-21) inside a bounded window of at most 4 texts, only for unconfirmed parents; the rejected alternative "remind until confirmed with no limit" adds unbounded noise | ✅ | ✅ |
| IV. Testable requirements | Every scenario in the spec is checkable in the UI (delivery log, parent view, "+5 min") | ✅ | ✅ |
| V. Scope discipline | Parents, FINAL notices, texts only; no coach reminders, no extra calls, no new controls | ✅ | ✅ |
| VI. Mock, never real | Reminders are simulated delivery records only | ✅ | ✅ |
| VII. Privacy | Reminder content is the same per-recipient rendering as the notice, so restricted children are never named; restricted parents are not recipients for the restricted child | ✅ | ✅ |
| VIII. Simplicity | Reuses the escalation queue; no new module | ✅ | ✅ |

## Project Structure

### Documentation (this feature)

```text
specs/002-post-kickoff-reminders/
├── spec.md              # delta spec (/speckit-specify)
├── plan.md              # this file
├── research.md          # R-17 … R-20
├── data-model.md        # delta: escalation kind, new trigger, alert rule
├── quickstart.md        # walkthrough O (S1–S5) and validation record
├── contracts/
│   └── domain-api.md    # delta: publishChange scheduling, processDueEscalations, alertsFor
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (files touched)

```text
app/src/domain/delivery.js      # REQ-21: riskTime, reminder schedule, processing, content
app/src/domain/log.js           # REQ-21: new trigger 'reminder-after-kickoff'
app/src/domain/queries.js       # REQ-21 / REQ-12: parent alerts stay unconfirmed after kickoff
app/src/ui/components.js        # REQ-21: "Reminder after kickoff" label; Started tag on prominent alert
app/src/ui/parentView.js        # header comment only (behavior follows queries.js)
app/tests/reminders.test.js     # new: S1–S5
app/tests/index.html            # import the new test file
app/tests/queries.test.js       # rewrite 2 base tests (NC-6)
app/tests/wording.test.js       # rewrite 1 base test (NC-6)
```

**Structure Decision**: the existing single front-end app; `specs/001-game-change-notice/` is not
modified.

## Complexity Tracking

No constitution violations.

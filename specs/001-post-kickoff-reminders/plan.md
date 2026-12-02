# Implementation Plan: Post-kickoff reminders for unconfirmed parents (A4-CR-2)

**Branch**: `a4-discarded-ying` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-post-kickoff-reminders/spec.md`

## Summary

Unconfirmed parents keep being texted around game time. When a FINAL notice is published, the system
schedules up to four post-kickoff reminder texts per parent recipient, at the risk time T (the sooner of
the kickoff before and after the notice) and at T + 15, T + 30 and T + 45. The existing escalation queue
already does most of the work. It stamps each message with its due time, sends nothing for a superseded
notice, skips confirmed recipients, and cancels pending entries on confirmation or supersession. The one
change there is that reminders are exempt from the "nothing at or after kickoff" cut-off, which stays for
the 5-minute text and the 2-minute call. In the parent's alert list, an unconfirmed parent alert no
longer stops needing confirmation when the game starts. Coach alerts keep today's behavior. Three
existing tests are rewritten to the new rule, and a new test file covers S1–S5.

## Technical Context

**Language/Version**: JavaScript (ES modules, ES2020), run directly by the browser; no build step

**Primary Dependencies**: None (no framework, no npm packages)

**Storage**: In-memory store only (`app/src/domain/store.js`); "Reset demo" reloads the seed

**Testing**: Project's own browser test harness (`app/tests/harness.js`), run by opening `/tests/` from a
static server (`python3 -m http.server 8000 --directory app`, as in `.claude/launch.json`)

**Target Platform**: Desktop browser (local static server)

**Project Type**: Single-page web prototype (domain modules + DOM views)

**Performance Goals**: Not a concern. At most 15 parents × 4 reminders = 60 extra scheduled entries per
notice.

**Constraints**: Delivery stays simulated; logs stay append-only (frozen records); demo clock drives all
time; due-time stamping must survive large clock jumps

**Scale/Scope**: 6 source files touched (2 of them only for comments or a label), 4 test files touched,
1 new test file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

There is no `.specify/memory/constitution.md` in this repository: the earlier project documents were
removed for Assignment 4. The gates below are the constitution principles that the code itself cites
(`Constitution VI`, `Constitution VIII`), together with conventions the code consistently follows. No new
principles are invented.

| Gate | Source in code | Pre-design | Post-design |
|---|---|---|---|
| G1. Simulated delivery only: nothing leaves the browser, and each channel appends a visible delivery record (Constitution VI) | `delivery.js` header, `log.js`, `components.js` | Pass: reminders are delivery records only | Pass |
| G2. Mock, fictional data, in memory only (Constitution VI/VIII) | `seed.js`, `store.js` | Pass: no seed change, no persistence | Pass |
| G3. Append-only logs: records are frozen; a status change is a new record (REQ-06, CR-7) | `log.js` | Pass: reminders use `appendDelivery`, new trigger value only | Pass |
| G4. Privacy: restricted parents never get anything about the restricted child; names are first name and initial (REQ-08, REQ-18) | `recipients.js` | Pass: reminder content reuses the per-recipient rendering | Pass |
| G5. Traceability: code and tests carry REQ/CR ids in comments and test names | every module | Pass: new code is tagged REQ-21 / A4-CR-2 | Pass |
| G6. No framework, no network in tests (research R-7) | `harness.js` | Pass: tests stay on the existing harness | Pass |

No violations, so Complexity Tracking stays empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-post-kickoff-reminders/
├── spec.md
├── plan.md              # This file
├── research.md          # Phase 0: design decisions R-16 … R-21
├── data-model.md        # Phase 1: changed/derived data
├── quickstart.md        # Phase 1: how to verify S1–S5 (automated + manual)
├── contracts/
│   └── domain-api.md    # Phase 1: changed domain functions and UI contract
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks), not created here
```

### Source Code (repository root)

```text
app/
├── index.html
├── src/
│   ├── domain/
│   │   ├── notices.js        # + riskTime(notice); publishChange uses it for urgency (no behavior change)
│   │   ├── delivery.js       # + reminder constants; schedule reminders on publish; cut-off exempts reminders
│   │   ├── log.js            # + trigger 'reminder-after-kickoff'
│   │   ├── queries.js        # finalAlertsFor: parent alerts stay unconfirmed after kickoff
│   │   ├── confirmations.js  # unchanged (cancelEscalations already covers reminders)
│   │   └── store.js, clock.js, recipients.js, permissions.js   # unchanged
│   └── ui/
│       ├── components.js     # + TRIGGER_TEXT 'Reminder after kickoff'; comment on the started badge
│       ├── parentView.js     # header comment only (behavior follows alertsFor)
│       └── adminView.js, coachView.js, demoBar.js, format.js     # unchanged
└── tests/
    ├── index.html            # + import './reminders.test.js'
    ├── fixtures.js           # + S1–S5 publish helpers, reminder record helper
    ├── reminders.test.js     # NEW: AC-1 … AC-5 on S1–S5
    ├── queries.test.js       # 2 tests rewritten to the new rule
    └── wording.test.js       # 1 test rewritten to the new rule
```

**Structure Decision**: Keep the existing single-project layout (`app/src/domain` for rules,
`app/src/ui` for views, `app/tests` for the browser harness). The change fits the existing modules, so
no new source module is needed.

## Design overview (details in research.md and contracts/domain-api.md)

1. **Risk time** (R-16): `riskTime(notice) = min(notice.old.kickoff, notice.new.kickoff ?? notice.old.kickoff)`.
   It is exported from `notices.js`, and `publishChange` uses it for `urgent`, so urgency and reminders
   share one definition.
2. **Scheduling** (R-17): at publish, `dispatchFinalNotice` adds, for each parent recipient (`familyId`
   set), 4 pending escalations with `channel: 'text'`, `trigger: 'reminder-after-kickoff'`, and
   `dueAt = T + k·15 min` for k = 0…3. They are created after the existing text or call entry. Coaches
   get none, and heads-ups do not go through this path.
3. **Processing** (R-18): `processDueEscalations` keeps its order and checks, except:
   - The kickoff cut-off (`dueAt >= current kickoff → cancel`) applies only to entries without a
     reminder trigger.
   - The trigger of a sent record is `e.trigger` when set; otherwise it is derived as today.
   - The content of a reminder is `'Reminder: ' + renderNoticeContent(...)`.
4. **Stopping** (R-19): this needs no new code. `confirmReceipt` already cancels pending escalations of
   every recipient who is now confirmed, and supersession already cancels all pending escalations of the
   old notice. `processDueEscalations` re-checks both at send time.
5. **Alert stays actionable** (R-20): in `finalAlertsFor`,
   `unconfirmed = n.state === 'current' && !confirmed && (!started || r.familyId !== null)`. Parents
   therefore keep the alert under "Needs your confirmation" with its button, and the "Game started – no
   confirmation needed" badge is no longer reachable for them. Coaches are unchanged.
6. **Tests** (R-21): rewrite the three named tests, and add `reminders.test.js` with one or more tests per
   acceptance criterion and scenario.

## Complexity Tracking

No constitution violations.

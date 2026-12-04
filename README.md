# Game Change Notice — Youth Soccer League Prototype

17-626 Requirements for Information Systems, HW3 (team project).

When a youth soccer game is **cancelled or moved**, the league administrator verifies the change
and publishes **one official status**. The **right families, and only them**, are notified, and
coaches can see **who has confirmed receipt**.

This is a requirements-validation prototype built with Spec Kit. It uses **mock data only**:
no real messages are sent and no external services are called.

## Assignment 4

Assignment 4 handles change request packet C15 after stakeholders used Prototype V2. The group:
- analyzed and ranked the four requests and selected **A4-CR-2**: reminders after kickoff for parents who have not confirmed a cancellation or move;
- turned it into a measurable quality requirement (REQ-21, AC-1…AC-5);
- implemented it three times, once per spec maintenance mode.

The group selected the **living-spec branch** as Prototype V3. The group analysis lives in `docs/a4/` on `main`; each member's implementation lives on a separate branch.

| # | Deliverable | Link |
|---|-------------|------|
| 1 | Mode branches | Living spec, Yunhan Li: [`a4-living-yunhan`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-living-yunhan) (**selected as V3**)<br>Accumulated changes, Lynn Chien: [`a4-accumulated-lynn-chien`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-accumulated-lynn-chien)<br>Discarded spec, Ying Wong: [`a4-discarded-ying`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-discarded-ying) |
| 2 | Prototype V3 URL | <https://youth-league-v3.netlify.app/> (deployed from `a4-living-yunhan` @ `70a103c`). Prototype V2 stays deployed for comparison: <https://youth-league-v2.netlify.app/> |
| 3 | Change Request Analysis | [`docs/a4/analysis.md`](docs/a4/analysis.md): classification, ratings, affected artifacts, side effects, comparison of requests, ranking and decisions |
| 4 | Quality Requirement and Evidence | Quality requirement: [`docs/a4/quality-requirement.md`](docs/a4/quality-requirement.md)<br>Evidence: [`evidence-living.md`](docs/a4/evidence-living.md), [`evidence-accumulated.md`](docs/a4/evidence-accumulated.md), [`evidence-discarded.md`](docs/a4/evidence-discarded.md)<br>Session logs: [`session-logs-living/`](docs/a4/session-logs-living), [`session-logs-accumulated/`](docs/a4/session-logs-accumulated), [`session-logs-discarded/`](docs/a4/session-logs-discarded) |
| 5 | Traceability Matrix | [`docs/traceability.md`](docs/traceability.md): the A3 matrix extended with REQ-21, an "Introduced / changed by" column and the V3 status |
| 6 | Learning Log | [`docs/a4/learning-log-a4.md`](docs/a4/learning-log-a4.md) |

The A4 changes to the goal model (obstacles O-1a, O-3, O-4, O-5, softgoal G-86, conflict CF-9 and the extended CF-3) are in [`docs/goal-model.md`](docs/goal-model.md) §7.

## Deliverables (Assignment 3)

| # | Deliverable | Link |
|---|-------------|------|
| 1 | GitHub Version 1: initial goal model, spec, Spec Kit artifacts and prototype source (tag `v1`) | [`v1` @ `0f11290`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/0f11290aa8b45899a58d9d69172b5a1cbc96bbf4) |
| 2 | GitHub Version 2: revised goal model, spec, Spec Kit artifacts and prototype source (tag `v2`) | [`v2` @ `8f6aa67`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/8f6aa670a1769e3c38ae9491e815791294b084b3) |
| 3 | Prototype V1 URL | <https://youth-league-v1.netlify.app/> |
| 4 | Prototype V2 URL | <https://youth-league-v2.netlify.app/> |
| 5 | Requirements Analysis and Learning Log | [`docs/learning-log.md`](docs/learning-log.md) (selection, conflicts, evaluation, revisions, reflection) and [`docs/traceability.md`](docs/traceability.md) (interview evidence, goals, requirements, code, and V2 status) |

Both tags are also listed on the repository's [tags page](https://github.com/kprsajuuk/17626-hw3-youth-league/tags).
Each tag is a frozen snapshot of its version. The README inside each snapshot was written before that
version was deployed, so it may lack later details such as the Netlify URLs. This README on `main` is the
current one. `main` contains V2 and the full history from V1, plus the Assignment 4 documents in
`docs/a4/`. The V3 code lives on the branch `a4-living-yunhan`; it was not merged into `main`.

## Roles and Responsibilities

| Member | Contributions |
|--------|---------------|
| Member 1: Yunhan Li | Set up the repository and Spec Kit; built Prototype V1; evaluated V1; drafted the traceability matrix and V2 change request |
| Member 2: Lynn Chien | Evaluated V1; updated the traceability matrix and change request; revised the goal model and spec for V2; implemented Prototype V2; deployed both prototypes to Netlify |
| Member 3: Ying Wong | Evaluated V1; wrote the learning log and report; reorganized the repository and README for final submission |

**Assignment 4.** Every member reviewed and agreed on the Steps 1–3 analysis: the ranking, the selection of A4-CR-2, the conflict priorities and the quality requirement. Every member then implemented A4-CR-2 alone, in one mode, with the agreed model (Opus 5.5) and effort level (medium).

| Member | Mode (branch) | Contributions |
|--------|---------------|---------------|
| Member 1: Yunhan Li | Living spec ([`a4-living-yunhan`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-living-yunhan), selected as V3) | Drafted the change request analysis, the goal model update and the quality requirement with its V2 baseline (Steps 1–3). Implemented the change in the living mode and wrote [`evidence-living.md`](docs/a4/evidence-living.md). Ran the Step 5 checks by hand (AC-1…AC-5 in the app, regression of REQ-01…REQ-20, fresh-session probe). Cross-checked the three mode branches with the same scenario script before the group selected V3. Extended the traceability matrix for V3 and wrote the Assignment 4 section of this README. Wrote the living-mode subsection of learning log §3 and co-wrote §1, §2, §4 and §5. |
| Member 2: Lynn Chien | Accumulated changes ([`a4-accumulated-lynn-chien`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-accumulated-lynn-chien)) | Implemented the change in the accumulated mode and wrote [`evidence-accumulated.md`](docs/a4/evidence-accumulated.md). Deployed Prototype V3 to Netlify (as for V1 and V2) and tagged it `v3`. Wrote the accumulated-mode subsection of learning log §3 and co-wrote §1, §2, §4 and §5. |
| Member 3: Ying Wong | Discarded spec ([`a4-discarded-ying`](https://github.com/kprsajuuk/17626-hw3-youth-league/tree/a4-discarded-ying)) | Implemented the change in the discarded mode and wrote [`evidence-discarded.md`](docs/a4/evidence-discarded.md). Double-checked the acceptance criteria with a separate browser-automation session. Wrote the discarded-mode subsection of learning log §3 and co-wrote §1, §2, §4 and §5. |

## Stakeholders

| Persona | Role | What they do in the prototype |
|---------|------|-------------------------------|
| **Brenda** | League administrator | Verifies a change with the City or Parks Department and publishes the FINAL status |
| **Ray** | Coach (U10 Blue) | Sends an UNCONFIRMED heads-up and sees which families have not confirmed |
| **Mike** | Parent who works shifts, two children | Sees both children's games in one view and confirms receipt |

## Live demo

The tagged releases `v1` and `v2` and the selected A4 branch (V3) are deployed as separate static sites on Netlify:

| Version | Page | URL |
|---------|------|-----|
| V3 | App | <https://youth-league-v3.netlify.app/> (branch `a4-living-yunhan` @ `70a103c`) |
| V3 | Unit tests | <https://youth-league-v3.netlify.app/tests/> (expect `106 / 106 tests passed`) |
| V2 | App | <https://youth-league-v2.netlify.app/> |
| V2 | Unit tests | <https://youth-league-v2.netlify.app/tests/> (expect `95 / 95 tests passed`) |
| V1 | App | <https://youth-league-v1.netlify.app/> |
| V1 | Unit tests | <https://youth-league-v1.netlify.app/tests/> (expect `72 / 72 tests passed`) |

Each deployment is a fixed snapshot of its tag: `v1` (commit `0f11290`), `v2` (commit `8f6aa67`) and `v3` (commit `70a103c` on branch `a4-living-yunhan`). None is connected to the repository, so later commits do not change them. To deploy one again, export the tagged `app/` folder and drag the folder into that site's **Deploys** page on Netlify:

```bash
mkdir -p deploy-v1 && git archive v1:app | tar -x -C deploy-v1
mkdir -p deploy-v2 && git archive refs/tags/v2:app | tar -x -C deploy-v2
mkdir -p deploy-v3 && git archive origin/a4-living-yunhan:app | tar -x -C deploy-v3
```

## Run locally

Requirements: `python3` (preinstalled on macOS) and a modern browser. There is nothing to install
and no build step.

From the repository root:

```bash
python3 -m http.server 8000 --directory app
```

| Page | URL |
|------|-----|
| App | <http://localhost:8000/> |
| Unit tests | <http://localhost:8000/tests/> (on `main` / V2, expect `95 / 95 tests passed`; the `v1` tag expects `72 / 72`) |

Stop the server with `Ctrl+C`. If port 8000 is busy, use another port:

```bash
python3 -m http.server 8001 --directory app
```

In the Claude desktop app, the preview pane can start the same server from
[`.claude/launch.json`](.claude/launch.json) (configuration `game-change-notice`).

## Using the demo

The bar at the top of the page controls the demo:

- **Viewing as**: switch persona: the administrator, a coach, or a parent.
- **Demo clock**: starts at **Sat 08:30** and runs in real time. Use **+1 min** / **+5 min** to
  fast-forward through escalations.
- **Reset demo**: restore the seed data. Press it before each walkthrough.

A two-minute walkthrough:

1. As **Brenda**, open *U10 Blue vs U10 Red*, choose *Moved to another field*, enter *Field 7*,
   set **Verified with** = *Parks Department* and **Confirmed at** = *08:20*, then click
   **Publish FINAL notice**. Without the verification fields, publishing is blocked.
2. Switch to **Mike Moreno**. The FINAL alert is pinned at the top. Click **Confirm receipt**.
3. Switch to **Ray (Coach U10 Blue)** and open the game. You see the per-family status, e.g.
   "1 of 10 confirmed receipt", and who to call.
4. Press **+1 min** twice, then open Brenda's **Delivery log**. The kickoff is within 2 hours, so
   every recipient was texted at once. Parents who still have not confirmed get a simulated call
   after 2 minutes.
5. Switch to **Xavier Bell**. He has a court-order restriction for his only child, so he sees no
   games and no messages.

The full scripted walkthroughs (A–H) and expected results are in
[`specs/001-game-change-notice/quickstart.md`](specs/001-game-change-notice/quickstart.md).

### Seed data highlights (all fictional)

| Fixture | Demonstrates |
|---------|--------------|
| U10 Blue has exactly 10 families | "8 of 10 confirmed receipt" (REQ-13) |
| Family B: Xavier restricted for Bea; Yolanda not | Restricted parent excluded (REQ-08) |
| Family E: Wes restricted for Eli but not for Emma | Notice names only the eligible child (REQ-08) |
| Family D: two children on U10 Blue | One notice naming both (REQ-17) |
| Mike: Max on U10 Blue, Mia on U12 Red | Combined parent view (REQ-15) |
| Family F has no email; Family G has no phone | Failed channels in the delivery log (REQ-13) |
| U10 game today 10:00; U12 game tomorrow; one game at 07:00 | Urgent vs non-urgent escalation; a game that has started cannot be changed |

## What the prototype covers

| User story | Priority | Requirements |
|------------|----------|--------------|
| US1 Administrator publishes a verified change | P1 | REQ-01–04, 06, 16, 20 |
| US2 Affected families are notified and confirm receipt | P1 | REQ-07–09, 12, 17 |
| US3 Coach sees who has not confirmed | P1 | REQ-13, 14, 18 |
| US4 Coach sends an UNCONFIRMED heads-up | P2 | REQ-05 |
| US5 Parent sees all children's games in one view | P2 | REQ-15, 20 |
| US6 Text and call escalation | P3 | REQ-10, 11 |

Key decisions, from the spec's conflict table and clarifications:

- **Heads-ups (CF-1):** allowed, but always labelled UNCONFIRMED. They never change the official
  status, and the FINAL notice supersedes them.
- **Publishing (CF-2):** only the administrator can publish. Coaches cannot edit games.
- **Texts (CF-3):** a text is a fallback after **5 min** without confirmation, or is sent at once
  when kickoff is within **2 h**.
- **Calls:** for urgent changes, a call goes out if there is still no confirmation after 2 min.
- **Confirmation rule (revised in V2, CR-8):** confirmation is counted per child. A child is
  confirmed once a parent who was notified about that child confirms, so a court-order-restricted
  parent's confirmation does not cover the restricted child.

The V2 changes (CR-1 to CR-9) and the V1 observations behind them are in
[`docs/v2-change-request.md`](docs/v2-change-request.md) and
[`docs/evaluation/v1/team-summary.md`](docs/evaluation/v1/team-summary.md).

**Out of scope:** rides and pickups, coach records (attendance and playing time), master-schedule
upkeep, background checks, and the phone relay for families without smartphones.

## Repository layout

```text
.
├── app/                         # The prototype (static HTML/CSS/JS, no dependencies)
│   ├── index.html               # Shell: demo bar + view
│   ├── styles.css
│   ├── src/
│   │   ├── main.js              # Boot, persona routing, real-time clock
│   │   ├── data/seed.js         # Mock league fixtures
│   │   ├── domain/              # All rules; DOM-free, unit-tested
│   │   │   ├── store.js clock.js log.js permissions.js recipients.js
│   │   │   └── notices.js delivery.js confirmations.js queries.js
│   │   └── ui/                  # Admin, coach and parent views, demo bar, shared components
│   └── tests/                   # Browser test runner + *.test.js (named by REQ ID)
├── docs/                        # Unified goal model (G-xx, D-x, O-x, CF-x) and diagrams
│   ├── goal-model.md            # Goal model and decisions
│   ├── traceability.md          # Requirements Traceability Matrix
│   ├── learning-log.md          # Requirements analysis and reflection (Step 6)
│   ├── v2-change-request.md     # What V2 changes, and why
│   └── evaluation/v1/           # Each member's V1 evaluation + team summary
├── specs/001-game-change-notice/
│   ├── spec.md                  # Requirements REQ-01–REQ-20, scenarios, conflicts, open questions
│   ├── plan.md                  # Technical plan + constitution check
│   ├── research.md data-model.md quickstart.md
│   ├── contracts/               # Domain API and UI view contracts
│   ├── checklists/requirements.md
│   └── tasks.md                 # 74 tasks (64 for V1, 10 for V2), all done
├── .specify/memory/constitution.md   # Project principles (v1.0.0)
└── .claude/                     # Spec Kit skills and the preview launch config
```

Every source file names the requirement IDs it implements (`// REQ-xx`). Each requirement in
`spec.md` cites its goal IDs in [`docs/goal-model.md`](docs/goal-model.md) and its interview
evidence (e.g. `YH:B63`).

## Project principles

The full text is in [`.specify/memory/constitution.md`](.specify/memory/constitution.md). In short:

- **Spec first:** no behavior that is not in `spec.md`. Gaps found in evaluation are fixed in the
  spec first, then in the plan and tasks, then in code.
- **Traceability:** every requirement has an ID, goal links and interview evidence (or is marked
  as an assumption).
- **Testable requirements:** every requirement has a Given/When/Then scenario a person can check
  in the prototype.
- **Scope discipline:** only the sprint requirements are built.
- **Mock, never real:** all messages are simulated and shown in a visible delivery log.
- **Privacy by default:** restricted parents never receive or appear in anything about the
  restricted child. Children are shown as first name + last initial, and no addresses are stored.
- **Simplicity:** a single front-end app with in-memory state and no backend.

## Common commands

Run the app:

```bash
python3 -m http.server 8000 --directory app
```

Run the unit tests: start the server, then open <http://localhost:8000/tests/>.

Check that every requirement is referenced in the code:

```bash
for i in $(seq -w 1 20); do printf "REQ-%s:%s " $i $(grep -rl "REQ-$i" app/src | wc -l | tr -d ' '); done; echo
```

Check that there are no network calls or out-of-scope features (expect no output):

```bash
grep -rnE "fetch\(|XMLHttpRequest|https?://|carpool|\bride\b|attendance|playing.?time" app/src
```

Tag a version, as the constitution asks for each version (V1, V2):

```bash
git tag v1
```

Regenerate the goal-model diagrams: see "Regenerate the diagrams" in
[`docs/goal-model.md`](docs/goal-model.md). That needs the course `goalmodeling` package and Mermaid CLI.

### Spec Kit workflow (in Claude Code)

The artifacts in `specs/` were produced with these commands, in order:

| Command | Produces |
|---------|----------|
| `/speckit-constitution` | `.specify/memory/constitution.md` |
| `/speckit-specify` | `spec.md`, `checklists/requirements.md` |
| `/speckit-clarify` | Clarifications section in `spec.md` |
| `/speckit-plan` | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` |
| `/speckit-tasks` | `tasks.md` |
| `/speckit-implement` | Code in `app/` |

For a V2 iteration, revise `spec.md` first (for example with `/speckit-specify` or
`/speckit-clarify`), then re-run `/speckit-plan`, `/speckit-tasks` and `/speckit-implement`.

## Troubleshooting

- **Changes don't show up after editing code.** The simple Python server lets the browser cache
  old JavaScript modules. Do a hard reload (`Cmd+Shift+R`) or disable the cache in DevTools.
- **"Address already in use".** Another server is on port 8000. Stop it, or use `8001` as shown above.
- **The page looks empty or broken when opened as a file.** ES modules do not load from
  `file://`. Always go through the local server.

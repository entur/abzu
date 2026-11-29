# Modern UI: coherent UX and UI

**Status:** inquiry finished, nothing built yet. These are working documents to come back to once round 3 (PR #1805) is done.
**Written:** 2026-11-29 · **Branch:** `fix/modern-ui-coherent-ux-and-ui-round`, created from the round 3 tip `50213fe1`.

## Why

The modern UI has grown through several fix rounds, and each round fixed what testers reported. The result works, but it doesn't yet feel like **one application**:

- The same kind of thing is built, worded and behaved differently in different places.
- The Reports page looks like a different product.

This effort gives the app a lift and one coherent look and feel. Theming (palette and fonts per deployment) is out of scope; it is about structure, patterns, icons, words and behaviour.

## Documents

| Doc                                              | What it answers                                                                                                                                                                                                                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-assessment.md](01-assessment.md)             | Where does the UI break the one-app feeling? It ends with the "one-app contract" and workstreams C1–C10.                                                                                                                                                                   |
| [02-action-workflows.md](02-action-workflows.md) | How does every user action work end to end (create, edit, save, deactivate, delete, merge, move, attach, add/remove members, navigate)? It proposes an **action grammar** (6 categories with one set of rules each), lists the defects found, and gives workstreams W0–W6. |
| [03-reports-redesign.md](03-reports-redesign.md) | Inventory of the Reports page, bugs found, and a redesign that takes its look and feel from [Hathor](https://github.com/entur/hathor). Workstreams R0–R-D.                                                                                                                 |

## Roadmap (all three documents combined)

The workstreams overlap, so they are merged into phases here. Each phase can be one or more PRs. Follow the usual git rule: one tested fix per commit.

| Phase               | Contents                                                                                                                                                                                                                                                                                                                                                                                                            | Why this order                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **0 · Bugs**        | **W0**: unsaved work lost on a failed save, on deactivate and on version loading; group delete treating a refusal as success; the dead adjacent-site "Attach", and the rest of WB1–WB10. **R0**: Reports CSV crash, search parity with classic, the 300 cap notice, silent errors, URL encoding. The **Rules of Hooks bug** in `GroupOfStopPlacesMinimizedBar`. The **empty button** in the required-fields dialog. | These are defects, not design, and they don't wait for decisions. Several lose user work. |
| **1 · Foundations** | **C1 + C2 + W1**: one dialog shell (`DialogHeader` / `ActionDialog`), a `destructive` confirm, block close while busy, one notice channel replacing the legacy snackbar, results always checked. Agree the **glossary** (C9 / D4).                                                                                                                                                                                  | Almost every later change sits on these building blocks.                                  |
| **2 · Editors**     | **C3**: shared editor shell, header and action bar. **W2**: draft guard. **W3 / C4**: removal grammar with pending rows and Restore. **W5**: history replace.                                                                                                                                                                                                                                                       | The biggest visible win: the three editors finally match.                                 |
| **3 · Polish**      | **C5**: lists and sections. **C6**: icons and status. **C7**: panel titles and menus. **C10**: accessibility. **W4**: entry points and map modes. **C9**: word changes in all 5 languages.                                                                                                                                                                                                                          | Mechanical once the shared pieces exist.                                                  |
| **4 · Reports**     | **R-A**: modern cells and CSV. **R-B**: frame, toolbar and filters. **R-C**: table, pager and states. **R-D**: export and remembered columns.                                                                                                                                                                                                                                                                       | Largest single piece; can run in parallel with phase 3 after phase 1.                     |
| **Close-out**       | Update `ui-design-guidelines` with the contract and grammar. Re-walk every screen. Logged-in pass on the test stop place.                                                                                                                                                                                                                                                                                           |                                                                                           |

## Decisions needed (collected)

| #    | Topic                                             | Recommendation                                                                                                         | Doc    |
| ---- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------ |
| D1   | Destructive buttons                               | Trigger outlined (warning if reversible, error if not); final confirm contained error                                  | 01     |
| D3   | Reports in this effort                            | Yes, phase 4                                                                                                           | 01, 03 |
| D4   | Terminology                                       | "Multimodalt stoppested", "stoppested"; verb **Deaktiver**, state **Utløpt**; "Nedlagt" only for permanent termination | 01     |
| D5   | Membership layout                                 | Pick one of the 7 trial variants                                                                                       | 01     |
| W-D1 | Staged removals                                   | Pending row + Restore, no confirm (replaces D2)                                                                        | 02     |
| W-D2 | Immediate writes on a dirty draft                 | Block with "Save or discard first"                                                                                     | 02     |
| W-D3 | Tags                                              | Stay immediate, marked at the entry point                                                                              | 02     |
| W-D4 | Merge/move version comment                        | Pre-filled, editable, translated                                                                                       | 02     |
| W-D5 | Group save comment                                | Only if Tiamat supports it                                                                                             | 02     |
| W-D6 | Panel "Add" buttons; create group from the editor | Yes                                                                                                                    | 02     |
| W-D7 | Saved searches in modern                          | Decide if wanted; wire up or remove                                                                                    | 02     |
| R1   | Header search on `/reports`                       | Keep its map behaviour; the report query moves into the page                                                           | 03     |
| R2   | Table technology                                  | MUI `Table`, not `@mui/x-data-grid` (new dependency; detail rows are Pro)                                              | 03     |
| R3   | Report filters                                    | Popover with chips in the query field, plus quick filters                                                              | 03     |
| R4   | Server paging                                     | Ask Tiamat; show a cap notice until then                                                                               | 03     |
| R5   | Linje values app-wide (to match Hathor and enki)  | A separate theme-level decision                                                                                        | 03     |
| R6   | Slim report query                                 | Yes                                                                                                                    | 03     |

## Branch notes

- **This branch is stacked on round 3,** not on `master`. Once PR #1805 is squash-merged, rebase this branch onto `master` (or merge `master` in), so its own PR shows only this work.
- If round 3 gets more commits before then, merge them in so the file:line references stay close.
- **References point at `50213fe1`.** Re-check each one before acting on it; round 3 may still move code.

## Method and limits

- **Screens were walked logged out, at desktop width.** Edit-only UI was assessed from code. Tablet and phone widths were not walked.
- **Code audits:** findings carry file:line evidence. Items marked _(verify)_ need a browser check.
- **Hathor** was studied from its public GitHub repository only.
- **This repository is public.** Keep these documents free of tester names, internal report content and anything from private deployment configs.

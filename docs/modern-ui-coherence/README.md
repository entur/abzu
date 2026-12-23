# Modern UI: coherent UX and UI

**Status:** decisions made 2026-12-17 and the scope narrowed (see "Scope"). Phases 0a, 1, 2 and 3 are done on this branch (2026-12-21), each change browser-tested on dev with every write blocked or faked. The whole branch was reviewed on 2026-12-22: the save, group and multimodal paths were then also run with real saves on new test objects, and four bugs the review found were fixed. Phase 0b (Reports bugs) is not started.

Found while doing phase 3, not fixed (outside its scope):

- The classic accessibility and facility rows that the modern quay panel embeds have icon buttons with no name.
- Opening the saved stop places, closing them with Esc and then opening the filters throws a page error in MUI's Autocomplete (`inputRef` is null), which the user doesn't see.
  **Written:** 2026-11-29 · **Branch:** `fix/modern-ui-coherent-ux-and-ui-round`, created from the round 3 tip `50213fe1`. **Re-checked:** 2026-12-16 against master `639fa080`.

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
| [03-reports-redesign.md](03-reports-redesign.md) | Inventory of the Reports page, bugs found, and a redesign that takes its look and feel from [Hathor](https://github.com/entur/hathor). Workstreams R0–R-D. **Only its bugs (R0) are in this round;** the redesign is kept as input for a later Reports revamp.             |

## Scope (2026-12-17)

**In this round:** the editors and the map side of the modern UI, plus the Reports **bugs**.

**Moved out, for later:**

- **The Reports redesign** (R-A–R-D and decisions R1–R6). It gets its own branch and PR in a later Reports revamp. [03-reports-redesign.md](03-reports-redesign.md) stays as input for it.
- **Alignment with the wider Entur open-source family** (Linje values, Hathor and enki, R5).
- **The round 3 follow-ups** (#1830, #1831, S-25).

## Roadmap

Each phase can be one or more PRs. Follow the usual git rule: one tested fix per commit. Browser tests run in batches: several fixes are prepared, then tested one by one in a single session, and each is committed after its own test passes.

| Phase                 | Contents                                                                                                                                                                                                                                                                                                        | Branch and PR                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **0a · Editor bugs**  | **W0**: unsaved work lost on a failed save, on deactivate and on version loading; group delete treating a refusal as success; the dead adjacent-site "Attach", and the rest of WB1–WB10. The **Rules of Hooks bug** in `GroupOfStopPlacesMinimizedBar`. The **empty button** in the required-fields dialog.     | This branch, its own PR                     |
| **0b · Reports bugs** | **R0**: B1–B9. The CSV crash, search parity with classic, a notice when results stop at 300, silent errors, the pager count, URL encoding, shared links that don't search, CSV contents, and the area autocomplete debounce. No redesign.                                                                       | A separate branch from `master`, its own PR |
| **1 · Foundations**   | **C1 + C2 + W1**: one dialog shell (`DialogHeader` / `ActionDialog`), a `destructive` confirm, block close while busy, one notice channel replacing the legacy snackbar, results always checked. Agree the **glossary** (C9 / D4).                                                                              | This branch                                 |
| **2 · Editors**       | **C3**: shared editor shell, header and action bar. **W2**: draft guard. **W3 / C4**: removal grammar with pending rows and Restore. **W5**: history replace.                                                                                                                                                   | This branch                                 |
| **3 · Polish**        | **C5**: lists and sections. **C6**: icons and status. **C7**: panel titles and menus. **C10**: accessibility. **W4**, reduced: one map-mode hint chip with Esc (no new Add buttons or group-from-editor, W-D6). **C9**: word changes in all 5 languages. **W6**: remove the unmounted saved-search code (W-D7). | This branch                                 |
| **Close-out**         | Update `ui-design-guidelines` with the contract and grammar. Re-walk every screen. Logged-in pass on the test stop place.                                                                                                                                                                                       |                                             |

## Decisions (answered 2026-12-17)

| #     | Topic                                             | Decision                                                                                                                            | Doc    |
| ----- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------ |
| D1    | Destructive buttons                               | Trigger outlined (warning if reversible, error if not); final confirm contained error. Theme colours only, never hardcoded.         | 01     |
| D3    | Reports in this effort                            | **No.** Only the bugs (phase 0b). The redesign comes later on its own branch.                                                       | 01, 03 |
| D4    | Terminology                                       | As proposed: "Multimodalt stoppested", "stoppested"; verb **Deaktiver**, state **Utløpt**; "Nedlagt" only for permanent termination | 01     |
| D5    | Membership layout                                 | The chips layout (round 3, F-11)                                                                                                    | 01     |
| W-D1  | Staged removals                                   | Pending row + Restore, no confirm (replaces D2)                                                                                     | 02     |
| W-D2  | Immediate writes on a dirty draft                 | Block with "Save or discard first"                                                                                                  | 02     |
| W-D3  | Tags                                              | Stay immediate, marked at the entry point. No Tiamat change for now.                                                                | 02     |
| W-D4  | Merge/move version comment                        | Pre-filled, editable, translated                                                                                                    | 02     |
| W-D5  | Group save comment                                | Only if Tiamat supports it (check the live schema)                                                                                  | 02     |
| W-D6  | Panel "Add" buttons; create group from the editor | **No**, neither                                                                                                                     | 02     |
| W-D7  | Saved searches in modern                          | **Remove** the unmounted code                                                                                                       | 02     |
| R1–R6 | Reports redesign questions                        | **Deferred** to the Reports revamp. Only R4's cap notice is in scope now (B3, phase 0b).                                            | 03     |

## Branch notes

- **Round 3 is in master.** PR #1805 was merged with a merge commit, so `50213fe1` is part of `master` and no rebase is needed. Merge `master` in now and then to stay current; it can't conflict with these docs.
- **References were re-checked on 2026-12-16** against master `639fa080`. All 21 phase 0 bugs (WB1–WB10, B1–B9, the Rules of Hooks bug and the empty button) are still there, and their file:line references still hold (WB1 has moved down one line). Re-check each one before acting on it.

## Method and limits

- **Screens were walked logged out, at desktop width.** Edit-only UI was assessed from code. Tablet and phone widths were not walked.
- **Code audits:** findings carry file:line evidence. Items marked _(verify)_ need a browser check.
- **Hathor** was studied from its public GitHub repository only.
- **This repository is public.** Keep these documents free of tester names, internal report content and anything from private deployment configs.

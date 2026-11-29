# 01 · Coherence assessment

**Status:** working document, written 2026-11-29 from the code at the round 3 tip (`50213fe1`).
**Question:** does the modern UI feel like one application? Theming (palette, fonts per deployment) is out of scope; this is about structure, patterns, icons, words and behaviour.

**How it was assessed:**

- An anonymous, read-only walk through every main screen at desktop width: home, search, filters, map panels, the stop, multimodal and group editors, the quay panel, the marker popup, Reports and the not-found routes.
- Three code audits: actions and dialogs, layout and visuals, and interaction patterns. Each finding was checked against the code; the file:line references below are from that commit.

## Verdict

**The map side already holds together.**

- The header, the map controls, the stop editor and the list rows (quay, parking, child, adjacent site) follow the same rules.
- They share one header row (minHeight 48), `CollapsibleSectionHeader`, the copy-id and centre-map buttons, and one row layout.
- The i18n keys used by modern code exist in both `en.json` and `nb.json`.

**Four things break the one-app feeling:**

1. **The three editors were built by copying each other, and the copies have drifted apart.**
   - The stop, multimodal and group editors each have their own drawer shell, header, action bar and save dialog.
   - On a stop, the title is large and the tab strip has icons. On a multimodal stop or a group, the title is small, there is a single "Information" tab, and an empty band sits at the bottom.
   - Fixes made later in one copy never reached the others.
2. **There are three generations of dialogs and two toast systems.**
   - The group "not found" route still mounts the legacy `GroupErrorDialog` and `Loader`, with a spinner drawn over the dialog.
   - The legacy `SnackbarWrapper` is mounted in `App.tsx`.
   - Destructive confirms are red in some dialogs and blue in others.
   - Saving a group shows "Saved"; saving a stop shows nothing.
3. **The same thing has different icons and different words.**
   - A multimodal stop has three icons, and `Link` means both "multimodal" and "attach".
   - "Expired" is shown four ways.
   - The Discard button says "Forkast", but the confirm texts say "Angre gjenoppretter…".
   - The group's "Fjern" button permanently deletes the group.
4. **Reports looks like a different product.** See [03-reports-redesign.md](03-reports-redesign.md).

## The one-app contract

These are the rules the work below enforces. They belong in the design guidelines once agreed.

1. **One shell per editor kind.** Header, tab strip, scroll area and action bar come from shared components, never from copies.
2. **One dialog anatomy.**
   - A title row with × on the right, then the content, then the actions on the right: Cancel (outlined) and a confirm button labelled with a verb.
   - The destructive confirm is `contained error`.
   - A dialog can't be closed while it is busy.
   - Errors show inline in `DialogErrorAlert`.
3. **One feedback channel.** Every committed write shows a success notice. While a dialog is open, errors show inside it; otherwise they show as a notice.
4. **One icon and one word per concept**, kept in a single icon map and a glossary.
5. **One of each recurring element:** a panel title style (`subtitle1` 600 with an inline ×), a section header, an empty-list message and an expired chip.

## Findings by area

### Editor shell (high)

- **Drawer shell copied three times:** `EditStopPage.tsx:430`, `ParentStopPlaceDrawerContent.tsx:99`, `GroupOfStopPlacesDrawerContent.tsx:80`.
  - The unnamed `65px` collapsed-bar height is copied too.
  - The group drawer has no divider under its tab strip.
- **Headers differ.**
  - The stop has a 32px modality icon and a name that scales with its length (`StopPlaceHeader.tsx:98`).
  - The multimodal stop and the group use a 1.3rem MUI icon and a `subtitle1` title (`ParentStopPlaceHeader.tsx:56`, `GroupOfStopPlacesHeader.tsx:60`).
  - Only the stop has the vertical divider between its actions and the collapse/close buttons.
- **Single-tab strip:** the multimodal stop and the group show a tab strip with one "Information" tab, which adds nothing.
- **Action bars, three near-copies:** `StopPlaceActionBar.tsx`, `ParentStopPlaceActions.tsx`, `GroupOfStopPlacesActions.tsx`.
  - **Discard rule:** the stop and multimodal bars show Discard when `canEdit || isModified`. The group bar shows it only when `canEdit` (`:75`).
  - **Save label:** "Save stop place" vs a bare "Save".
  - **Empty bar:** the stop bar renders nothing when empty; the other two draw an empty band.
  - **Group delete** is labelled "Remove" (`GroupOfStopPlacesActions.tsx:63`).
- **Unsaved markers.**
  - The group dirty dot ignores the "Mark unsaved elements" setting (`GroupOfStopPlacesDrawerContent.tsx:75`, `GroupOfStopPlacesMinimizedBar.tsx:73`).
  - The group fields have no `DirtyLabel`.
  - Boarding positions have no marker at all.
- **Quay panel:** it builds its own tab strip (`QuayPanel.tsx:179`) instead of `EntityTabStrip`, so its tabs get no dirty dots.
- **Quay and parking headers place the id differently:** under the title for quays, in its own column on the right for parking (`ParkingPanel.tsx:119`). The parking's centre-map button centres on the stop, not on the parking (`:146`).
- **Bug:** `GroupOfStopPlacesMinimizedBar.tsx:69-74` returns early before `useMemo`. The multimodal bar was already fixed for this Rules of Hooks violation.
- **Validation:** a whitespace-only name counts as missing in the stop editor, but `!name` lets " " through in the multimodal and group editors.

### Dialogs and feedback (high)

- **`ConfirmDialog` has no colour prop** (`Dialogs/ConfirmDialog.tsx:96`).
  - So these confirms are blue: delete quay, delete parking, discard, delete group, remove member.
  - These are red: terminate, remove child and end tour.
- **Required-fields dialog:** it passes `cancelText=""` (`StopPlaceDialogs.tsx:162`), so it renders an empty outlined button. Its body ends in a colon with nothing after it.
- **Dialogs that break the common anatomy:**
  - The merge and move dialogs have no ×, and their Cancel button has an icon.
  - The two wizards have no × and a text Cancel.
  - `TimetableDialog` has an absolutely positioned ×, and shows errors as red Typography.
  - `CoordinatesDialog` has no Cancel.
  - The stop load-error dialog has no title, and its "Cancel" button should say "Close" (`containers/modern/StopPlace.tsx:119`).
- **Cancel comes in four styles:** outlined secondary, outlined primary, text inherit, and text.
- **Save dialogs:** `SaveDialog` (comment field, "Confirm", blocks close while busy) and `SaveGroupDialog` ("Save", stays closable while busy).
- **Legacy pieces inside modern:**
  - `SnackbarWrapper` (`containers/modern/App.tsx:32`).
  - `GroupErrorDialog` and `Loader` (`containers/modern/GroupOfStopPlaces.tsx:20-21`).
- **Success notice is inconsistent.**
  - Shown after: group save, merge, move quay.
  - Not shown after: stop save, multimodal save, deactivate, delete, group delete.
- **Swallowed errors:** tag add and remove errors are dropped (`useTagsDialog.ts:81,96`).
- **Navigation after save.**
  - A new multimodal stop is opened with a push (`useParentStopPlaceSave.ts:111`), but a new stop with a replace.
  - Every group save pushes a new history entry (`useEditGroupOfStopPlaces.tsx:77`).

### Lists and sections (medium)

- **Group members header is hand-built** (`GroupOfStopPlacesList.tsx:58-96`): an icon-only round "+", the chevron before the add button, and no keyboard support. Every other list uses `CollapsibleSectionHeader`.
- **Boarding positions sub-header:** `px 2 / py 1`, a caption, and no icon (`BoardingPositionsTab.tsx:53`).
- **Detail blocks have different spacing and button order.**
  - Stop: Tags → Alt names → Version → Timetable.
  - Multimodal: Alt names → Tags → Version.
- **Empty lists, three ways:** centred (children, group), left-aligned (boarding positions), or nothing (quays, parking, adjacent sites).
- **IDs:** monospace in some rows, proportional in others.
- **`QuayItem` and `ParkingItem`** are near-identical 122-line files.
- **The parking panel adds and removes rows in two ways:** opening hours vs capacity and cycle storage.
- **Read-only remove buttons:** hidden on quays, parking and children; disabled on group members.

### Icons and status (high)

- **Multimodal stop:** `Link` (header, favourites), `AccountTree` (membership chip, children section, create, popup), `InsertLink` (group member badge). `Link` is also the attach action.
- **Boarding position:** `NearMe` on the quay tab, `Navigation` in the SpeedDial.
- **Tags:** `Label` on the buttons, `LocalOfferOutlined` on the chips.
- **`MyLocation`** means "centre map" in one place and "set centroid" in another (`ParentStopPlaceDetails.tsx:109`).
- **Expired, four ways:**
  - The status banner.
  - An inline warning plus caption in the multimodal editor (`ParentStopPlaceDetails.tsx:75`), on top of the banner, so it shows twice.
  - An `ExpiredWarning` chip, whose `expired` key is missing.
  - Chips without an icon.
- **Modality icon sizes:** 32, 28, 20 and 14 px, and `scale(0.8)`.

### Panel titles and typography (medium)

- **Panel and card titles come in about six styles:**
  - The search result card: `h5`, with an absolutely positioned ×.
  - Favourites: `h6`.
  - The filters card: a raw `<span>`, and a card inside a card.
  - The map control panel: a Box at 1rem 600.
  - The marker popup: `subtitle2` 700 in the primary colour.
  - The tour: `subtitle2` 600.
- **Menu items in three styles** across map layers, map preferences, fare zones and the settings menu.
- **The small uppercase section label** is defined three times, once unused.

### Words (high for two items)

- **"Undo" vs "Discard":**
  - The `undo_changes` button says "Discard" / "Forkast".
  - The confirm texts still say "Undo restores it" / "Angre gjenoppretter".
- **Group delete:** the button says "Remove", but the dialog says "Delete".
- **"Parent stop place" / "Foreldreholdeplass"** in the membership UI, but "multimodal" everywhere else. Norwegian mixes "holdeplass", "stoppested" and "stopp".
- **One state, four words:** deactivate / expired / inactive / terminated ("nedlagt").
- **Generic "Confirm"** where a verb would say what happens.
- **nb slips:** `expires` "Uløper", `parking_expired` "Parking utløpt!", and buttons that mix the infinitive with the imperative.
- **`change_coordinates_cancel`** is reused as a generic Cancel.

### Accessibility (medium)

- **Icon buttons with no name:**
  - `MinimizedBar.tsx:157`
  - `FareZonesPanel.tsx:197`
  - `ReportResultRow.tsx:85`
  - `ReportActionBar.tsx:80`
  - `FilterSection.tsx:68`
- **Unlabelled buttons inside Tooltip-wrapped `<span>`s:** `ChildStopItem.tsx:74`, `AdjacentSiteItem.tsx:68`, `GroupOfStopPlacesList.tsx:81`. The tooltip's label goes to the span, so the button itself has no name.
- **Escape** doesn't close the fare-zone popup (`FareZonesLayer.tsx:137`); marker popups do close on Escape.

### Housekeeping

- **Unused components:** `GroupOfStopPlaces/components/MinimalEditView.tsx`, `ReportPage/components/AdvancedFiltersMenu.tsx`, `StopPlacesDialog`, `ChildrenDialog` (their open setters are only ever called with `false`).
- **Membership trial layouts:** 7 variants in `Shared/Membership/variants/`. Pick one and delete the rest.
- **Two leftover non-black `rgba` colours** in `styles.ts:253/293`.
- **Design guidelines doc** says `tertiary` is safe to use, which contradicts `CLAUDE.md`.

## Decisions needed before coding

| #   | Question                                                                                                             | Recommendation                                                                                                                                                                                                                                                                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Destructive buttons. The guideline says delete is `contained error`, but anything that opens a dialog is `outlined`. | The trigger is outlined: warning for reversible actions such as deactivate, error for irreversible ones. The final confirm inside the dialog is contained error.                                                                                                                                                                |
| D2  | When does a removal ask first?                                                                                       | Superseded by **W-D1** in [02-action-workflows.md](02-action-workflows.md). Recommendation: staged removals never confirm. They leave a pending row with **Restore**, with warnings shown inline. Only irreversible writes confirm, with a red button. Whatever is chosen must apply to every entry point, map popups included. |
| D3  | Reports in this effort?                                                                                              | Yes, as its own workstream. See [03-reports-redesign.md](03-reports-redesign.md).                                                                                                                                                                                                                                               |
| D4  | Terminology.                                                                                                         | "Multimodalt stoppested" everywhere; "stoppested" in nb; the verb is **Deaktiver**, the state is **Utløpt**; "Nedlagt" only for permanent termination. Agree it as a glossary first.                                                                                                                                            |
| D5  | Membership layout.                                                                                                   | Pick one of the seven variants.                                                                                                                                                                                                                                                                                                 |

## Workstreams

Shared building blocks come first, so the migrations after them are mechanical. Sizes: S is under half a day, M is half a day to a day, L is more than a day.

|     | Workstream             | Size | Contents                                                                                                                                                                                                                                                                                                                                          |
| --- | ---------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | Dialog system          | M    | Shared `DialogHeader`. `ConfirmDialog` gets a `destructive` prop, blocks close while busy, and makes Cancel optional. One Cancel style. Move the outlier dialogs onto the shared anatomy. Give the group route the same modern loading and error dialogs as the stop route, plus a page title. One save dialog.                                   |
| C2  | Feedback channel       | S–M  | Generalise `MapNoticeContext` into a modern `NoticeProvider` and drop the legacy `SnackbarWrapper`. Show a success notice after every committed write. Stop swallowing tag errors. Use replace, not push, after create; don't navigate after an update.                                                                                           |
| C3  | Editor shell           | L    | `EditorDrawerShell`, `EntityHeader` (with the stop's name scaling), `EntityActionBar` (one Discard rule, verb labels, nothing rendered when empty). No tab strip when there is only one tab. Group dirty markers. `EntityTabStrip` in the quay panel. Quay/parking header alignment. Fix the hooks bug. The same name validation in every editor. |
| C4  | Removal rules          | S    | Apply D2 / W-D1. This is the same work as W3 in [02-action-workflows.md](02-action-workflows.md). Map popups use the same handlers as the list. Delete the unused dialogs.                                                                                                                                                                        |
| C5  | Lists and sections     | M    | Group list on `CollapsibleSectionHeader`. Boarding-position header and row focus. Detail-block spacing and one button order. `EmptyListMessage`. One id font. A shared row component. Parking row controls. Remove unused code.                                                                                                                   |
| C6  | Icons and status       | S    | `entityIcons.ts` map. A separate centroid icon. The banner plus one `ExpiredChip`. A three-step modality icon size scale.                                                                                                                                                                                                                         |
| C7  | Panel titles and menus | S–M  | A shared `PanelHeader` for the search card, favourites, filters, map panel, popup and tour. One menu-item style. One `SectionLabel`.                                                                                                                                                                                                              |
| C8  | Reports                | L    | See [03-reports-redesign.md](03-reports-redesign.md).                                                                                                                                                                                                                                                                                             |
| C9  | Words                  | S    | Glossary (D4), Undo → Discard, "Delete group", verb buttons, nb fixes, all 5 languages.                                                                                                                                                                                                                                                           |
| C10 | Accessibility          | S    | Tooltip plus `aria-label` on every icon button; Escape on the fare-zone popup.                                                                                                                                                                                                                                                                    |

**Suggested PR batches:** C1 + C2 · C3 + C4 · C5 + C6 + C7 + C10 · C8. C9 can go with any of them once the glossary is approved.

## Limits

- **Logged out only.** The walk could not open edit-only UI: save bar states, tags, SpeedDial actions, and dialogs behind edit buttons. Those were assessed from code only.
- **Desktop only.** Tablet and phone widths were not walked this time.

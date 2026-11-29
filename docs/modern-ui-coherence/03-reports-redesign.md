# 03 · Reports page redesign

**Status:** working document (inquiry), written 2026-11-29 from the round 3 tip (`50213fe1`). Nothing here is built yet.
**Goal:** Reports should feel like part of the same application, and work better for the jobs people do on it. We take inspiration from **Hathor** ([entur/hathor](https://github.com/entur/hathor), the UI for the Sobek vehicle registry).

## 1. Why Hathor fits

- **Same stack as Abzu:** React 19, MUI 9.5, react-router 7. Its patterns can be copied almost one to one; no other component library is involved.
- **Linje as the spec.** Hathor uses Entur's design system **Linje** as the specification and maps it onto MUI themes rather than using the `@entur/*` packages. Its `.claude/skills/linje-on-mui/` holds the Linje-to-MUI mapping with values.
- **One family.** Hathor is being aligned with **enki** (the NPlan frontend) so Entur's tools "read as one family", and it names Abzu as enki's sibling. Following the same direction on Reports is a step towards that family look.
- **Same theming mechanism.** Hathor's theming copies Abzu's: `themeConfigs: string[]`, where the first entry is the default.

## 2. Today's page in short

```
┌ AppBar: logo · [ query ................ Search ] · login · language · help · settings ┐
├ tabs: Map | Reports                                          Switch to classic UI ┤
├ [≡ badge] [Columns for stop place] [Columns for quays]              26 Stop places ┤
│ Toggle filters ×  │            Showing 20 of 26                                    │
│ FILTER BY MODALITY│ Name | Modality | Id | County | Municipality | Parking | Tags ▾ │
│ FILTER BY AREA    │ (striped primary rows, red row = conflict, red ✕ = no parking) │
│ FILTER BY TAGS    │                                                                │
│ GENERAL FILTERS … │                                                                │
│ ADMIN FILTERS …   │                                                                │
├ Page: 1 2                                               (primary.dark bar) Export… ┤
```

### What is good, and should be kept

- **Shareable URL state:** filters are written to the URL after a search.
- **A confirm before an unfiltered, whole-registry search.**
- **The Reports tab remembers the last report.**
- **A full set of data-quality filters:**
  - Area: municipality, county and country.
  - Tags.
  - Has parking.
  - Without coordinates.
  - Duplicate imported IDs.
  - Nearby similar names.
  - Expired, future and terminated stops.
- **Column choice for stop places and for quays.**
- **CSV export of all results**, not just the current page.

### What makes it feel like another product

- **The header search changes behaviour on this route.** It becomes a field with a "Search" button that only searches on Enter or click. On every other route the same field is an autocomplete.
- **The filter panel is a second filter UI.** It covers the same modality and area filters as the map search filters, with different looks. Its title "Toggle filters" is an action label, and its section labels are uppercase with leftover ellipses ("GENERAL FILTERS …").
- **The table:**
  - It is built from div rows, with every column the same width.
  - Rows are striped in the primary colour.
  - The header scrolls away with the rows.
  - "No parking" and "no shelter" are a red error ✕, so ordinary rows look broken.
  - A row turns red when one of its quays shares an imported ID, and nothing explains why.
  - The orange tag chip has white uppercase 12px text, which is unreadable.
- **The footer** is a `primary.dark` bar holding page numbers you can't reach by keyboard, plus a contained "Export…" button.
- **Cells are still legacy code.** They are drawn by legacy JSX (`models/columnTransformers.jsx`): class components and hardcoded hex colours that disappear in dark themes. This breaks the no-legacy-in-modern rule.

### Bugs found during the inventory

These should be fixed whatever happens to the redesign. Some are worth a small PR before it.

| #   | Bug                                                                                                                                                                                                                                                | Evidence                                                                                    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| B1  | **CSV export crashes** when Position is ticked (it is by default for quays) and any stop or quay has no location. The CSV transformers inherit the JSX `position`, which needs `formatMessage`, but `jsonArrayToCSV` calls them with the row only. | `models/columnTransformers.jsx:167,373` (inherited at `:255,:392`), `utils/CSVHelper.js:26` |
| B2  | **The modern search finds less than the classic one.** It doesn't send `withQuayPublicAndPrivateCodes: true`, so quay public and private codes are not searched.                                                                                   | Classic: `containers/ReportPage.jsx:257`. Modern: `useReportSearch.ts`                      |
| B3  | **Results are capped at 300 without telling the user.** Parents expand into children, so the row count can pass 300 too.                                                                                                                           | `graphql/Tiamat/queries.js:477` (`size: 300`)                                               |
| B4  | **Errors are silent.** If the parking follow-up query fails, the spinner spins forever (the rejection is unhandled).                                                                                                                               | `useReportSearch.ts:112-124`                                                                |
| B5  | **"Showing 20 of N" is wrong on the last page.** The count also treats a parent and its children as separate stops.                                                                                                                                | `ReportResultsTable.tsx:55-59`, `modelUtils/mapToClient.js:422`                             |
| B6  | **An `&` or `#` in the query breaks a shared URL** (`encodeURI` instead of `encodeURIComponent`).                                                                                                                                                  | `utils/reportQueryString.ts`                                                                |
| B7  | **A shared URL fills in the filters but doesn't run the search.**                                                                                                                                                                                  | `containers/modern/ReportPage.tsx:34-55`                                                    |
| B8  | **CSV contents:** false booleans export as `""`, the header row uses untranslated ids (`muncipality`, a typo), and the quay wheelchair default is spelled `"UKNOWN"`.                                                                              | `utils/CSVHelper.js:21,30`, `columnTransformers.jsx:272`                                    |
| B9  | **The area autocomplete queries on every keystroke** (no debounce).                                                                                                                                                                                | `useTopographicPlaceSearch.ts`                                                              |

## 3. Jobs this page does

These come from the features it has. Confirm them with users before building.

1. **Data-quality audits.** Stops without coordinates; quays sharing an imported ID (after an import or merge); nearby stops with similar names (merge candidates); a missing or "other" modality.
2. **Area inventories.** All stops in a municipality, county or country, filtered by mode, exported as CSV.
3. **Facility and accessibility surveys.** Parking, wheelchair and step-free access, shelters, waiting rooms, WCs and signs, at stop and quay level.
4. **Tag work queues.** Stops with a given tag, or with any tag; the comments show in tag tooltips.
5. **Lifecycle review.** Expired, future and terminated stops, and upcoming expiries.
6. **Look up and jump.** Find a stop, copy its ID, open it in the editor, and come back to the same list.

## 4. Proposed design

```
┌ AppBar (unchanged; the header search keeps its normal behaviour)                  ┐
├ tabs: Map | Reports                                                               ┤
│ Reports                                                        [Export ▾]        │
│ 26 stop places · Oslo · Bus, Tram                                                 │
│ ┌ [Oslo ×][Bus ×][+1]  search name, id or quay code… ⌕ [≡ 3] ┐ [Columns] [Density] │
│ │ Quick filters: (Without coordinates) (Duplicate imported IDs) (Similar nearby) (With tags) │
│ ┌──────────────────────────────────────────────────────────────────────────────┐ │
│ │ Name ▲            Modality      Id        Municipality  Parking   Tags   ⌄   │ │ ← sticky
│ │ Oslo S            ⛴ Ferry  …    59872     Oslo          🅿 2       –      ⌄   │ │
│ │ ⚠ Duplicate imported ID (2 quays)                                             │ │
│ └──────────────────────────────────────────────────────────────────────────────┘ │
│ Showing rows 1–20 of 26        Rows per page [20 ▾]          ‹ 1 2 ›              │
```

### 4.1 Page frame (from Hathor `PageShell`, `CollectionShell`)

- **Title row.** `h1` in `h5` style ("Reports"), with a muted subtitle: count · area · modes. Page actions sit on the right; Export lives there.
- **Fixed-height column.** The page is a fixed-height flex column: the title, toolbar and pager stay put, and only the table body scrolls under a **sticky header**.
- **Full width,** with `px 2–3`.
- **No `primary.dark` footer bar.** The pager sits on `background.paper`, like the editor footers.

### 4.2 Toolbar (from Hathor `CollectionToolbar` + `QueryField`)

- **One query field** in the page, not in the AppBar. It searches name, id and quay codes (this fixes B2).
  - Active filters show as **removable chips inside the field**: at most 2, then "+N".
  - A **filter button with a count badge** sits at its end.
  - Backspace in an empty field removes the last chip.
  - Search runs on Enter. The "search the whole registry?" confirm stays.
- **The header search keeps its map behaviour on `/reports`.** Picking a stop opens it on the map. This removes the "same field, different behaviour" problem.
- **One Columns menu** with two groups, Stop place and Quay, replacing the two buttons. The last visible column can't be hidden. Choices are remembered per user in localStorage.
- **Density** toggle: compact / standard.
- **Quick filters** for the audit jobs: Without coordinates · Duplicate imported IDs · Similar names nearby · With tags · Show expired/future. These are toggle chips that also appear in the panel. They turn the "Admin filters …" checkboxes into one-click entry points.

### 4.3 Filters (from Hathor `FilterPanel`)

- **A Popover of about 320 px** (a Drawer on phones) with sections:
  - Modality: icon **plus text** options. The current icons have `alt=""` and no label.
  - Area: debounced (fixes B9).
  - Tags.
  - Parking.
  - Validity.
  - Data quality.
- **Shared with the map search.** Modality and area use the same components as the map search filters, so the app has one filter UI.
- **Labels:** sentence case, no uppercase labels, no ellipses.

### 4.4 Table

- **A semantic, sortable table:**
  - `role=table` and column headers, so screen readers can navigate it.
  - Sortable headers (`TableSortLabel`).
  - Sensible column widths: name wide, id compact.
  - Theme-level row hover and a focus ring instead of striping.
- **Name cell:** the stop name is the link that opens it, plus a type line ("Multimodal", "Part of Oslo S"). Validity shows as text (Expired / Expires 12.03.2027) in `text.secondary`, not coloured text.
- **Id cell:** compact local part (`59872`) with the full id on hover and a copy button, as in Hathor's `NetexId` cells.
- **Modality:** icon plus label.
- **Booleans and equipment:** ✓ (`success`) / ✗ (`text.disabled`) / "–" for unknown, plus a tooltip with text. Colour is never the only signal.
- **Parking:** the count, with P&R and bike icons, or "–". Never a red ✕.
- **Tags:** the modern `TagChip`.
- **Duplicate imported IDs:** a warning chip on the row ("Duplicate imported ID · 2 quays") that explains itself, plus a highlight on the quay rows in the expansion. No red row background.
- **Quay expansion:** a `Collapse` row, kept. The expand button gets an accessible name.
- **Focus return** (from Hathor `useFocusEditId`): opening a stop and pressing Back lands on the same page and row.

### 4.5 Pager and states (from Hathor `CollectionPager`, `BodyState`)

- **Pager:** "Showing rows 1–20 of 26" (fixes B5), rows per page 20/50/100, and keyboard-reachable page buttons with ellipses. An SR-only `role="status"` announces the new count.
- **Before the first search:** a short explanation plus the quick filters, instead of "Showing 0 of 0" over an empty header.
- **Loading:** a `LinearProgress` above the table, with the old rows dimmed.
- **Error:** an `Alert` with Retry (fixes B4).
- **Cap reached:** an info `Alert` ("Showing the first 300 stop places, so narrow the search"). This fixes B3 until the server can page.
- **Opening a shared link** with criteria runs the search (fixes B7).

### 4.6 Export

- **An outlined "Export" menu button** in the title row: "Stop places (CSV)" and "Quays (CSV)".
- **Translated header row,** booleans as true/false, and `formatMessage` passed in (fixes B1, B8).
- **Rewrite the cell renderers and CSV formatters in modern TS** under `ReportPage/columns/`, so the page no longer imports `models/columnTransformers.jsx` or the legacy `StopPlaceLink`, `TagTray` and `ModalityIconTray`.

## 5. What not to copy from Hathor

- **Hex constants in theme code.** Hathor keeps Linje values such as `#f2f5f7` and `#d9ddf2` in `createThemeFromConfig.ts`. Abzu's rule is theme tokens only, defined in every `public/theme/*.json`. Use `action.hover` and `action.selected`, or add tokens to all theme files.
- **Hathor's shell.** Its 64 px navy header and always-open side navigation don't apply: Abzu's shell is built around the persistent map.
- **Client-side search over all rows.** Reports searches on the server; only the presentation transfers.
- **Filters kept per visit.** Keep Abzu's URL sync.
- **The Cards view and the Linje 48 px filled fields.** If those are wanted, adopt them app-wide as a separate decision, not on Reports alone.

## 6. Decisions needed

| #   | Question                                                                                                  | Recommendation                                                                                                                                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | Should the header search keep its map behaviour on `/reports`, with the report query moved into the page? | Yes. One field, one behaviour.                                                                                                                                                                                                                                                                             |
| R2  | Table technology: MUI `Table` or `@mui/x-data-grid` (what Hathor uses)?                                   | **MUI `Table`.** DataGrid is a new dependency (the lockfile is fragile on this repo). Its expandable detail rows, which quay expansion needs, are a **Pro** feature, and the community edition caps pages at 100 rows. Hathor uses DataGrid only as a display layer anyway; the look transfers to `Table`. |
| R3  | Filters as a Popover with chips in the query field, or keep the side panel?                               | Popover plus chips plus quick filters. The side panel takes 288 px from a wide table, and most audit jobs need one or two filters.                                                                                                                                                                         |
| R4  | Server paging?                                                                                            | Ask Tiamat whether `stopPlace` supports `page`/`size` beyond the fixed 300. Until then, keep client paging and show the cap notice.                                                                                                                                                                        |
| R5  | Adopt Linje values (field style, radius, row hover tint) app-wide, so Abzu matches Hathor and enki?       | Treat this as a theme-level question, separate from this redesign. Note it here and decide it with the Hathor/enki teams.                                                                                                                                                                                  |
| R6  | Slimmer report query?                                                                                     | Yes, a dedicated slim fragment. The current one overfetches the full quay, alternative names, local services and key-values.                                                                                                                                                                               |

## 7. Suggested order

1. **R0: bug PR** (small, no redesign): B1, B2, B4, B5, B6, B7, B8, B9, and the cap notice for B3.
2. **R-A: modern cell renderers and CSV formatters** (`ReportPage/columns/`). This removes the legacy imports, and the table can still look the same.
3. **R-B: page frame, toolbar, filter Popover** shared with the map search, quick filters, and the header search back to normal.
4. **R-C: semantic table, pager, states, focus return.**
5. **R-D: export menu and remembered column choices.**

Each step can be shipped on its own, and the page works after each one.

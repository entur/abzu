# Modern search

The search field in the modern header (`Header/components/HeaderSearch.tsx`) is built from the pieces in this folder:

- `hooks/useSearchBox.tsx`: search state and handlers (text search, modality and place filters, the expired toggle, opening a result). It reads and writes Redux; it takes no props.
- `components/SearchInput.tsx`: the autocomplete field.
- `components/SearchMenuItem.tsx` and `SearchResultRow.tsx`: one search result in the dropdown.
- `components/FilterSection.tsx`: the filters card in the dropdown (`Header/components/SearchDropdownContent.tsx`).
- `components/FavoriteStopPlaces/`: saved stop places, opened from the bookmark button.

Saved searches are not part of the modern UI.

# Glossary: one word per concept

**Status:** agreed through D4 (2026-12-17), applied to all five language files in phase 3 (C9). This page lists the English and Norwegian (nb) terms; the other languages follow the same concepts. Finnish has no separate word for multimodal and uses "pääpysäkkialue" throughout. Swedish and Finnish have one verb for both Remove and Delete.

**Rule:** a concept has one word, and that word is used for the concept everywhere: buttons, titles, confirms, notices and empty states. The words in the "Not" column don't appear in the modern UI.

## Things

| Concept                                     | English               | Norwegian (nb)         | Not                                                                   |
| ------------------------------------------- | --------------------- | ---------------------- | --------------------------------------------------------------------- |
| A stop place                                | stop place            | stoppested             | "holdeplass", "stopp", "stop" on its own                              |
| A stop place that groups others             | multimodal stop place | multimodalt stoppested | "parent stop place", "foreldreholdeplass"; "MM" only as an icon label |
| A stop place inside a multimodal stop place | child                 | barn                   | "member" (that word is for groups)                                    |
| A named set of stop places                  | group of stop places  | stoppestedsgruppe      | "group" on its own in titles                                          |
| A stop place in a group                     | member                | medlem                 | "child"                                                               |
| A link between two children                 | adjacent stop place   | tilstøtende stoppested |                                                                       |
| The boarding place of a stop place          | quay                  | quay                   | "plattform", "kai"                                                    |

## States

| Concept                                         | English                | Norwegian (nb)     | Not                                         |
| ----------------------------------------------- | ---------------------- | ------------------ | ------------------------------------------- |
| Valid now                                       | active                 | aktiv              |                                             |
| No longer valid, but can be made valid again    | expired                | utløpt             | "inactive", "terminated", "nedlagt"         |
| Ended for good (deactivated with "permanently") | permanently terminated | nedlagt            | any word for a stop that can be reactivated |
| A version that isn't the current one            | older version          | eldre versjon      | "historic", "previous"                      |
| Changed in the editor, not saved yet            | unsaved changes        | ulagrede endringer | "modifications"                             |

## Actions (button labels are verbs)

| Action                                      | English    | Norwegian (nb) | Not                                   |
| ------------------------------------------- | ---------- | -------------- | ------------------------------------- |
| End a stop place's validity (can be undone) | Deactivate | Deaktiver      | "Terminate", "Avslutt"                |
| Make an expired stop place valid again      | Activate   | Aktiver        |                                       |
| Remove for good on the server               | Delete     | Slett          | "Remove" for a server delete          |
| Take something out of the draft (staged)    | Remove     | Fjern          | "Delete" for a staged removal         |
| Throw away unsaved changes                  | Discard    | Forkast        | "Undo", "Angre", "Cancel changes"     |
| Bring back a staged removal                 | Restore    | Gjenopprett    | "Undo"                                |
| Write the draft to the server               | Save       | Lagre          | "Confirm" on a save                   |
| Close a dialog without doing anything       | Cancel     | Avbryt         | "Close" when the dialog has an action |
| Close a dialog that only informs            | Close      | Lukk           | "OK", "Cancel"                        |
| Combine two quays or stop places            | Merge      | Flett          | "Join", "Slå sammen"                  |
| Move quays to another stop place            | Move       | Flytt          |                                       |
| Link a child to a multimodal stop place     | Attach     | Koble til      | "Add" when it means link              |
| Unlink a child                              | Detach     | Koble fra      | "Remove" when it means unlink         |
| Link two children as adjacent stop places   | Connect    | Knytt sammen   |                                       |
| Unlink two adjacent stop places             | Disconnect | Koble fra      | "Remove" when it means unlink         |

## Confirm buttons

A confirm button says what will happen: "Delete group", "Deactivate", "Merge quays", "Save". It never says "Confirm" or "OK". Phase 3 (C9) relabelled the last generic confirms.

## Norwegian fixes (applied in phase 3)

- `expires`: "Uløper" becomes "Utløper".
- `parking_expired`: "Parking utløpt!" becomes "Parkering utløpt".
- `parent_stop_place`: "Foreldreholdeplass" becomes "Multimodalt stoppested".
- Buttons use the imperative ("Lagre", "Slett"), not the infinitive ("Å lagre").

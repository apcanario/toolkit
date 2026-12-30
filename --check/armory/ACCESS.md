# What was tested

"yes": a test holds it, in all looks. "no": no test holds it, or nobody looked. "partly": a test holds some of it, or in some looks. "not needed": the part has nothing of this kind. The tests are in `ui/tests/` and `ui/` of [the source](https://github.com/apcanario/toolkit/tree/main/ui), and the name of each one is in `ui/docs/data/access.json`.

- **contrast**: Words 4.5:1, or 3:1 when they are large; a mark, the edge of a field 3:1
- **focus**: A mark of the focus that is seen: 3:1
- **size**: A place for a finger of 44 by 44 px or more
- **motion**: With less motion nothing goes from place to place
- **keys**: Each key of the contract does what the contract says
- **wcag**: WCAG 2.2 A and AA, the rules that a machine can read (axe)
- **person**: A person with a screen reader has tried it

Not tested in any part: a real phone, right to left, Firefox, large text of the system, forced colours.

| Part | contrast | focus | size | motion | keys | wcag | person |
|---|---|---|---|---|---|---|---|
| act-on-many | partly | partly | partly | partly | partly | partly | **no** |
| alert | yes | not needed | not needed | yes | not needed | yes | **no** |
| any-colour | partly | partly | partly | partly | partly | partly | **no** |
| app-message | partly | partly | partly | partly | partly | partly | **no** |
| at-name | partly | partly | partly | partly | partly | partly | **no** |
| breadcrumbs | partly | partly | partly | partly | yes | partly | **no** |
| button-group | partly | partly | partly | partly | yes | partly | **no** |
| button | yes | yes | yes | yes | yes | yes | **no** |
| card | yes | not needed | not needed | yes | not needed | yes | **no** |
| cells-to-edit | partly | partly | partly | partly | partly | partly | **no** |
| chart | partly | partly | partly | partly | yes | partly | **no** |
| checkbox | yes | yes | yes | yes | **no** | yes | **no** |
| choice | yes | yes | yes | yes | partly | yes | **no** |
| combobox | partly | partly | partly | partly | partly | partly | **no** |
| commands | partly | partly | partly | partly | partly | partly | **no** |
| comments | partly | partly | partly | partly | yes | partly | **no** |
| compare | partly | partly | partly | partly | partly | partly | **no** |
| contents | yes | yes | yes | yes | **no** | yes | **no** |
| continue | yes | yes | yes | yes | **no** | yes | **no** |
| copy | yes | yes | yes | yes | yes | yes | **no** |
| count | partly | partly | partly | partly | not needed | partly | **no** |
| cut-words | partly | partly | partly | partly | yes | partly | **no** |
| danger | yes | yes | yes | yes | not needed | yes | **no** |
| date-range | partly | partly | partly | partly | yes | partly | **no** |
| date | partly | partly | partly | partly | yes | partly | **no** |
| dialog | partly | partly | partly | partly | partly | partly | **no** |
| disclosure | yes | yes | yes | yes | yes | yes | **no** |
| doors | partly | partly | partly | partly | partly | partly | **no** |
| drawer | yes | yes | yes | yes | yes | yes | **no** |
| edit-in-place | partly | partly | partly | partly | partly | partly | **no** |
| edit-list | yes | yes | yes | yes | partly | **no** | **no** |
| error-page | partly | partly | partly | partly | partly | partly | **no** |
| field-extras | partly | partly | partly | partly | yes | partly | **no** |
| field | yes | yes | yes | yes | not needed | yes | **no** |
| file-preview | partly | partly | partly | partly | yes | partly | **no** |
| filter-rules | partly | partly | partly | partly | partly | partly | **no** |
| fit | yes | yes | yes | yes | not needed | **no** | **no** |
| floating-button | partly | partly | partly | partly | yes | partly | **no** |
| foot-bar | partly | partly | partly | partly | yes | partly | **no** |
| form-steps | partly | partly | partly | partly | partly | partly | **no** |
| form | partly | partly | partly | partly | yes | partly | **no** |
| gallery | yes | yes | yes | yes | yes | yes | **no** |
| grey-forms | partly | not needed | not needed | partly | not needed | partly | **no** |
| grouped-list | yes | yes | yes | yes | partly | **no** | **no** |
| handles | partly | partly | partly | partly | partly | partly | **no** |
| help-button | partly | partly | partly | partly | yes | partly | **no** |
| hidden-controls | yes | yes | yes | yes | partly | **no** | **no** |
| history | partly | partly | partly | partly | partly | partly | **no** |
| huge-table | partly | partly | partly | partly | yes | partly | **no** |
| large-number | partly | partly | partly | partly | yes | partly | **no** |
| large-picture | partly | partly | partly | partly | partly | partly | **no** |
| link | yes | yes | yes | yes | **no** | yes | **no** |
| list-to-select | partly | partly | partly | partly | yes | partly | **no** |
| long-press | yes | yes | yes | yes | yes | **no** | **no** |
| machine-mark | partly | partly | partly | partly | partly | partly | **no** |
| many-tabs | partly | partly | partly | partly | partly | partly | **no** |
| menu-bar | partly | partly | partly | partly | yes | partly | **no** |
| menu | partly | partly | partly | partly | yes | partly | **no** |
| message-to-close | partly | partly | partly | partly | partly | partly | **no** |
| month | partly | partly | partly | partly | yes | partly | **no** |
| move-by-hand | partly | partly | partly | partly | yes | partly | **no** |
| multiselect | partly | partly | partly | partly | partly | partly | **no** |
| nothing-here | partly | partly | partly | partly | not needed | partly | **no** |
| number-field | partly | partly | partly | partly | yes | partly | **no** |
| old-notes | partly | partly | partly | partly | yes | partly | **no** |
| one-time-code | partly | partly | partly | partly | yes | partly | **no** |
| code-block | partly | partly | partly | partly | yes | partly | **no** |
| open-rows | partly | partly | partly | partly | yes | partly | **no** |
| own-columns | partly | partly | partly | partly | partly | partly | **no** |
| page-head | partly | partly | partly | partly | yes | partly | **no** |
| page-strip | partly | partly | partly | partly | partly | partly | **no** |
| pager | yes | yes | yes | yes | partly | yes | **no** |
| pagination | partly | partly | partly | partly | yes | partly | **no** |
| person | partly | partly | partly | partly | not needed | partly | **no** |
| pick-in-levels | partly | partly | partly | partly | partly | partly | **no** |
| pick-rows | partly | partly | partly | partly | yes | partly | **no** |
| picture-row | partly | partly | partly | partly | partly | partly | **no** |
| plan | partly | partly | partly | partly | yes | partly | **no** |
| popover | partly | partly | partly | partly | partly | partly | **no** |
| product-menu | partly | partly | partly | partly | partly | partly | **no** |
| progress | partly | not needed | not needed | partly | not needed | partly | **no** |
| qr-code | partly | partly | partly | partly | yes | partly | **no** |
| questions | yes | yes | yes | yes | yes | yes | **no** |
| radio | yes | yes | yes | yes | yes | yes | **no** |
| range-slider | partly | partly | partly | partly | yes | partly | **no** |
| reader | yes | yes | yes | yes | not needed | yes | **no** |
| record-facts | partly | partly | partly | partly | not needed | partly | **no** |
| right-click | partly | partly | partly | partly | partly | partly | **no** |
| row | yes | not needed | not needed | yes | not needed | yes | **no** |
| search | yes | yes | yes | yes | partly | yes | **no** |
| select | yes | yes | yes | yes | not needed | yes | **no** |
| several-notes | partly | partly | partly | partly | yes | partly | **no** |
| sheet | yes | yes | yes | yes | yes | yes | **no** |
| side-nav | partly | partly | partly | partly | yes | partly | **no** |
| side-panel | partly | partly | partly | partly | partly | partly | **no** |
| signature | partly | partly | partly | partly | partly | partly | **no** |
| skip-link | partly | partly | partly | partly | yes | partly | **no** |
| slider | yes | yes | yes | yes | not needed | yes | **no** |
| small-question | partly | partly | partly | partly | yes | partly | **no** |
| split-button | partly | partly | partly | partly | yes | partly | **no** |
| stage | partly | partly | partly | partly | partly | partly | **no** |
| stars | partly | partly | partly | partly | yes | partly | **no** |
| state | partly | partly | partly | partly | not needed | partly | **no** |
| switch-field | partly | partly | partly | partly | yes | partly | **no** |
| switch | yes | yes | yes | yes | yes | yes | **no** |
| table-bar | partly | partly | partly | partly | partly | partly | **no** |
| table-in-levels | partly | partly | partly | partly | partly | partly | **no** |
| table | yes | yes | yes | yes | **no** | yes | **no** |
| tabs | yes | yes | yes | yes | yes | yes | **no** |
| tag-field | partly | partly | partly | partly | partly | partly | **no** |
| tag | partly | partly | partly | partly | partly | partly | **no** |
| text-editor | partly | partly | partly | partly | partly | partly | **no** |
| theme | yes | yes | yes | yes | yes | yes | **no** |
| tick-row | yes | yes | yes | yes | not needed | **no** | **no** |
| tiles | yes | yes | yes | yes | partly | yes | **no** |
| time-field | partly | partly | partly | partly | yes | partly | **no** |
| toast | yes | yes | yes | yes | yes | yes | **no** |
| toolbar | partly | partly | partly | partly | partly | partly | **no** |
| tooltip | partly | not needed | not needed | partly | yes | partly | **no** |
| top-bar | partly | partly | partly | partly | yes | partly | **no** |
| tour | partly | partly | partly | partly | yes | partly | **no** |
| tree | partly | partly | partly | partly | yes | partly | **no** |
| two-lists | partly | partly | partly | partly | yes | partly | **no** |
| two-panes | partly | partly | partly | partly | yes | partly | **no** |
| undo | partly | partly | partly | partly | partly | partly | **no** |
| upload | partly | partly | partly | partly | yes | partly | **no** |
| used-space | partly | partly | partly | partly | yes | partly | **no** |
| waiting | partly | not needed | not needed | partly | not needed | partly | **no** |
| wide | yes | yes | not needed | yes | **no** | yes | **no** |
| work-table | partly | partly | partly | partly | partly | partly | **no** |
| bands | yes | yes | yes | yes | partly | **no** | **no** |
| bloom | partly | partly | yes | **no** | partly | yes | **no** |
| breath-ring | yes | yes | yes | yes | not needed | **no** | **no** |
| cited-answer | partly | partly | yes | **no** | yes | yes | **no** |
| dial | partly | partly | yes | yes | partly | yes | **no** |
| facets | partly | partly | yes | **no** | partly | yes | **no** |
| film | partly | partly | yes | **no** | **no** | yes | **no** |
| filter-rail | partly | **no** | yes | **no** | partly | yes | **no** |
| find-all | partly | partly | yes | **no** | partly | yes | **no** |
| glossary | partly | partly | yes | **no** | partly | yes | **no** |
| handpan | partly | partly | yes | yes | yes | yes | **no** |
| ladder | partly | **no** | yes | **no** | partly | yes | **no** |
| language | partly | partly | yes | **no** | partly | yes | **no** |
| line-in-place | partly | partly | yes | **no** | partly | yes | **no** |
| meter | partly | not needed | not needed | yes | not needed | yes | **no** |
| picked-card | partly | **no** | yes | **no** | partly | yes | **no** |
| picture-dictionary | partly | partly | yes | **no** | partly | yes | **no** |
| queued-switch | partly | **no** | yes | yes | partly | yes | **no** |
| radar | partly | partly | yes | yes | yes | yes | **no** |
| role-rows | partly | **no** | yes | **no** | **no** | yes | **no** |
| scenes | **no** | not needed | not needed | **no** | not needed | **no** | **no** |
| sphere-swap | partly | **no** | yes | yes | partly | yes | **no** |
| sphere | partly | partly | yes | yes | partly | yes | **no** |
| step-grid | partly | partly | yes | yes | yes | yes | **no** |
| strip | partly | not needed | not needed | **no** | not needed | yes | **no** |
| task-cards | partly | **no** | yes | **no** | yes | yes | **no** |
| thread | partly | partly | yes | yes | partly | yes | **no** |
| touch-pad | partly | partly | partly | yes | partly | yes | **no** |
| trail-reader | partly | partly | yes | **no** | partly | yes | **no** |
| work-steps | partly | partly | yes | **no** | partly | yes | **no** |

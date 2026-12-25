# DS-GROUPS: the parts in groups by purpose

**Finding.** No system has a group for the app that a part comes from. Those with groups sort by what a person does with the part, and five kinds come back in most of them: input, navigation, layout, data, feedback. So a dial stands beside the slider, and a group "Music" is left for what one plays.

Read on 2026-12-25, each at its own address:

| System | Its groups |
|---|---|
| [Material 3](https://m3.material.io/components) | Buttons; Date & time pickers; Loading & progress; Navigation; Sheets; and 19 under "All other components" |
| [Shopify Polaris](https://shopify.dev/docs/api/app-home/web-components) | Actions; Analytics; Feedback and status indicators; Forms; Layout and structure; Media and visuals; Overlays; Typography and content |
| [Atlassian](https://atlassian.design/components) | Forms and inputs; Images and icons; Labels; Layout and structure; Loading; Messaging; Navigation; Overlays and layering; Status indicators; Text and data display; Primitives; Libraries |
| [Ant Design](https://ant.design/components/overview/) | General; Layout; Navigation; Data Entry; Data Display; Feedback; Other |
| [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/components) | Content; Layout and organization; Menus and actions; Navigation and search; Presentation; Selection and input; Status; System experiences |
| [IBM Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/overview/components), [Adobe Spectrum](https://spectrum.adobe.com/), [Fluent 2](https://fluent2.microsoft.design/components/web/react), [GOV.UK](https://design-system.service.gov.uk/components/) | None: one list from A to Z, at the left in Carbon and Spectrum. Carbon has [patterns](https://www.carbondesignsystem.com/building-blocks/core/patterns/overview) beside its components; GOV.UK groups its [patterns](https://design-system.service.gov.uk/patterns/) by the need |

**Our groups, 66 parts:** Actions 4, Inputs and selection 15, Navigation 7, Layout and overlays 8, Lists and data 11, Feedback and status 6, Reading and media 8, Music 7. Inside a group: the alphabet, in each place.

**What the sources changed in the first draft:** Ladder went from lists to feedback (it is a progress tracker), Task cards from reading to lists, "Containers" became "Layout" (four systems say so, none says containers), "Learning" became "Media". Carbon came last and changed nothing: it has no groups to agree with. **Where the systems do not agree** (search, tabs, link, sheet, card, drawer) the table names both sides, the one that we follow first.

In the last column: the same kind of part, and its group there. The pairing is a judgement. Empty: none of them has a near kind, and the purpose decides.

| Part | Group | Where the systems have it |
|---|---|---|
| Button | Actions | HIG: Menus and actions; Material: Buttons; Polaris: Actions. Atlassian: Forms and inputs; Ant: General |
| Copy | Actions |  |
| Danger | Actions | as button; in Atlassian and Ant a variant of it |
| Long press | Actions | Context menus, HIG: Menus and actions |
| Checkbox | Inputs and selection | Polaris: Forms; Atlassian: Forms and inputs; Ant: Data Entry |
| Choice | Inputs and selection | Segmented controls, HIG: Selection and input. Material: Buttons; Ant: Data Display |
| Dial | Inputs and selection | as slider: one amount in a range |
| Facets | Inputs and selection |  |
| Field | Inputs and selection | HIG: Selection and input; Polaris: Forms; Atlassian: Forms and inputs; Ant: Data Entry |
| Filter rail | Inputs and selection |  |
| Find all | Inputs and selection | as search |
| Language | Inputs and selection | GOV.UK has Language navigation, in a flat list |
| Queued switch | Inputs and selection | as switch |
| Radio | Inputs and selection | Atlassian: Forms and inputs; Ant: Data Entry; Polaris (Choice list): Forms |
| Search | Inputs and selection | Polaris: Forms. HIG: Navigation and search |
| Select | Inputs and selection | Polaris: Forms; Atlassian: Forms and inputs; Ant: Data Entry; HIG (Pickers): Selection and input |
| Slider | Inputs and selection | HIG: Selection and input; Atlassian (Range): Forms and inputs; Ant: Data Entry |
| Switch | Inputs and selection | HIG (Toggles): Selection and input; Polaris: Forms; Atlassian (Toggle): Forms and inputs; Ant: Data Entry |
| Theme | Inputs and selection | as switch |
| Contents | Navigation | Ant (Anchor): Navigation |
| Continue | Navigation |  |
| Drawer | Navigation | Material (Navigation drawer): Navigation; HIG (Sidebars): Navigation and search. Atlassian: Overlays and layering; Ant: Feedback |
| Link | Navigation | Atlassian: Navigation. Polaris: Actions |
| Pager | Navigation | Atlassian, Ant (Pagination): Navigation. HIG (Page controls): Presentation |
| Tabs | Navigation | Atlassian, Ant: Navigation. HIG (Tab views): Layout and organization |
| Trail reader | Navigation |  |
| Card | Layout and overlays | HIG (Boxes): Layout and organization. Ant: Data Display |
| Disclosure | Layout and overlays | HIG: Layout and organization. Ant (Collapse): Data Display |
| Fit | Layout and overlays |  |
| Hidden controls | Layout and overlays |  |
| Picked card | Layout and overlays | Popover, Polaris: Overlays; Atlassian (Popup): Overlays and layering; HIG: Presentation. Ant: Data Display |
| Sheet | Layout and overlays | Material: Sheets; Polaris (Modal): Overlays; HIG: Presentation. Atlassian (Modal dialog): Messaging; Ant (Modal): Feedback |
| Tiles | Layout and overlays |  |
| Wide | Layout and overlays | Scroll views, HIG: Presentation |
| Edit list | Lists and data | as row |
| Grouped list | Lists and data | as row |
| Line in place | Lists and data |  |
| Role rows | Lists and data |  |
| Row | Lists and data | Ant (List): Data Display. HIG (Lists and tables): Layout and organization; Polaris (lists): Layout and structure |
| Sphere | Lists and data |  |
| Sphere swap | Lists and data |  |
| Table | Lists and data | Ant: Data Display; Atlassian: Text and data display. HIG: Layout and organization; Polaris: Layout and structure |
| Task cards | Lists and data | GOV.UK has Task list, in a flat list |
| Thread | Lists and data | Ant (Timeline): Data Display |
| Tick row | Lists and data | as row |
| Alert | Feedback and status | Polaris (Banner): Feedback and status indicators; Atlassian (Section message): Messaging; Ant: Feedback. HIG (Alerts): Presentation |
| Breath ring | Feedback and status | Activity rings, HIG: Status |
| Ladder | Feedback and status | Atlassian (Progress tracker): Status indicators. Ant (Steps): Navigation |
| Meter | Feedback and status | HIG (Gauges): Status |
| Toast | Feedback and status | Atlassian (Flag): Messaging; Ant (Message, Notification): Feedback |
| Work steps | Feedback and status | Progress, Polaris: Feedback and status indicators; Ant: Feedback; HIG: Status; Material: Loading & progress |
| Cited answer | Reading and media |  |
| Film | Reading and media |  |
| Gallery | Reading and media | Image views, HIG: Content; Polaris (Image): Media and visuals. Ant (Image, Carousel): Data Display |
| Glossary | Reading and media |  |
| Picture dictionary | Reading and media |  |
| Questions | Reading and media |  |
| Reader | Reading and media | Text views, HIG: Content |
| Scenes | Reading and media | as gallery |
| Bands | Music |  |
| Bloom | Music |  |
| Handpan | Music |  |
| Radar | Music |  |
| Step grid | Music |  |
| Strip | Music |  |
| Touch pad | Music |  |

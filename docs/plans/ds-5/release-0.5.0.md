# Release text for `ui-v0.5.0`, 28 December 2026

Each sentence stands in `ui/product/CHANGELOG.md`, word for word. The text begins under the line.

---

### Added

- **`error-page`,** what a person sees when a page does not open: not found, no right to see it, or a fault. It says what happened and the way on, and a button tries again without a new load. `rcl` draws it; the other looks do not yet.
- **`used-space`,** how much of a place is full: "8 of 10 GB". `rcl` draws it; the other looks do not yet.
- **`pick-in-levels`,** one thing that stands under others, such as a street in a town in a country. On a desktop the levels stand side by side; on a phone there is one at a time, with a way back. `rcl` draws it; the other looks do not yet.
- **`product-menu`,** a button in the head of an app that opens the other products of your firm. `rcl` draws it; the other looks do not yet.
- **`button-group`,** two or three buttons that answer one question. While one works the others wait, so nobody approves and declines the same thing. `rcl` draws it; the other looks do not yet.
- **`time-field`,** a time that a person types or takes with one press. The box shows the times that your app offers, with the taken ones struck out, and it follows min, max and step of the input. `rcl` draws it; the other looks do not yet.
- **`commands`,** a list of all commands and pages behind one key. Ctrl K opens it from anywhere, on a Mac the command key with K, and a button does it for a finger. A few letters find, Enter runs, and the focus is back where it was before the command runs. `rcl` draws it; the other looks do not yet.
- **`tour`,** small boxes that show a new person round. Each stands beside its thing, which stays clear while the rest of the page is under a veil. All of it goes by key, and at the end the focus and the page are where they were. `rcl` draws it; the other looks do not yet.

### Changed

- **The site is one grid:** the menu is a field of its own at the left edge, and each component and each group in it opens and closes with a press, and stays so on the next page. The search is a field at the top of each page: it finds from the first letter, and "/" goes to it. The row "Search" in the menu is gone.

### Fixed

- **`message-to-close` and `app-message`:** when other words come into a message while it tries again, its button is free at once, and does not wait for the old answer.
- **`date-range`:** when a person opens the calendar again at once, the focus is on the day that they picked last. When it closes, the focus stays where the person puts it.
- **The picture of `toast` in `academy`** stays in its box when the box is high.

### Breaks

- Only if your app writes other words into the title or the text of a `message-to-close` or an `app-message` while its button works, such as "Sending 1 of 2": the button is free at once, a second press calls your app again, and the message stays when the first try ends well. Show how far it is outside these two, or let your app take no second press.
- Nothing else breaks since 0.4.0. To update: `python3 take.py --tag ui-v0.5.0 --into lib`.

### Known limits

- No person has tested a part with a screen reader.
- Not tested: Firefox, a real phone, Safari itself.

[CHANGELOG.md](https://github.com/apcanario/armory/blob/ui-v0.5.0/CHANGELOG.md)

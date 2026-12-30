# Contributing

Thank you for reading this first. One person maintains the library, so this page says what helps and what does not.

## What helps most

1. **A fault that somebody else can see too.** Write the version (the tag or the commit in `lib/lock.json`), the component, the theme, the browser and its version, what you did, what came, and what you expected. A page of ten lines that shows it is the best report.
2. **A test that nobody could do here:** a component with a screen reader, a real phone, Firefox. A report that says "it worked" is useful too. Say which device and which version.
3. **A case that no component has.** Say what a person does, not which control you want.

Write it as an [issue](https://github.com/apcanario/armory/issues).

## Before you write code

Ask in an issue first. A pull request that comes without one can be right and still not go in.

**The files in this repository are built.** Their source is the folder `ui/` of [apcanario/toolkit](https://github.com/apcanario/toolkit), and each version is written from there by one command. A pull request here shows a change well, but it is not merged here: the change is made in the source, and comes with the next version. Your name goes into the changelog if you want it there.

## What a change needs

- A new component: a case from a real page, a contract, a guide that says when not to take it, keys, and a drawing in each theme.
- A change of a contract: what breaks, and what a person must do.
- A theme of your own does not need to come here. It can live in your project: [Make a theme](docs/make-a-look.md).
- No code, picture or typeface whose licence does not allow it. Say where it is from.

By sending a change you agree that it goes out under the [MIT licence](LICENSE).

## How we talk

Be kind and be exact. Talk about the work and not about the person. The maintainer can close an issue or remove a comment that does not do this.

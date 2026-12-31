# Client

The part of the site that runs in the browser. It uses
[React](https://react.dev), [React Router](https://reactrouter.com) and
[Vite](https://vite.dev).

## Folders

```
index.html        the empty page that the app fills
src/
  main.jsx        starts the app
  routes.jsx      every address, and the page, loader and action behind it
  content.js      the community's name, and the words on the main pages. The server reads it too
  pages/          one file for each kind of page
  components/     pieces of pages: layout, home, stories, events, people, forms,
                  editor, account, moderation
  data/           loaders and actions, which get and send data
  api/            the only place that calls the server
  hooks/          who is signed in
  utils/          dates, sorting events, and the shape that lists use
  styles/         tokens.css has the colors, fonts and spacing, motion.css the movement
test/             tests of the pages. See docs/testing.md
```

[The code, explained](../docs/code-explained.md#addresses) shows the important parts. The [code tour](../docs/code-tour.md) explains every file and shows which component draws what. The
[design system](../docs/design-system.md) explains how things look.

## How data moves

There is no separate store such as Redux. React Router handles it:

- A **loader** runs before a page shows and fetches its data. The page reads it
  with `useLoaderData()`.
- An **action** runs when a form is submitted. Afterwards React Router runs the
  loaders again, so the page always shows what the server has.
- The outermost route loads the **session**. Any component can read it with
  `useSession()`.

If the server rejects a form, the action returns its messages. `Field` in
`components/forms/Field.jsx` shows each one under the right input, so the rules live
only on the server.

The buttons for editing, hiding and deleting are hidden from anyone but the
author. That is for convenience. The server is what enforces it.

## Common changes

**Change the community's name, or the main organizer.** Edit `src/content.js`. For a photo, put the
file in `client/public` and set `photo: '/photo.jpg'`.

**Add a page.** Create it in `src/pages`, add it to `src/routes.jsx`, and add a link
in `src/components/layout/SiteLayout.jsx` if it belongs in the menu.

**Change the colors or fonts.** Edit `src/styles/tokens.css`.

## Good to know

Posts are saved as HTML. `pages/PostPage.jsx` cleans that HTML with DOMPurify before
showing it, so a post can't run code in a reader's browser. Keep that step.

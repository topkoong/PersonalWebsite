# Client

The part of the site that runs in the browser. It uses
[React](https://react.dev), [React Router](https://reactrouter.com) and
[Vite](https://vite.dev).

## Files

```
index.html          the empty page that the app fills
src/
  main.jsx          starts the app and loads the fonts and styles
  router.jsx        every address, and the page, loader and action behind it
  routeData.js      the loaders and actions
  api.js            the only file that sends requests to the server
  content.js        the site's name, and the words on Home, About and Resume
  entries.js        gives posts and projects one shape, so lists can show both
  useSession.js     who is signed in, and whether an entry is theirs
  format.js         dates and post excerpts
  pages/            one file per page
  components/       pieces used by more than one page
  styles/           base (colors, type), layout (page frames),
                    stories (posts and projects in lists), components
```

## How data moves

There is no separate store such as Redux. React Router handles it:

- A **loader** runs before a page shows and fetches its data. The page reads it
  with `useLoaderData()`.
- An **action** runs when a form is submitted. Afterwards React Router runs the
  loaders again, so the page always shows what the server has.
- The outermost route loads the **session**. Any component can read it with
  `useSession()`.

If the server rejects a form, the action returns its messages. `Field` in
`components/FormPage.jsx` shows each one under the right input, so the rules live
only on the server.

The buttons for editing and deleting are hidden from people who don't own an
entry. That is for convenience. The server is what enforces it.

## Common changes

**Add your photo or resume.** Put the file in `client/public`, then set `photo` or
`resume` in `src/content.js`, for example `photo: '/photo.jpg'`.

**Add a page.** Create it in `src/pages`, add it to `src/router.jsx`, and add a link
in `src/components/Layout.jsx` if it belongs in the menu.

**Change the colors or fonts.** They are variables at the top of `src/styles/base.css`.
The site is always dark. Mint marks links and actions, and coral, from the header of
the 2018 site, is the band behind page headings. The fonts are free ones installed
from npm and loaded in `src/main.jsx`.

## Good to know

Posts are saved as HTML. `pages/Post.jsx` cleans that HTML with DOMPurify before
showing it, so a post can't run code in a reader's browser. Keep that step.

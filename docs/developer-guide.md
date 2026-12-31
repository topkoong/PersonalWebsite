# Developer guide

For anyone picking up this code, including after a few years away. It explains what the
site is, how a request travels through it, and how to make the usual changes.

- [What the site is](#what-the-site-is)
- [The pages](#the-pages)
- [What it is built with](#what-it-is-built-with)
- [How it works](#how-it-works)
- [Rules that must stay true](#rules-that-must-stay-true)
- [How to make common changes](#how-to-make-common-changes)
- [Testing](#testing)
- [What is missing](#what-is-missing)
- [When something goes wrong](#when-something-goes-wrong)
- [What changed since 2018](#what-changed-since-2018)

## What the site is

Theeruttop is a small publishing site for developers. Anyone can read it. Anyone who
signs in with Google can publish and gets a public profile. Theerut runs it, and has
the About and Resume pages, but publishes like everyone else.

| Word | Meaning |
| --- | --- |
| **User** | An account, created the first time someone signs in. Holds a name and picture from Google |
| **Profile** | What a user tells about themselves: job, skills, links, experience, education. Optional |
| **Handle** | The end of a profile's address, such as `mali` in `/profiles/mali`. Unique |
| **Post** | An article with a title, tag, formatted text and an optional picture |
| **Project** | Something a user built: title, technologies, description and an optional picture |
| **Author** | The user who published a post or project |
| **Story** | A post or project in a list. The front end shows both with the same components |

## The pages

| Address | Shows | Needs an account |
| --- | --- | :-: |
| `/` | The newest posts and projects, people, and who runs the site | |
| `/blog`, `/blog/:id` | All posts, one post | |
| `/projects`, `/projects/:id` | All projects, one project | |
| `/profiles`, `/profiles/:handle` | All people, one author and everything they published | |
| `/about`, `/resume` | About Theerut | |
| `/sign-in` | Sign in with Google, or as a sample person on your own computer | |
| `/dashboard` | Your profile, and deleting your account | ✓ |
| `/dashboard/profile`, `/dashboard/experience/new`, `/dashboard/education/new` | Forms for your profile | ✓ |
| `/blog/new`, `/blog/:id/edit` | The post form | ✓ |
| `/projects/new`, `/projects/:id/edit` | The project form | ✓ |

A visitor who opens a page that needs an account is sent to `/sign-in`. All addresses
are in [`client/src/routes.jsx`](../client/src/routes.jsx).

## What it is built with

| Part | Library | Why it is here |
| --- | --- | --- |
| Pages | React | Draws the pages in the browser |
| Addresses, loading, forms | React Router | Also fetches data and sends forms, so there is no Redux |
| Text editor | Tiptap | The formatted text in posts |
| Cleaning posts | DOMPurify | Removes code from the HTML that people write |
| Building the front end | Vite | Turns `client/src` into the files in `client/dist` |
| Server | Express | Answers `/api` and `/auth`, and sends the built front end |
| Sign-in | Passport | Talks to Google |
| Database | MongoDB, through Mongoose | Stores everything, pictures included |
| Checking input | Zod | Says what each request may contain |

It is one repository with two npm workspaces, `client` and `server`. One `npm install`
at the top installs both.

## How it works

The [diagrams](diagrams.md) show this section as pictures, and the [code tour](code-tour.md) follows
one feature through every file.

### Opening a page

1. The browser asks the server for an address, such as `/blog`. It isn't an API address
   or a file, so the server sends `index.html`, which starts the React app.
2. React Router finds the page in `routes.jsx` and runs its **loader**. For `/blog`, that
   is `GET /api/posts`. The outermost route also loads `GET /api/session`, which says
   who is signed in.
3. The page appears once its data is there. From then on, moving between pages only
   fetches data.

### Sending a form

1. The form goes to the page's **action** in `routes.jsx`, which calls the API.
2. The server checks the sign-in (`requireSignIn`), then the fields (`validation/`).
3. If a field is wrong, the server answers 400 with a message for each field, and
   `Field` shows it under the right input. The rules live only on
   the server.
4. Otherwise it is saved, and React Router loads the page's data again.

### Signing in

Passport handles the steps with Google and ends with a user from the `users`
collection. The browser gets a cookie holding only a session id. The session itself is in
MongoDB, so restarting the server signs nobody out.

On your own computer, `DEV_LOGIN=true` replaces Google with a choice of sample people at
`/auth/dev/<user id>`. `config/environment.js` turns this off whenever `NODE_ENV` is `production`.

### Authors

A post stores its author's id. When posts are read, the server adds the
author's current name, picture and handle, so a changed name shows everywhere. The name is
also saved on the post itself, because the post stays when an account is deleted.

Every author's name leads to `/profiles/:handle`. Someone who has published but has no
profile yet still gets a page. It uses their user id in place of a handle.

### Pictures

1. Choosing a file sends it straight to `POST /api/images`, before the form is saved.
2. The server stores it in the `images` collection and answers with its address, such
   as `/api/images/66f…`.
3. The form saves that address in `coverImageUrl`, or inside the text of a post.
4. When a post or project is changed or deleted, `deleteUnusedImages` removes the
   pictures it no longer uses.

## Rules that must stay true

These protect the people using the site. The tests cover the first four.

1. **Only the author changes a post or project.** The server looks for one with that id *and*
   that author. Hiding a button in the browser is not protection.
2. **The author is always the account.** The server fills it in and ignores a name sent
   by the browser.
3. **Input is checked on the server** with a schema. Links must start with `http://` or
   `https://`.
4. **The sample sign-in never works in production.**
5. **Post HTML is cleaned before it is shown.** Keep `DOMPurify.sanitize` in `PostPage.jsx`.
6. **SVG files are not accepted as pictures**, because they can contain code.
7. **`.env` is never committed.** It holds secrets.

## How to make common changes

**Change words, the photo or the resume.** Edit `client/src/content.js`. Files go in
`client/public`.

**Change colors or fonts.** Edit `client/src/styles/tokens.css`. The
[design system](design-system.md) explains each value.

**Add a field, for example a video link on projects.**

1. `server/src/models/Project.js`: add `videoUrl: String`.
2. `server/src/validation/contentSchemas.js`: add `videoUrl: optionalUrl` to `projectSchema`, and
   import `optionalUrl`. Fields missing here are dropped without an error.
3. `client/src/pages/ProjectFormPage.jsx`: add
   `<Field label="Video (optional)" name="videoUrl" defaultValue={project?.videoUrl} />`.
4. `client/src/pages/ProjectPage.jsx`: show it.
5. `server/test/content.test.js`: test it.

**Add a page.** Create it in `client/src/pages`, add it to `routes.jsx` with a loader if it
needs data, and add it to `MENU` in `components/layout/SiteLayout.jsx` if it belongs in the menu.

**Add another kind of content, such as events.** Copy the model and schema of projects, then
add one line to `server/src/app.js`: `app.use('/api/events', contentRoutes(Event, eventSchema))`.
Reading, publishing, editing and the check on the author then work the same way.

**Add a button to the editor.** Add it to `client/src/components/editor/tools.js`. If Tiptap needs an
extension for it, add that to `extensions.js`.

**Update the libraries.** Run `npm outdated`, then `npm update`. Major versions need
`npm install <name>@latest -w client` (or `server`). Run the tests and the build after.

## Testing

Run `npm run lint`, `npm test` and `npm run test:e2e` before you share a change. They cover 95% of the
lines. [Testing](testing.md) explains what is tested where, and how to add a test.

## What is missing

Know these before opening the site to strangers:

- **No moderation.** There is no administrator, no reporting, and no way to remove
  someone else's post except in the database.
- **No limits.** Someone signed in can publish or upload as much as they like.
- **No pages of results.** Lists load every post and project at once. This is fine for
  hundreds, not for many thousands.
- **Pictures are in the database**, at the size they were uploaded. With many of them, a
  file storage service would be cheaper and faster.
- **Unused uploads stay.** A picture that is chosen but never published isn't cleaned up.
- **Google sign-in hasn't been tried in this version**, because it needs keys. Test it
  before going online.

## When something goes wrong

| What you see | Why, and what to do |
| --- | --- |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Start it |
| "The front end is not built yet" | Run `npm run build` |
| `EADDRINUSE` | Something already uses the port. Stop it, or change `PORT` in `.env` |
| "This database uses the old field names" | It is from before the rename. See [converting an old database](database.md#converting-an-old-database) |
| The site is empty | The database is new. Run `npm run seed` |
| "Sign-in isn't set up on this copy of the site" | Set the Google keys or `DEV_LOGIN=true` in `.env`, then restart |
| Google says `redirect_uri_mismatch` | Add your address, ending in `/auth/google/callback`, in the Google console |
| Signing in works but doesn't last, once online | The site must use HTTPS |
| Installing fails, or odd syntax errors appear | Wrong Node version. Run `nvm install`, which reads `.nvmrc` |

## What changed since 2018

| 2018 | Now |
| --- | --- |
| Redux, Redux Form, Materialize | React Router's loaders and actions, plain CSS |
| Two separate npm projects | Workspaces with one lockfile |
| Session kept in the cookie | Session kept in MongoDB |
| Secrets in a file inside the code | Environment variables |
| Author name typed by hand | Taken from the account, leading to the author's profile |
| Pictures inside the text of a post | Uploaded once, with a cover picture for posts and projects |
| Names such as `_user`, `datePosted`, `fieldofstudy` | `author`, `createdAt`, `fieldOfStudy` |
| Draft.js editor | Tiptap |
| No tests | Tests of the server, the pages and the whole site |

A database from 2018 has to be [converted once](database.md#converting-an-old-database).

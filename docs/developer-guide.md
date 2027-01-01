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

A site for a community of developers. Anyone can read it. Anyone who signs in with Google is a
member: they can publish posts and projects, add events, and have a public profile. Theerut is the
main organizer. An organizer publishes like everyone else, and can also
[take down](#organizers) what others published.

"Theeruttop" is a stand-in for the community's name. Change `site.name` in `client/src/content.js`
to rename it everywhere on the site.

| Word | Meaning |
| --- | --- |
| **User** | An account, created the first time someone signs in. Holds a name and picture from Google |
| **Profile** | What a user tells about themselves: job, skills, links, experience, education. Optional |
| **Handle** | The end of a profile's address, such as `mali` in `/profiles/mali`. Unique |
| **Post** | An article with a title, tag, formatted text and an optional picture |
| **Project** | Something a user built: title, technologies, description and an optional picture |
| **Event** | A meetup, talk or workshop, with a start, an end, a time zone and a place |
| **Author** | The user who published a post, project or event. An event's page calls them the host |
| **Organizer** | A user who may take down what others published. Set with a command, never on the site |
| **Published** | Everyone can see it |
| **Draft** | Only its author can see it, not even organizers |
| **Taken down** | Hidden by an organizer, not deleted. Only its author and organizers still see it |
| **Report** | A member telling the organizers what is wrong with something. Open until an organizer handles it |
| **Blocked** | Someone an organizer stopped from publishing. They can still read, and hide or delete their own work |
| **Story** | A post or project in a list. The front end shows both with the same components |

## The pages

| Address | Shows | Needs an account |
| --- | --- | :-: |
| `/` | What the community is, its newest posts and projects, the next events, and members | |
| `/blog`, `/blog/:id` | All posts, one post | |
| `/projects`, `/projects/:id` | All projects, one project | |
| `/events`, `/events/:id` | Events to come and past ones, one event | |
| `/profiles`, `/profiles/:handle` | All members, one member and everything they published | |
| `/about` | What the community is for, how people treat each other, and the main organizer | |
| `/sign-in` | Sign in with Google, or as a sample person on your own computer | |
| `/account` | Everything you made and whether it is public, your profile, and deleting your account | ✓ |
| `/organizer` | Reports, what is taken down, and who is blocked | organizers |
| `/account/profile`, `/account/experience/new`, `/account/education/new` | Forms for your profile | ✓ |
| `/blog/new`, `/blog/:id/edit` | The post form | ✓ |
| `/projects/new`, `/projects/:id/edit` | The project form | ✓ |
| `/events/new`, `/events/:id/edit` | The event form | ✓ |
| `/blog/:id/take-down`, and the same for projects and events | Why it is taken down | organizers |
| `/blog/:id/report`, and the same for projects and events | What is wrong with it | ✓ |
| `/profiles/:id/block` | Why a member is blocked. `:id` is the user's id | organizers |

A visitor who opens a page that needs an account is sent to `/sign-in`. All addresses
are in [`client/src/routes.jsx`](../client/src/routes.jsx).

## What it is built with

| Part | Library | Why it is here |
| --- | --- | --- |
| Pages | React | Draws the pages in the browser |
| Addresses, loading, forms | React Router | Also fetches data and sends forms, so there is no Redux |
| Text editor | Tiptap | The formatted text in posts. [Why Tiptap](#why-tiptap) |
| Cleaning posts | DOMPurify | Removes code from the HTML that people write |
| Building the front end | Vite | Turns `client/src` into the files in `client/dist` |
| Server | Express | Answers `/api` and `/auth`, and sends the built front end |
| Sign-in | Passport | Talks to Google |
| Database | MongoDB, through Mongoose | Stores everything, pictures included |
| Checking input | Zod | Says what each request may contain |

Movement on the pages is plain CSS and one small canvas, without an animation library. The
[design system](design-system.md#motion) explains it.

It is one repository with two npm workspaces, `client` and `server`. One `npm install`
at the top installs both.

### Why Tiptap

Checked on December 31, 2026. The site has the newest version, 3.35.3, released that month, and there
is no version 4. There is no single best editor, so these are the ones worth comparing:

| Editor | What it is | Why not here |
| --- | --- | --- |
| **[Tiptap](https://tiptap.dev) 3** | A free toolkit on top of ProseMirror. You bring the look | This is what we use |
| [Lexical](https://lexical.dev) 0.54 | Meta's toolkit. Said to be faster in very long documents | Not at version 1.0 yet, and more to build ourselves for the same result |
| [BlockNote](https://www.blocknotejs.org) 0.59 | A ready-made editor with blocks, like Notion | Built on Tiptap, so not newer underneath. Not at 1.0, and it brings its own look. Some add-ons are GPL or paid |
| [Plate](https://platejs.org) 53 | A toolkit on top of Slate, made for shadcn/ui | This site doesn't use shadcn/ui, so its ready-made parts wouldn't fit |

Changing would also mean converting or checking every saved post. Look again if people start writing
together in one document or want to drag blocks around: BlockNote would then save work, and it is the
smallest step from here.

## How it works

The [diagrams](diagrams.md) show this section as pictures, the [solution design](solution-design.md) gives the reasons, [the code, explained](code-explained.md) shows the real lines, and the
[code tour](code-tour.md) follows one feature through every file.

### Opening a page

1. The browser asks the server for an address, such as `/blog`. It isn't an API address
   or a file, so the server sends `index.html` with the title of that page, which starts the React app.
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

On your own computer, `DEV_LOGIN=true` adds a choice of sample people at
`/auth/dev/<user id>`. `config/environment.js` turns this off whenever `NODE_ENV` is `production`.

### Authors

A post stores its author's id. When posts are read, the server adds the
author's current name, picture and handle, so a changed name shows everywhere. The name is
also saved on the post itself, because the post stays when an account is deleted.

Every author's name leads to `/profiles/:handle`. Someone who has published but has no
profile yet still gets a page. It uses their user id in place of a handle.

### Published, draft or taken down

Two fields decide who sees a post, project or event. `isDraft` belongs to the author, and `removal` to the organizers. It is public only when it is
neither a draft nor taken down.

1. `PUBLIC_ONLY` in `models/contentFields.js` finds only what is public. **Every public list, page and search must use it.**
2. `canSee` in `contentController.js` decides who may open one item by its address.
3. `PUT /api/posts/:id/visibility` publishes or hides, and `setVisibility` keeps the first date in `publishedAt`.
4. `updateImageVisibility` hides or shows the pictures to match.

Records from before there were drafts have neither field, and count as published.

### Organizers

An organizer sees **Take down** on other people's posts, projects and events, and gives a reason. The item disappears
for everyone else. Its author still sees it, with the reason, but can't put it back. An organizer can, at any time.
Nothing is deleted. The [organizer's guide](organizer-guide.md) shows it from their side, and the [business rules](business-rules.md) say why.

**Reports.** Members see **Report** on other people's work. Organizers find the reports on the page **Organizer**, one entry for
each item. They can take the item down or choose **Dismiss**. Both close the reports. Only organizers see who reported
something.

**Blocking.** On a member's profile, an organizer sees **Block member**. Someone who is blocked can't publish, edit, upload
or report, and reads why under **My account**. It works at once, also where they are already signed in. They can't delete
their account, because signing in again would give them a new one that isn't blocked. If they ask for it, unblock them
first. Their work stays until it is taken down. Another organizer can't be blocked.

To choose an organizer, let them sign in once, then run this on the computer that can reach the database:

```bash
npm run organizer                      # lists the accounts with their ids
npm run organizer -- <id>              # makes this person an organizer
npm run organizer -- <id> --stop       # and back to a normal member
```

There is no page for this on purpose: nobody can make themselves an organizer through the site.

1. `requireOrganizer` lets only organizers through.
2. `takeDown` in `contentController.js` adds a `removal` to the record, and `updateImageVisibility` hides its pictures.
3. `requireNotBlocked` stops blocked people. **Every new route that saves something needs it.**
4. `reportService.js` saves, lists and closes reports, and `organizerController.js` blocks and unblocks.

### Times of events

An event happens at a place, so its time is shown on the clock of that place, with the time zone.

1. The form sends the time on the clock and the zone, such as `2027-01-12T20:00` and `Asia/Tokyo`. It
   suggests the zone of the person's own computer.
2. `validation/eventSchema.js` turns them into one exact moment. It uses `Temporal`, which is part of
   Node 26 and knows about summer time.
3. `utils/format.js` turns the moment back into the clock of that zone. `utils/events.js` compares it
   with now, to tell events to come from past ones.

### Pictures

1. Choosing a file sends it straight to `POST /api/images`, before the form is saved.
2. The server stores it in the `images` collection and answers with its address, such
   as `/api/images/66f…`.
3. The form saves that address in `coverImageUrl`, or inside the text of a post.
4. When a post or project is changed or deleted, `deleteUnusedImages` removes the
   pictures it no longer uses.

### Search engines and shared links

The app draws its pages in the browser, but many search engines and most apps that preview a link only
read the first HTML. So the server fills in that HTML before sending it.

1. `routes/pageRoutes.js` gets the address, such as `/blog/66f…`.
2. `seo/describePage.js` finds the post and returns its title, first sentences, picture and author. If
   there is no such post, the page gets status 404.
3. `seo/renderPage.js` writes this into `index.html`: the title, description, real address, preview for
   shared links, and [structured data](https://developers.google.com/search/docs/appearance/structured-data).
   Text from people is made safe here.
4. When the app moves to another page, React changes the title, and `SiteLayout` removes the tags that
   were only true for the first page.

Forms, **My account** and **Organizer** are marked `noindex`, so they stay out of search results. `/sitemap.xml` lists the
rest. All full addresses start with `SITE_URL`. The words for the main pages are in `client/src/content.js`.

`npm run dev` on port 3000 skips this step. To see the result, run `npm run build` and `npm start`, open
a page on port 5050 and choose "View source".

## Rules that must stay true

These protect the people using the site. The tests cover the first nine. The
[business rules](business-rules.md) have all the others.

1. **Only the author changes a post, project or event.** The server looks for one with that id *and*
   that author. Hiding a button in the browser is not protection.
2. **What is taken down stays hidden**, with its pictures, until an organizer puts it back. Editing it doesn't
   bring it back.
3. **A draft is only for its author**, with its pictures. It is in no list, search result or sitemap.
4. **Someone who is blocked can't publish**, whatever the browser shows.
5. **The author is always the account.** The server fills it in and ignores a name sent
   by the browser.
6. **Input is checked on the server** with a schema. Links must start with `http://` or
   `https://`.
7. **The sample sign-in never works in production.**
8. **Post HTML is cleaned before it is shown.** Keep `DOMPurify.sanitize` in `PostPage.jsx`.
9. **Text from people is escaped in `seo/renderPage.js`**, because it becomes part of the page's HTML.
10. **SVG files are not accepted as pictures**, because they can contain code.
11. **`.env` is never committed.** It holds secrets.

## How to make common changes

**Change the community's name, the words, or the main organizer.** Edit `client/src/content.js`. A
photo goes in `client/public`. Then run `npm run docs:screenshots`, which also makes the picture for shared
links again.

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

**Add another kind of content, such as jobs.** Events are the example to follow:

1. Copy `models/Event.js` and `validation/eventSchema.js`, and change the fields.
2. Add one line to `server/src/app.js`: `app.use('/api/jobs', contentRoutes(Job, jobSchema))`. Reading,
   publishing, editing and the check on the author then work the same way.
3. Copy the three event pages in `client/src/pages`, add two loaders to `data/loaders.js`, and add the
   addresses to `routes.jsx`.
4. Describe it in `DETAIL_PAGES` in `server/src/seo/describePage.js`, and add it to `sitemap.js`.

**Change the board on Home.** Its words are `boardWords` in `client/src/content.js`. Its speed and the
reach of the pointer are at the top of `components/home/ledBoard.js`.

**Add a button to the editor.** Add it to `client/src/components/editor/tools.js`. If Tiptap needs an
extension for it, add that to `extensions.js`.

**Update the libraries.** Run `npm outdated`, then `npm update`. Major versions need
`npm install <name>@latest -w client` (or `server`). Run the tests and the build after.

## Testing

Run `npm run lint`, `npm test` and `npm run test:e2e` before you share a change. They cover 96% of the
lines. [Testing](testing.md) explains what is tested where, and how to add a test.

## What is missing

Know these before opening the site to strangers:

- **No messages.** Organizers see new reports, and authors see what was taken down, only when they look.
- **A block is for one account.** Someone can come back with another Google account.
- **Profiles can't be reported or taken down.** Blocking someone leaves their profile as it is.
- **No sign-up for events.** An event can link to a sign-up page somewhere else.
- **No limits.** Someone signed in can publish or upload as much as they like.
- **No pages of results.** Lists load every post, project and event at once. This is fine for
  hundreds, not for many thousands.
- **Pictures are in the database**, at the size they were uploaded. With many of them, a
  file storage service would be cheaper and faster.
- **Unused uploads stay.** A picture that is chosen but never published isn't cleaned up.

## When something goes wrong

This is for your own computer. For the site online, see the [runbook](runbook.md#when-something-goes-wrong).

| What you see | Why, and what to do |
| --- | --- |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Start it |
| "The front end is not built yet" | Run `npm run build` |
| `EADDRINUSE` | Something already uses the port. Stop it, or change `PORT` in `.env` |
| "This database uses the old field names" | It is from before the rename. See [converting an old database](database.md#converting-an-old-database) |
| The site is empty | The database is new. Run `npm run seed` |
| "Sign-in isn't set up on this copy of the site" | Set the Google keys or `DEV_LOGIN=true` in `.env`, then restart |
| Google says `redirect_uri_mismatch` | Add your address, ending in `/auth/google/callback`, in the Google console. It must match `SITE_URL` |
| Signing in works but doesn't last, once online | The site must use HTTPS |
| Installing fails, or odd syntax errors appear | Wrong Node version. Run `nvm install`, which reads `.nvmrc` |

## What changed since 2018

[What changed since 2018](changes-since-2018.md) compares the first version with this one. A database from 2018 has
to be [converted once](database.md#converting-an-old-database).

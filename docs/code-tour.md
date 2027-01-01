# Code tour

What every file does, which files use it, and what ends up on the screen. Read
[How it fits together](#how-it-fits-together) and the
[feature traced from start to end](#one-feature-from-start-to-end) first. Use the rest to look things up. To see the code itself with
explanations, read [the code, explained with snippets](code-explained.md).

- [How it fits together](#how-it-fits-together)
- [One feature, from start to end](#one-feature-from-start-to-end)
- [What renders where](#what-renders-where)
- [Front end files](#front-end-files)
- [Server files](#server-files)
- [Tests and tools](#tests-and-tools)
- [Naming](#naming)

## How it fits together

The repository holds two programs. The **client** (`client/`) runs in the browser and draws the
pages. The **server** (`server/`) runs on a computer, checks what people may do, and talks to the
database. They meet at the addresses that start with `/api` and `/auth`. The server also reads one file of the
client, `content.js`, to put the right title and description in each page it sends.

```mermaid
flowchart LR
  subgraph client["client/src, in the browser"]
    routes["routes.jsx"] --> pages["pages/"] --> components["components/"]
    routes --> data["data/<br>loaders, actions"] --> apiClient["api/client.js"]
  end
  subgraph server["server/src"]
    app["app.js"] --> pageRoutes["routes/pageRoutes.js"] --> seo["seo/"] --> models
    app --> serverRoutes["routes/"] --> controllers["controllers/"]
    controllers --> validation["validation/"]
    controllers --> services["services/"] --> models["models/"]
    controllers --> models
  end
  apiClient -- "HTTP, JSON" --> app
  models --> db[("MongoDB")]
```

Each folder on the server has one job, and a request passes through them in this order:

| Folder | Its one question | Must not |
| --- | --- | --- |
| `routes/` | Which address leads to which function, and does it need an account? | Contain logic |
| `controllers/` | What should the answer to this request be? | Know how records are stored in detail |
| `validation/` | Is what the browser sent allowed? | Touch the database |
| `services/` | How is this piece of work done? For work that takes several steps | Know about requests and responses |
| `models/` | What does a record look like in the database? | Know who is asking |

A controller goes straight to a model when there is only one step. A service that only passes a call
along would add a file and explain nothing.

## One feature, from start to end

What happens when Mali presses **Publish post**, file by file.

| | File | What happens there |
| --- | --- | --- |
| 1 | [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx) | Draws the form. Its inputs are named after the API's fields: `title`, `tag`, `body`, `coverImageUrl`, `coverImageAlt` |
| 2 | [`editor/RichTextEditor.jsx`](../client/src/components/editor/RichTextEditor.jsx) | Keeps the text as HTML in a hidden input called `body`, so it is sent like any other field |
| 3 | [`routes.jsx`](../client/src/routes.jsx) | The route `blog/new` has the action `submitForm('post', '/posts', toPost)`. React Router runs it instead of reloading the page |
| 4 | [`data/actions.js`](../client/src/data/actions.js) | `readForm` turns the form into an object, and `submitForm` sends it |
| 5 | [`api/client.js`](../client/src/api/client.js) | Sends `POST /api/posts` as JSON. The browser adds the session cookie |
| 6 | [`app.js`](../server/src/app.js) | Reads the JSON and the cookie. Passport loads Mali into `req.user` |
| 7 | [`routes/contentRoutes.js`](../server/src/routes/contentRoutes.js) | `POST /` goes through `requireSignIn`, then to `content.create` |
| 8 | [`controllers/contentController.js`](../server/src/controllers/contentController.js) | `create` checks the fields, adds the author from `req.user`, and saves |
| 9 | [`validation/contentSchemas.js`](../server/src/validation/contentSchemas.js) | `postSchema` says what is allowed. Unknown fields are dropped |
| 10 | [`models/Post.js`](../server/src/models/Post.js) | Stores the record in the `posts` collection, with `createdAt` and `updatedAt` |
| 11 | [`data/actions.js`](../client/src/data/actions.js) | Gets the saved post back and moves to `/blog/<id>` |
| 12 | [`data/loaders.js`](../client/src/data/loaders.js) | `loadPost` fetches the post for the new page |
| 13 | [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx) | Cleans the HTML with DOMPurify and shows it |

**If the title is missing,** step 9 throws an error.
[`middleware/errorHandler.js`](../server/src/middleware/errorHandler.js) turns it into a 400 answer with
`fields: { title: "Title is required" }`. In step 11 the action returns that instead of moving on, and
[`forms/Field.jsx`](../client/src/components/forms/Field.jsx) shows the message under the title.

## What renders where

Every page is drawn inside `SiteLayout`, which has the header, the menu and the footer. `<Outlet />`
marks the spot where the page goes.

```mermaid
flowchart TD
  main["main.jsx"] --> router["routes.jsx"] --> layout["SiteLayout<br>header, menu, footer"]
  layout --> outlet["the page for this address"]
  outlet --> page["Page<br>title, band, buttons"]
  page --> parts["StoryGrid, FormPage,<br>Timeline and others"]
```

The labels in these pictures have the name of each component, and its file in `client/src/`. The
[component map](component-map.md) has the same for every other page, a list of all components by name, and a video.

### Home: `HomePage`

![The home page with a name on every component](images/components/home.jpg)

```
HomePage
├─ Hero                           what this place is, and how to join
│  └─ LedBoard                    the board of lights
├─ LeadStory                      the newest post
├─ StoryList (columns)            the next four posts
│  └─ StoryRow
├─ SectionHeading, StoryCard      the newest project
├─ StoryList → StoryRow           three more projects
├─ SectionHeading, Organizer      the main organizer, from content.js
└─ on the right
   ├─ EventList                   the next three events
   ├─ StoryList → StoryRow        older posts
   └─ PeopleList → Avatar         members
```

`LeadStory`, `StoryCard` and `StoryRow` are three looks of the same `Story`, in `Story.jsx`. Each has a
`Byline`.

### Blog and Projects: `BlogPage`, `ProjectsPage`

![The blog with a name on every component](images/components/blog.jpg)

```
Page → StoryGrid → StoryCard → Byline
```

### A post or project: `PostPage`, `ProjectPage`

![A post with a name on every component, as its author sees it](images/components/post.jpg)

```
Page (article)
├─ Byline            the name leads to the author's profile
├─ ItemActions       Edit, VisibilityButton and DeleteButton for the author, Take down for an organizer, Report for others
├─ DraftNotice       only while it is a draft
├─ RemovalNotice     only when it was taken down
└─ the picture and the text
```

### Events: `EventsPage`, `EventPage`

![The events with a name on every component](images/components/events.jpg)

```
Page
├─ SectionHeading, EventList      coming up
└─ SectionHeading, EventList      past events
```

![An event as its author sees it, with a name on every component](images/components/event.jpg)

```
Page (article)
├─ ItemActions       the same as for a post
├─ DraftNotice       only while it is a draft
├─ RemovalNotice     only when it was taken down
└─ the description, the place and the host
```

### A member: `ProfilePage`

![A profile with a name on every component](images/components/profile.jpg)

```
Page
├─ BlockNotice                    only for organizers, when this person is blocked
├─ Avatar and bio
├─ SectionHeading, StoryGrid      their posts, then their projects
├─ SectionHeading, EventList      their events
├─ Timeline                       experience, then education
└─ GithubRepos                    only if they gave a GitHub username
```

### Forms: `PostFormPage`, `ProjectFormPage`, `EventFormPage`, `ProfileFormPage`, `TimelineFormPage`

![The post form with a name on every component](images/components/editor.jpg)

```
FormPage                 the page, the message at the top, Publish, Save as draft and Cancel
├─ Field                 a label, an input, and a hint or error
├─ CoverImageField       posts and projects
└─ RichTextEditor        posts
   ├─ EditorToolbar → ToolButtons → ToolButton
   └─ SelectionMenu      appears above selected text
      ├─ ToolButtons
      └─ InlineInput     for a link's address, or what a picture shows
```

### My account: `AccountPage`

![My account with a name on every component](images/components/account.jpg)

```
Page
├─ BlockNotice                   only for someone who is blocked
├─ OwnWork
│  ├─ SectionHeading
│  └─ VisibilityButton           beside each post, project and event
├─ SectionHeading                your profile
├─ SectionHeading, DeleteButton  experience, then education
└─ DeleteButton                  your account
```

### For organizers: `OrganizerPage`

![The Organizer page with a name on every component](images/components/organizer.jpg)

```
Page
├─ ReportList                    what members reported, with Dismiss
├─ RemovedList                   what is taken down
└─ BlockedList                   who is blocked
```

### The other pages

| Page | Renders |
| --- | --- |
| `PeoplePage` | `Page` → `PeopleList` → `Avatar` |
| `AboutPage` | `Page` → `SectionHeading`, `Organizer`, with words and questions from `content.js` |
| `TakeDownPage`, `ReportPage`, `BlockPage` | `FormPage` → `Field`, for the reason |
| `ReportedPage` (in `ReportPage.jsx`) | `Page`, to say thank you |
| `SignInPage` | `Page`, with a button for each way to sign in |
| `ErrorPage`, `NotFoundPage` (in `ErrorPage.jsx`) | `Page`, inside the layout, so the menu still works |

## Front end files

All in `client/src`.

### The start

| File | What it does | Used by |
| --- | --- | --- |
| `main.jsx` | Starts the app: loads fonts and styles, then the router | `index.html` |
| `routes.jsx` | Every address, with its page, loader and action. **Look here first** to find what is behind an address | `main.jsx`, tests |
| `content.js` | The community's name, the main organizer, and the words on the main pages, in tabs and in search results | layout, pages, and `seo/` on the server |

### `data/` and `api/`: getting and sending data

| File | What it does | Used by |
| --- | --- | --- |
| `api/client.js` | The only file that calls the server. `api.get`, `post`, `put`, `delete`, `uploadImage`, and `ApiError` for refusals | `data/`, picture fields |
| `data/loaders.js` | Fetches what a page needs before it shows. `signedInOnly`, `publisherOnly`, `authorOnly` and `organizerOnly` guard pages | `routes.jsx` |
| `data/actions.js` | Sends a form, publishes or hides, deletes something, signs out | `routes.jsx` |
| `data/paths.js` | Puts values into an address: `/posts/:id` becomes `/posts/7` | loaders, actions |
| `hooks/useSession.js` | Who is signed in (`useSession`), and whether something is theirs (`useIsAuthor`) | layout, pages |

There is no store such as Redux. A **loader** runs before its page shows, and the page reads the result
with `useLoaderData()`. After any **action**, React Router runs the loaders again, so the screen always
shows what the server has.

### `pages/`: one file for each kind of page

Each is named after what it shows and ends in `Page`. A page reads its data and arranges components. It
never calls the server itself.

### `components/`: pieces of pages

| Folder and file | What it draws |
| --- | --- |
| `layout/SiteLayout` | The header, menu and footer around every page |
| `layout/Page` | The frame of a page: browser title, band, heading, buttons |
| `layout/SectionHeading` | A green line with a heading, and a link or buttons |
| `home/Hero`, `home/LedBoard` | The top of Home: the headline and buttons, and the board with its pause button |
| `home/ledBoard.js` | Draws the lights of the board. It knows nothing about React |
| `events/EventList` | Events below each other, each with a large date |
| `stories/Story` | One post or project in a list: `LeadStory`, `StoryCard`, `StoryRow` |
| `stories/StoryList`, `stories/StoryGrid` | Many of them, as rows or as cards |
| `stories/Byline` | Who published something, and when |
| `people/PeopleList`, `people/Avatar` | People with their picture and job |
| `people/Organizer` | The main organizer, on Home and About |
| `people/Timeline` | Jobs or schools with their dates |
| `people/GithubRepos` | Someone's newest repositories, fetched from GitHub |
| `forms/FormPage`, `forms/Field` | A page with a form, and one input with its label and message |
| `forms/CoverImageField` | Chooses, uploads, describes and removes a picture |
| `forms/DeleteButton` | Asks "are you sure", then deletes |
| `account/OwnWork` | Everything someone made, and whether others can see it |
| `account/VisibilityButton` | **Publish**, or **Make it a draft** |
| `account/DraftNotice` | Says that only you can see this draft |
| `moderation/ItemActions` | The buttons on a post, project or event, for its author, an organizer or another member |
| `moderation/RemovalNotice` | Why something was taken down, with **Put back** for organizers |
| `moderation/ReportList`, `moderation/RemovedList`, `moderation/BlockedList` | The three parts of the Organizer page |
| `moderation/BlockNotice` | Why someone is blocked, with **Unblock** for organizers |
| `ToolButton` | A small button with an icon, in the editor and on the board |

### `components/editor/`: writing posts

Built on [Tiptap 3](https://tiptap.dev), which handles the typing. These files add the look and choose
what is allowed. The developer guide says [why it is Tiptap](developer-guide.md#why-tiptap).

| File | What it does |
| --- | --- |
| `RichTextEditor.jsx` | Puts the parts together, uploads pictures, keeps the HTML for the form |
| `extensions.js` | What the editor can do: headings, lists, links, pictures, dropping and pasting files |
| `tools.js` | The list of formatting buttons. **Add a button here** |
| `EditorToolbar.jsx` | The buttons above the text |
| `SelectionMenu.jsx` | The small menu above selected text or a selected picture |
| `ToolButtons.jsx`, `InlineInput.jsx` | One button for each tool, and one small input |

### `utils/` and `styles/`

| File | What it does |
| --- | --- |
| `utils/stories.js` | Gives posts and projects one shape, so the same components can list both |
| `utils/events.js` | Which events are to come, and which are over |
| `utils/format.js` | Dates, times of events, periods, job descriptions, and the first words of a post |
| `utils/socialSites.js` | The social links a profile can have |
| `styles/tokens.css` | Colors, fonts and spacing. See the [design system](design-system.md) |
| `styles/base.css` | Plain elements, such as headings and links |
| `styles/layout.css` | Header, footer, home and page frames |
| `styles/stories.css` | Posts and projects in lists |
| `styles/components.css`, `styles/editor.css` | Buttons, forms, events, people and post text, then the editor |
| `styles/home.css` | The top of Home |
| `styles/motion.css` | All movement, except the board |

## Server files

All in `server/src`.

### The start

| File | What it does |
| --- | --- |
| `index.js` | Connects to MongoDB and starts listening |
| `app.js` | Puts the app together. The order in this file is the order a request passes through |
| `config/environment.js` | Reads every setting. No other file reads `process.env` |
| `config/passport.js` | Google sign-in, and turning a session into `req.user` |

### Handling requests

| Routes | Controller | Addresses |
| --- | --- | --- |
| `routes/sessionRoutes.js` | `sessionController.js` | `/api/session`, `/api/account`, `/auth/…` |
| `routes/contentRoutes.js` | `contentController.js` | `/api/posts`, `/api/projects` and `/api/events`. They behave the same, so they share this code |
| `routes/profileRoutes.js` | `profileController.js` | `/api/profiles` (everyone's) and `/api/profile` (your own) |
| `routes/organizerRoutes.js` | `organizerController.js` | `/api/reports` and `/api/members` |
| `routes/imageRoutes.js` | `imageController.js` | `/api/images` |
| `routes/pageRoutes.js` | None. It uses `seo/` | Every page, `/sitemap.xml`, `/robots.txt`, and old addresses |

| File | What it does |
| --- | --- |
| `middleware/requireSignIn.js` | Stops a request without an account |
| `middleware/requireOrganizer.js` | Stops a request from someone who is not an organizer |
| `middleware/requireNotBlocked.js` | Stops a request from someone who is blocked |
| `middleware/errorHandler.js` | Turns every error into one kind of answer |
| `validation/fields.js` | Building blocks, such as "required text" and "a web address" |
| `validation/contentSchemas.js`, `eventSchema.js`, `profileSchemas.js` | What a post, project, event, profile, job or school may contain |
| `validation/visibilitySchema.js` | Whether something is a draft |
| `validation/reasonSchema.js` | The reason for taking something down, blocking someone or reporting something |
| `services/accountService.js` | Finds or creates an account, and deletes one with its profile and drafts |
| `services/imageService.js` | Saves a picture, deletes pictures a post no longer uses, and hides those of a draft or of something taken down |
| `services/reportService.js` | Saves, lists and closes reports |
| `services/profileService.js` | Lists profiles, and finds one by handle or by user id |

### `seo/`: what search engines and link previews read

| File | What it does |
| --- | --- |
| `describePage.js` | Finds out what an address shows, and describes it: title, description, picture, or "not found". **Look here first** |
| `structuredData.js` | The same facts in the vocabulary of schema.org, such as when an event starts |
| `renderPage.js` | Writes the description into `index.html`, safely |
| `sitemap.js` | Lists every page |
| `text.js` | Turns the HTML of a post into plain text, shortens it, and makes it safe |

### Data

| File | What it does |
| --- | --- |
| `models/User.js`, `Post.js`, `Project.js`, `Event.js`, `Profile.js`, `Image.js`, `Report.js` | One file for each collection. See [the database](database.md) |
| `models/contentFields.js` | The fields that posts, projects and events share, the cover picture, `isDraft` and `removal`, and `PUBLIC_ONLY`, which finds what everyone may see |
| `models/schemaOptions.js` | Dates on every record, and `id` instead of `_id` in answers |
| `database/sampleContent/` | The words of the sample people, posts, projects and events. **Add samples here** |
| `database/seed.js`, `sampleData.js`, `samples/` | Turns those words into records and saves them, with the pictures in `samples/`. Events are dated from today, so some are always to come |
| `database/organizer.js` | Lists accounts, and makes someone an organizer |
| `database/demo.js` | Fills the demo's own database, and makes Ploy Sample its organizer |
| `database/migrate.js` | Converts a database with the 2018 names |

## Tests and tools

| File | What it does |
| --- | --- |
| `client/test/`, `server/test/`, `e2e/` | See [testing](testing.md) |
| `e2e/docs/screenshots.js` | Takes the pictures of the [user journey](user-journey.md) and the [design system](design-system.md), and `client/public/share.jpg` for shared links |
| `e2e/docs/components.js` | Makes the [component map](component-map.md) and its video. `componentMaps.js` says where each component is on each page, and `findComponents.js` finds its file |
| `e2e/docs/guides.js` | Makes the [step-by-step guides](how-to.md) and their videos. The steps are in `guideSteps.js`, and `highlight.js` draws the yellow frames |
| `e2e/docs/video.js` | Records a page, and saves it as MP4 with ffmpeg |
| `e2e/docs/checkSnippets.js` | Compares the code shown in the guides with the real code |
| `vitest.config.js`, `playwright.config.js` | Settings of the tests |
| `eslint.config.js`, `.prettierrc.json` | Finding mistakes, and formatting |
| `start-local.sh` | Installs, builds and runs the site in one go |
| `start-demo.sh` | Runs a practice copy with a database of its own, to show to others |
| `.github/workflows/ci.yml` | What GitHub checks on every change |

## Naming

| Thing | Rule | Example |
| --- | --- | --- |
| Components and models, and their files | A noun, each word capitalized | `StoryCard.jsx`, `Post.js` |
| Pages | End in `Page` | `ProfilePage` |
| Other files, functions and variables | camelCase. Functions start with a verb | `loadPost`, `deleteUnusedImages` |
| True or false | Start with `is` or `has` | `isSaving` |
| Functions given to components | Start with `on`. The functions that handle them start with `handle` | `onSave`, `handleKeyDown` |
| Fixed values | Capitals | `THIRTY_DAYS_IN_MS` |
| Collections | Plural | `posts` |
| Fields | camelCase, the same in the database, the API and the forms | `coverImageUrl` |
| Dates and addresses | End in `At` or `Date`, and `Url` | `createdAt`, `publishedAt`, `startDate`, `avatarUrl` |
| CSS classes | Lowercase with dashes, named after the component | `.story-card` |

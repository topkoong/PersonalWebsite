# What changed since 2018

The site began in 2018 as Theerut's personal website. At the end of 2026 it was rebuilt as a community site for
developers. This page compares the two.

"2018" means the last commit of that year, [`94aeb31`](../../../tree/94aeb31) from May 6, 2018. Everything
below was checked against that code.

## In short

- **A personal site became a community site.** Anyone can read, members publish, and Theerut is the main
  organizer.
- **People can only change their own work.** In 2018, anyone who signed in could edit or delete everybody's.
- **It has a new design**, with movement, that also works on phones.
- **It has new parts:** events, uploaded pictures, author pages, and tools for the organizer.
- **Every library is current**, and several are gone.
- **It is tested and documented.** In 2018 it had no tests and no documentation of its own.

## For people who use the site

| | 2018 | Now |
| --- | --- | --- |
| Purpose | A personal site: an introduction, a resume, projects and a blog | A community of developers |
| Home | A photo and one paragraph about Theerut | The newest posts, projects, events and members, below a moving board of lights |
| About | Facts about Theerut | What the community is for, its guidelines, questions and answers, and the main organizer |
| Resume | A PDF from another website, inside the page | Gone. Experience and education are on each member's profile, and the old address leads to About |
| Events | None | Meetups, talks and workshops, each with the time zone of its place |
| Author of a post | A name typed by hand, which could be anyone's | The account that published it, leading to a page with everything they published |
| A member's profile | The address asked for one person, but the server always looked up whoever was signed in | Shows the right person, to everyone |
| Pictures | Only inside the text of a post, stored as part of it | Uploaded once. Posts and projects can have a cover picture |
| Text editor | Quill | Tiptap 3, with a menu above selected text, and pictures you can paste or drop |
| Mistakes in a form | Few checks. A profile was saved without the checks that had been written for it | A message beside each field, and nothing you wrote is lost |
| Look | Materialize, a ready-made style | Its own [design system](design-system.md), inspired by The Verge |
| Accessibility | Not checked | Every public page is checked automatically, and movement can be paused |
| Search engines and shared links | Every page had the title "THEERUTTOP" and no description | Each page has its own title, description and picture, and there is a sitemap |

## Who can do what

| | 2018 | Now |
| --- | --- | --- |
| Read | Anyone | Anyone |
| Publish | Anyone with a Google account | The same |
| Keep something as a draft, or hide it again | Not possible. Everything was public at once | Its author |
| Edit or delete a post or project | **Anyone signed in, also other people's.** Editing one even made you its owner | Only its author |
| Report something | Not possible | Any member, about other people's work |
| Take down what others published | No separate role | An organizer, who gives a reason and can put it back |
| Block a member | Not possible | An organizer, who gives a reason and can unblock them |

## Safety

| | 2018 | Now |
| --- | --- | --- |
| Text of posts | Shown as it was saved | Cleaned first, so it can't run code |
| What the server accepts | Mostly anything | Every request is checked. Unknown fields are dropped |
| Sign-in | Everything about the session was in the cookie | The cookie holds only an id. The session is in the database and ends when you sign out |
| Google | Asked for name, picture and email address | Asks for name and picture only |
| Browser protection | None set | Helmet sets the usual security headers |

## For developers

| | 2018 | Now |
| --- | --- | --- |
| Node | 8 | 26 |
| React, React Router | 16, 4 | 19, 8 |
| Express, Mongoose | 4, 5 | 5, 9 |
| Building the front end | Create React App | Vite 8 |
| Data in the front end | Redux, Redux Thunk, Redux Form, axios | React Router's loaders and actions |
| Style | Materialize | Plain CSS with named colors, fonts and spacing |
| Checking input | `validator`, used for some forms | Zod, used for all of them |
| Projects | Two, installed separately | One, with two workspaces and one `npm install` |
| Settings | A file of keys that each developer had to write | Environment variables, explained in `.env.example` |
| Tests | None | 186 of the code, and 42 runs in a real browser. [96% of the lines](testing.md#coverage) |
| Checks on GitHub | None | Lint, tests and build on every change |
| Documentation | The standard text of Create React App | Guides for developers, organizers and whoever puts it online, with diagrams, screenshots and explained code |
| Sample data | None | People, posts, projects, events and pictures, with one command |

Between 2022 and 2024 only library versions changed, mostly by themselves. Some of those updates didn't fit
the 2018 code, so the 2018 versions were put back to run the old site once more
([`b6db555`](../../../tree/b6db555457b1f2b5a3b9b7d3a03c5fe6256d423e)) before the rebuild.

## In the database

`events`, `images`, `reports` and `sessions` are new. Names became consistent, such as `_user` to `author` and `datePosted` to
`createdAt`. The full list, and the command that converts an old database, is in
[the database guide](database.md#converting-an-old-database).

## Addresses

| 2018 | Now |
| --- | --- |
| `/project`, `/project/:id` | `/projects`, `/projects/:id` |
| `/admin` | `/account` |
| `/resume` | `/about` |
| `/blog`, `/profiles`, `/about` | The same |

The old ones still work: they lead to the new ones.

## What is still missing

The old database and the real posts in it were not found, so the site shows sample content.
[What is missing](developer-guide.md#what-is-missing) lists the rest.

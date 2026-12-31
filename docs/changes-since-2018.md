- [In short](#in-short)
- [New features](#new-features)
- [Bugs fixed](#bugs-fixed)
- Side by side: [for people who use the site](#for-people-who-use-the-site), [who can do what](#who-can-do-what),
  [safety](#safety), [for developers](#for-developers), [database](#in-the-database), [addresses](#addresses)
- [What is still missing](#what-is-still-missing)

## In short

- **A personal site became a community site.** Anyone can read, members publish, and Theerut is the main
  organizer.
- **People can only change their own work.** In 2018, anyone who signed in could edit or delete everybody's.
- **It has a new design**, with movement, that also works on phones.
- **It has new parts:** events, uploaded pictures, author pages, and tools for the organizer.
- **Every library is current**, and several are gone.
- **It is tested and documented.** In 2018 it had no tests and no documentation of its own.

## New features

None of these existed in 2018, apart from a simpler text editor (Quill). The guides show how to use them, step by step.

| | Feature | What it does | Guide |
| --- | --- | --- | --- |
| **For visitors** | A community home page | The newest posts, projects, events and members, below a moving board of lights | [Look around](how-to.md#look-around) |
| | Events | Meetups, talks and workshops, on the clock of the place where they happen | [Add an event](how-to.md#add-an-event) |
| | Author pages | Everything a member published, on one page, open to everyone | [Look around](how-to.md#look-around) |
| | Sharing and search | A title, description and picture for every page, and a sitemap | |
| | Phones and accessibility | Every page works on a phone and with a keyboard, and movement can be paused | |
| **For members** | Drafts | Save something that only you can see, and publish it later | [Save a draft](how-to.md#save-a-draft-and-publish-it-later) |
| | Hide and show | Make something you published a draft again, instead of deleting it | [Hide something](how-to.md#hide-something-you-published) |
| | My account | Everything you made in one list, with whether others can see it | [Hide something](how-to.md#hide-something-you-published) |
| | Uploaded pictures | A cover picture for posts and projects, and pictures you can paste or drop into the text | [Write a post](how-to.md#write-a-post) |
| | A new text editor | Tiptap 3, with a menu above selected text | [Write a post](how-to.md#write-a-post) |
| | Reporting | Tell the organizers about something that breaks the guidelines | [Report something](how-to.md#report-something) |
| **For organizers** | The Organizer page | Reports, what was taken down, and who is blocked | [Handle a report](how-to.md#handle-a-report) |
| | Take down and put back | Hide someone's post, project or event with a reason. Nothing is deleted | [Take something down](how-to.md#take-something-down-and-put-it-back) |
| | Block and unblock | Stop a member from publishing, with a reason | [Block a member](how-to.md#block-a-member-and-unblock-them) |
| **For developers** | Tests | Of the code, and of the site in a real browser | [Testing](testing.md) |
| | Sample data and sign-in as a sample person | A full site on your own computer, without a Google key | [Runbook](runbook.md#part-1-on-your-own-computer) |
| | Guides made from the real site | Pictures, videos and a component map that are made again with one command | [Component map](component-map.md) |

## Bugs fixed

All of these were found in the 2018 code. The last column is where it is done right now.

| | What went wrong in 2018 | Now | Code |
| --- | --- | --- | --- |
| **Other people's work** | Anyone signed in could edit or delete everyone's posts and projects | Only the author can | [`contentController.js`](../server/src/controllers/contentController.js) |
| | Editing a post made you its owner, and changed its date to today | The author and the date stay | [`contentController.js`](../server/src/controllers/contentController.js) |
| | A project's page named whoever was reading it as the creator | It names the author | [`ProjectPage.jsx`](../client/src/pages/ProjectPage.jsx) |
| | Visitors saw a **Delete** button on every post and project. For anyone signed in it worked at once, without asking | Only the author sees it, and the browser asks first | [`DeleteButton.jsx`](../client/src/components/forms/DeleteButton.jsx) |
| **Profiles** | Editing a profile saved nothing | It is saved | [`profileController.js`](../server/src/controllers/profileController.js) |
| | Every profile's address showed the profile of whoever was signed in, and failed for visitors | It shows the right person, to everyone | [`profileService.js`](../server/src/services/profileService.js) |
| | Deleting a job looked for it among the schools, and the other way around. It wasn't there, so the **last** entry was deleted instead | The entry you chose is deleted | [`profileController.js`](../server/src/controllers/profileController.js) |
| | One person could create several profiles, and two people could have the same handle | One profile for each person, and one person for each handle | [`Profile.js`](../server/src/models/Profile.js) |
| | The checks for a new profile were written but switched off, and those for a school were never used | Every field is checked | [`profileSchemas.js`](../server/src/validation/profileSchemas.js) |
| | A link to a GitHub repository led to an address on this site | It leads to GitHub | [`GithubRepos.jsx`](../client/src/components/people/GithubRepos.jsx) |
| **Accounts** | Deleting your account removed the profile but not the account, and the page never got an answer | The account, profile and drafts are deleted | [`accountService.js`](../server/src/services/accountService.js) |
| | When Google sign-in failed to save an account, the code that handled the error failed too | The error is handled | [`passport.js`](../server/src/config/passport.js) |
| **Pages** | An address that doesn't exist showed an empty page | "Page not found", also for search engines | [`ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx) |
| | A wrong id in an address gave an empty answer or an error on the server | A clear "not found" | [`errorHandler.js`](../server/src/middleware/errorHandler.js) |
| **Safety** | The text of a post was shown as it was saved, so it could run code in the reader's browser | It is cleaned first | [`PostPage.jsx`](../client/src/pages/PostPage.jsx) |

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
| Documentation | The standard text of Create React App | Guides for developers, organizers and whoever puts it online, with diagrams, screenshots, videos and explained code |
| Sample data | None | People, posts, projects, events and pictures, with one command |

Between 2022 and 2024 only library versions changed, mostly by themselves. Some of those updates didn't fit
the 2018 code, so the 2018 versions were put back to run the old site once more
([`88b3046`](../../../tree/88b3046a22a9861ba9b7b0f2f4fc7db41fff5403)) before the rebuild.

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

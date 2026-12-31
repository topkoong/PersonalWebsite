# Theeruttop

A community site for developers. Members publish **posts** and **projects**, announce **events**
such as meetups and talks, and have a public **profile**. Theerut Foongkiatcharoen is the main
organizer.

![The home page](docs/images/journey/01-home.jpg)

"Theeruttop" is the name until the community has one of its own. It is one line in
[`content.js`](client/src/content.js).

## Who can do what

| | Visitor | Signed in | Its author | Organizer |
| --- | :-: | :-: | :-: | :-: |
| Read posts, projects and events | ✓ | ✓ | ✓ | ✓ |
| See any author's profile, and everything they published | ✓ | ✓ | ✓ | ✓ |
| Publish posts and projects, with pictures, and add events | | ✓ | ✓ | ✓ |
| Create and edit their own profile | | ✓ | ✓ | ✓ |
| Report a post, project or event to the organizers | | ✓ | | |
| Edit or delete a post, project or event | | | ✓ | |
| Take down a post, project or event, and put it back | | | | ✓ |
| Read reports, and block or unblock a member | | | | ✓ |

Reading never needs an account. Signing in, with Google, is for publishing. An organizer can hide what
breaks the guidelines and block someone, but never edits or deletes someone else's work. Someone who is blocked
can still read, and delete their own work. [Organizers](docs/developer-guide.md#organizers)
explains how, and how to become one.

## Documentation

New here? Read them in this order.

| Read this | To learn |
| --- | --- |
| 1. [User journey](docs/user-journey.md) | What people do on the site, with screenshots |
| 2. [Developer guide](docs/developer-guide.md) | How it works, the rules, and how to make common changes |
| 3. [Code tour](docs/code-tour.md) | What every file does, how they connect, and what renders where |
| [Design system](docs/design-system.md) | Colors, type, spacing, motion and components |
| [Database](docs/database.md) | Collections, fields and how they relate, and converting an old database |
| [Testing](docs/testing.md) | The tests, and how much they cover |
| [Diagrams](docs/diagrams.md) | Architecture, journey and sequences |
| [Client](client/README.md), [server](server/README.md) | A short summary of each, and the API |
| [What changed since 2018](docs/changes-since-2018.md) | The first version compared with this one |

The first version is from 2018. It is still in the history, at
[`b6db555`](../../tree/b6db555457b1f2b5a3b9b7d3a03c5fe6256d423e).

## Run it

You need [Node 26](https://nodejs.org) and [MongoDB](https://www.mongodb.com/docs/manual/installation/)
running on your computer.

```bash
./start-local.sh
```

This installs what's missing, builds the site and runs it at <http://localhost:5050>.
A new database is empty, so add sample people, posts, projects, events and pictures:

```bash
npm run seed
```

`npm run seed:remove` takes them out again.

To publish something, choose **Sign in** and pick one of the sample people. You don't need
Google for this on your own computer.

## Change it

```bash
npm install
[ -f .env ] || cp .env.example .env
npm run dev
```

Open <http://localhost:3000>. The page updates as you edit.

| To change | Edit |
| --- | --- |
| The community's name, the words on the main pages and in search results, the main organizer | `client/src/content.js` |
| Colors and fonts | `client/src/styles/tokens.css` |
| Movement | `client/src/styles/motion.css`, and `client/src/components/home/ledBoard.js` for the board on Home |
| Which pages exist | `client/src/routes.jsx` |
| What the API accepts | `server/src/validation/` |

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the server and the front end, and reloads on changes |
| `npm run build` | Builds the front end into `client/dist` |
| `npm start` | Runs the server, which also serves the built front end |
| `npm test` | Tests the server and the front end. Needs MongoDB, and uses a database of its own |
| `npm run test:coverage` | The same, and measures coverage: **96%** of lines ([details](docs/testing.md#coverage)) |
| `npm run test:e2e` | Tests the site in a real browser |
| `npm run lint` | Checks for mistakes and formatting |
| `npm run format` | Fixes the formatting |
| `npm run docs:screenshots` | Takes the pictures in `docs/images` again, and the one for shared links |
| `npm run organizer` | Lists the accounts. Add an id, as in `npm run organizer -- <id>`, to make that person an organizer |
| `npm run migrate` | Converts a database with the 2018 names. [Back it up first](docs/database.md#converting-an-old-database) |

## Settings

All settings are environment variables, described in [.env.example](.env.example).
On your own computer, `DEV_LOGIN=true` lets you sign in as any sample person. For real accounts, set
`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and add `http://localhost:5050/auth/google/callback` as a
redirect address in the [Google console](https://console.cloud.google.com/auth/clients). Both ways can be on at once.

## Put it online

Any host that runs Node works. Set `NODE_ENV=production`, `SITE_URL`, `MONGO_URI`,
`SESSION_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then run
`npm ci`, `npm run build` and `npm start`. In the Google console, add
`https://your-domain/auth/google/callback` as a redirect address. The host must
provide HTTPS, because sign-in cookies are only sent over HTTPS in production.

`SITE_URL` is the public address, such as `https://your-domain`. Search engines and link previews need it.
Once the site is up, add it to [Google Search Console](https://search.google.com/search-console) and hand in
`https://your-domain/sitemap.xml`. Run `npm run seed:remove` first if the database holds the sample people.

GitHub Actions lints, tests and builds every pull request. Dependabot suggests
library updates weekly. Small ones are set to merge once the checks pass, and
major versions wait for you.

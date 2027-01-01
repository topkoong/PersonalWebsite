# Theeruttop

A community site for developers. Members publish **posts** and **projects**, announce **events**
such as meetups and talks, and have a public **profile**. Theerut Foongkiatcharoen is the main
organizer.

![The home page](docs/images/journey/01-home.jpg)

"Theeruttop" is the name until the community has one of its own. It is one line in
[`content.js`](client/src/content.js).

## Start here

| You want to | Read |
| --- | --- |
| **Use the site**, step by step | [How to](docs/how-to.md): 14 guides with the button to press highlighted, each also as a video |
| **See what changed** | [What changed since 2018](docs/changes-since-2018.md): [new features](docs/changes-since-2018.md#new-features) and [bugs fixed](docs/changes-since-2018.md#bugs-fixed) |
| **Find the code of something you see** | [Component map](docs/component-map.md): every page with the name and file of each component on it, also [as a video](docs/videos/component-tour.mp4) |
| **See what the site does** | [User journey](docs/user-journey.md): every step, with screenshots |
| **Set it up for the first time**, or put it online | [Runbook](docs/runbook.md): from an empty computer to a running site, then any host, with examples for a server of your own, AWS, Azure and Vercel |
| **Make someone the admin** | [Set up the admin](docs/admin-setup.md): from a fresh copy to an organizer account that works |
| **Show the site to someone** | `./start-demo.sh` runs a practice copy at <http://localhost:5070>, with [an organizer ready](docs/admin-setup.md#the-quick-way-the-demo) |
| **Look after the community** | [Organizer's guide](docs/organizer-guide.md): reports, taking down, blocking, the data and backups |
| **Know what is allowed, and why** | [Business rules](docs/business-rules.md): every rule, and the code that enforces it |
| **Understand the architecture** | [Solution design](docs/solution-design.md): needs, decisions, security and limits. [C4 model](docs/c4-model.md): from the big picture to the code. [All diagrams](docs/diagrams.md), with the sequence diagrams |
| **Change the code** | The five steps below |

**For developers**, in this order:

1. Get it running with [part 1 of the runbook](docs/runbook.md#part-1-on-your-own-computer).
2. [Developer guide](docs/developer-guide.md): how it works, and how to make common changes.
3. [Business rules](docs/business-rules.md): what must stay true.
4. [The code, explained with snippets](docs/code-explained.md): the real code of each part, and what it does.
5. [Code tour](docs/code-tour.md): what every file does, and what renders where.

To look things up: [database](docs/database.md) · [diagrams](docs/diagrams.md) · [design system](docs/design-system.md) ·
[testing](docs/testing.md) · [API](server/README.md#api) · [front end](client/README.md) ·
[component map](docs/component-map.md)

[![Writing a post, with every button to press highlighted](docs/videos/write-a-post.gif)](docs/how-to.md#write-a-post)

*Part of the [step-by-step guides](docs/how-to.md): writing a post.*

## Who can do what

| | Visitor | Member | Its author | Organizer |
| --- | :-: | :-: | :-: | :-: |
| Read what is published, and see every author's profile | ✓ | ✓ | ✓ | ✓ |
| Publish posts, projects and events, or save them as a draft | | ✓ | ✓ | ✓ |
| Report a post, project or event | | ✓ | | |
| Edit, hide or delete a post, project or event | | | ✓ | |
| Take one down and put it back, read reports, block a member | | | | ✓ |

Reading never needs an account. Signing in, with Google, is for publishing. The [business rules](docs/business-rules.md) have the
details, such as what someone who is blocked can still do.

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
| `npm run lint` | Checks for mistakes, formatting, and whether the code shown in the guides is still the same |
| `npm run format` | Fixes the formatting |
| `npm run docs:screenshots` | Takes the pictures of the user journey and the design system again, and the one for shared links |
| `npm run docs:components` | Makes the [component map](docs/component-map.md) again, with its pictures and video. Needs [ffmpeg](https://ffmpeg.org) |
| `npm run docs:guides` | Makes the [step-by-step guides](docs/how-to.md) again, with their pictures and videos. Needs ffmpeg |
| `npm run organizer` | Lists the accounts. Add an id, as in `npm run organizer -- <id>`, to make that person an organizer |
| `npm run migrate` | Converts a database with the 2018 names. [Back it up first](docs/database.md#converting-an-old-database) |

## Settings

All settings are environment variables, described in [.env.example](.env.example).
On your own computer, `DEV_LOGIN=true` lets you sign in as any sample person. For real accounts, set
`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and add `http://localhost:5050/auth/google/callback` as a
redirect address in the [Google console](https://console.cloud.google.com/auth/clients). Both ways can be on at once.

## Put it online

Follow the [runbook](docs/runbook.md#part-2-before-you-go-online). It works for any host that runs Node.js, and also covers updates,
going back to an earlier version, and backups.

## On GitHub

GitHub Actions lints, tests and builds every pull request. Dependabot suggests
library updates weekly. Small ones are set to merge once the checks pass, and
major versions wait for you.

The first version of the site is from 2018. It is still in the history, at
[`88b3046`](../../tree/88b3046a22a9861ba9b7b0f2f4fc7db41fff5403).

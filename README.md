# Theeruttop

A small community site run by Theerut Foongkiatcharoen. People publish **posts** and
**projects** here, and every author has a public **profile**. It also has a few pages
about Theerut: About, Resume, and a short introduction on the home page.

## Who can do what

| | Visitor | Signed in | Author of the entry |
| --- | :-: | :-: | :-: |
| Read posts and projects | ✓ | ✓ | ✓ |
| See any author's profile, and everything they published | ✓ | ✓ | ✓ |
| Publish posts and projects, with pictures | | ✓ | ✓ |
| Create and edit their own profile | | ✓ | ✓ |
| Edit or delete a post or project | | | ✓ |

Reading never needs an account. Signing in, with Google, is for publishing. There is no
administrator: nobody can change what someone else published, not even Theerut.

## Documentation

| Read this | To learn |
| --- | --- |
| [docs/developer-guide.md](docs/developer-guide.md) | How everything works, how to make common changes, what is missing. **Start here** |
| [docs/diagrams.md](docs/diagrams.md) | System architecture, user journey, and sequence diagrams |
| [client/README.md](client/README.md) | The files of the front end |
| [server/README.md](server/README.md) | The files of the server, the API and the database |

The first version is from 2018. It is kept on the
[`original-2018`](../../tree/original-2018) branch.

## Run it

You need [Node 26](https://nodejs.org) and [MongoDB](https://www.mongodb.com/docs/manual/installation/)
running on your computer.

```bash
./start-local.sh
```

This installs what's missing, builds the site and runs it at <http://localhost:5050>.
A new database is empty, so add sample people, posts, projects and pictures:

```bash
npm run seed
```

`npm run seed:remove` takes them out again.

To publish something, choose **Sign in** and pick one of the sample people. You don't need
Google for this on your own computer.

## Change it

```bash
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:3000>. The page updates as you edit.

| To change | Edit |
| --- | --- |
| The site's name, the words on Home and About, the photo, the resume | `client/src/content.js` |
| Colors and fonts | the top of `client/src/styles/base.css` |
| Which pages exist | `client/src/router.jsx` |
| What the API accepts | `server/src/schemas.js` |

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the server and the front end, and reloads on changes |
| `npm run build` | Builds the front end into `client/dist` |
| `npm start` | Runs the server, which also serves the built front end |
| `npm test` | Tests the API. Needs MongoDB, and uses its own `personal-website-test` database |
| `npm run lint` | Checks the code for mistakes |

## Settings

All settings are environment variables, described in [.env.example](.env.example).
Google sign-in is optional. Without it, `DEV_LOGIN=true` lets you sign in as
any sample person on your own computer.

## Put it online

Any host that runs Node works. Set `NODE_ENV=production`, `MONGO_URI`,
`SESSION_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then run
`npm ci`, `npm run build` and `npm start`. In the Google console, add
`https://your-domain/auth/google/callback` as a redirect address. The host must
provide HTTPS, because sign-in cookies are only sent over HTTPS in production.

GitHub Actions lints, tests and builds every pull request. Dependabot suggests
library updates weekly. Small ones are set to merge once the checks pass, and
major versions wait for you.

# Personal website

Theerut Foongkiatcharoen's personal website: a home page, projects, a blog, and
developer profiles that people can create after signing in with Google.

The first version is from 2018. It is kept on the
[`original-2018`](../../tree/original-2018) branch.

## Run it

You need [Node 26](https://nodejs.org) and [MongoDB](https://www.mongodb.com/docs/manual/installation/)
running on your computer.

```bash
./start-local.sh
```

This installs what's missing, builds the site and runs it at <http://localhost:5050>.
A new database is empty, so add some sample entries to look at:

```bash
npm run seed
```

`npm run seed:remove` takes them out again.

## Change it

```bash
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:3000>. The page updates as you edit.

| To change | Edit |
| --- | --- |
| The words on Home and About, the photo, the resume | `client/src/content.js` |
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

## How the parts connect

```mermaid
flowchart LR
  browser["Browser<br>React app (client/)"]
  server["Express server<br>(server/)"]
  db[("MongoDB")]
  google["Google sign-in"]
  github["GitHub API"]

  browser -- "pages and /api requests" --> server
  server -- "posts, projects, profiles,<br>users, sessions" --> db
  browser -- "/auth/google" --> server
  server <-- "who is this?" --> google
  browser -- "public repositories<br>on a profile" --> github
```

- **`client/`** is everything you see. It is a React app that runs in the browser.
  See [client/README.md](client/README.md).
- **`server/`** stores the data, handles sign-in and decides who may change what.
  See [server/README.md](server/README.md).

In normal use there is one server, on port 5050. It answers `/api` and `/auth`
requests itself and sends the built React app for every other address.

During `npm run dev` there are two. Vite serves the front end on port 3000 and
passes `/api` and `/auth` requests on to the server on port 5050.

### Example: publishing a post

1. The form on `/blog/new` is sent to that page's *action* in `client/src/router.jsx`.
2. The action calls `POST /api/posts` through `client/src/api.js`.
3. The server checks that you are signed in, then checks the fields against
   `postSchema` in `server/src/schemas.js`.
4. If something is missing, the server answers with a message for each field, and
   the form shows them. Otherwise it saves the post in MongoDB.
5. The browser goes to the new post, and React Router loads it from the server.

## Settings

All settings are environment variables, described in [.env.example](.env.example).
Google sign-in is optional. Without it, `DEV_LOGIN=true` lets you sign in as a
sample user on your own computer.

## Put it online

Any host that runs Node works. Set `NODE_ENV=production`, `MONGO_URI`,
`SESSION_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then run
`npm ci`, `npm run build` and `npm start`. In the Google console, add
`https://your-domain/auth/google/callback` as a redirect address. The host must
provide HTTPS, because sign-in cookies are only sent over HTTPS in production.

GitHub Actions lints, tests and builds every pull request. Dependabot suggests
library updates weekly. Small ones are set to merge once the checks pass, and
major versions wait for you.

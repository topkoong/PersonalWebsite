# Diagrams

How the site is built, what people can do on it, and what happens behind two of
those things. The diagrams are text in [Mermaid](https://mermaid.js.org) format, so
they can be edited here and GitHub draws them.

- [System architecture](#system-architecture)
- [User journey](#user-journey)
- [Sequence: signing in](#sequence-signing-in)
- [Sequence: publishing a post](#sequence-publishing-a-post)

There are more in other documents: [how the folders connect](code-tour.md#how-it-fits-together),
[what renders where](code-tour.md#what-renders-where), and [how the database collections relate](database.md#collections). The
[user journey](user-journey.md) also exists with screenshots.

## System architecture

```mermaid
flowchart TB
  subgraph browser["Browser (client/)"]
    pages["Pages<br>React"]
    routes["Loaders and actions<br>React Router"]
    pages <--> routes
  end

  subgraph server["Express server (server/)"]
    session["Session<br>who is signed in"]
    auth["Sign-in<br>/auth and /api/session"]
    api["Posts, projects, events,<br>profiles, pictures<br>/api"]
    checks["Checks<br>signed in, author,<br>valid fields"]
    files["Pages<br>client/dist, with a title and<br>description for each"]
    session --> auth
    session --> api
    api --> checks
  end

  db[("MongoDB<br>users, sessions, profiles,<br>posts, projects, events, images")]
  google["Google sign-in"]
  github["GitHub API"]

  routes -- "JSON requests<br>with the session cookie" --> session
  pages -- "loads HTML, CSS<br>and JavaScript" --> files
  auth <-- "confirms who you are" --> google
  session <--> db
  auth <--> db
  checks <--> db
  files -- "looks up the post,<br>event or person" --> db
  pages -- "public repositories<br>on a profile" --> github
```

There is one server and one database. The server sends the front end to the browser,
with a title and description for [search engines](developer-guide.md#search-engines-and-shared-links),
and the front end then asks the same server for data.

During `npm run dev`, Vite serves the front end on port 3000 instead, and passes
`/api` and `/auth` requests to the server on port 5050.

## User journey

```mermaid
flowchart LR
  home(["Open the site<br>Home: the latest posts,<br>projects and events"])
  home --> about
  home -- "to publish" --> signin["Sign in<br>with Google"] --> account

  subgraph visitor["Anyone can read, without an account"]
    about["About the community"]
    projects["Projects"] --> project["Read a project"]
    blog["Blog"] --> post["Read a post"]
    events["Events"] --> event["See when and where"]
    people["Members"] --> profile["Member's profile<br>and everything they published"]
    project -- "author's name" --> profile
    post -- "author's name" --> profile
    event -- "host's name" --> profile
  end
  home --> projects
  home --> blog
  home --> events
  home --> people

  subgraph member["Members can publish"]
    account["My account"]
    account --> own["Create or edit<br>your profile"] --> history["Add experience<br>and education"]
    account --> write["Write a post"] --> manage["Publish it or keep a draft.<br>Edit, hide or delete it later"]
    account -- "organizers" --> moderate["Organizer page<br>Take down what breaks<br>the guidelines, or put it back.<br>Block a member"]
    report["Report what breaks<br>the guidelines"] --> moderate
    account --> add["Add a project"] --> manage
    account --> addEvent["Add an event"] --> manage
    account --> leave["Sign out, or<br>delete your account"]
  end
```

New posts, projects, events and profiles show up on the pages anyone can read. Reading needs no account. Deleting an
account removes the profile and the drafts, while what was published stays on the site.

## Sequence: signing in

```mermaid
sequenceDiagram
  actor person as Person
  participant browser as Browser
  participant server as Express server
  participant google as Google
  participant db as MongoDB

  person->>browser: Continue with Google
  browser->>server: GET /auth/google
  server-->>browser: Go to Google
  browser->>google: Open the sign-in page
  person->>google: Choose an account
  google-->>browser: Go back with a one-time code
  browser->>server: GET /auth/google/callback
  server->>google: Exchange the code for name and picture
  google-->>server: Name and picture
  server->>db: Find the user by Google id, or create one
  server->>db: Save the session
  server-->>browser: Session cookie, go to /account
  browser->>server: GET /api/session, /api/profile and /api/posts/mine
  server-->>browser: Who is signed in, and their profile
  browser-->>person: My account
```

`DEV_LOGIN=true` adds a choice of sample people, which skips the Google steps.
That works only on your own computer.

## Sequence: publishing a post

```mermaid
sequenceDiagram
  actor person as Person
  participant browser as Browser
  participant server as Express server
  participant db as MongoDB

  opt With a picture
    person->>browser: Choose a picture
    browser->>server: POST /api/images
    server->>db: Save the picture with its owner
    server-->>browser: The picture's address
  end
  person->>browser: Publish post
  browser->>server: POST /api/posts with the session cookie
  server->>db: Look up the session and user

  alt Not signed in
    server-->>browser: 401 Please sign in first
    browser-->>person: Message above the form
  else A field is missing or wrong
    server-->>browser: 400 with a message for each field
    browser-->>person: Messages beside the fields, text kept
  else Everything is fine
    server->>db: Save the post with its author
    server-->>browser: 201 with the new post
    browser->>server: GET /api/posts/:id
    server->>db: Find the post
    server-->>browser: The post, with the author's name and profile
    browser->>browser: Remove unsafe HTML
    browser-->>person: The published post
  end
```

**Save as draft** sends the same request with `isDraft: true`. The post is then only for its author until they publish it.

Projects, events and profiles are saved the same way. For edits and deletions, the server also
looks for one with both that id and that author. If there is none, it answers 404.

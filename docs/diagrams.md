# Diagrams

Every diagram of the site, and where to find it. They are text in [Mermaid](https://mermaid.js.org) format, so
they can be edited here and GitHub draws them.

| Diagram | Answers |
| --- | --- |
| [System architecture](#system-architecture) | What are the parts, and how do they connect? |
| [C4 model](c4-model.md) | The same in four steps, from the [context](c4-model.md#level-1-context) and the [containers](c4-model.md#level-2-containers) to the [code](c4-model.md#level-4-code) |
| [Component diagram](c4-model.md#level-3-components) | What is inside the server, and inside the front end? |
| [Solution design](solution-design.md) | Why is it built this way, how is it protected, and what are the limits? |
| [Deployment](c4-model.md#deployment) | Where does each part run? |
| [Sequence diagrams](#sequence-diagrams) | What happens, step by step, when someone does something? |
| [User journey](#user-journey) | What can people do here? Also [with screenshots](user-journey.md) |
| [Database](database.md#collections) | What is stored, and how is it related? |
| [The life of a post](business-rules.md#the-life-of-a-post-project-or-event) | When is something a draft, published or taken down? |
| [Folders](code-tour.md#how-it-fits-together) and [pages](code-tour.md#what-renders-where) | Where is the code for it? |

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
    api["Posts, projects, events, profiles,<br>pictures, reports, blocking<br>/api"]
    checks["Checks<br>signed in, not blocked, organizer,<br>valid fields, author"]
    files["Pages<br>client/dist, with a title and<br>description for each"]
    session --> auth
    session --> api
    api --> checks
  end

  db[("MongoDB<br>users, sessions, profiles, posts,<br>projects, events, images, reports")]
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

## Sequence diagrams

- [Opening a page](#opening-a-page)
- [Signing in](#signing-in)
- [Publishing a post](#publishing-a-post)
- [Editing, hiding and deleting](#editing-hiding-and-deleting)
- [Reporting and taking down](#reporting-and-taking-down)
- [Blocking a member](#blocking-a-member)
- [Deleting an account](#deleting-an-account)

Projects and events work like posts in all of them.

### Opening a page

```mermaid
sequenceDiagram
  actor person as Person
  participant browser as Browser
  participant server as Express server
  participant db as MongoDB

  person->>browser: Open /blog/:id
  browser->>server: GET /blog/:id
  server->>db: Find the post, if it is public
  db-->>server: The post, or nothing
  server-->>browser: index.html with the title and description
  browser->>server: GET the JavaScript, styles and fonts
  server-->>browser: Files from client/dist
  par Who is it?
    browser->>server: GET /api/session
    server-->>browser: The signed-in person, or nobody
  and What to show
    browser->>server: GET /api/posts/:id
    server->>db: Find the post with its author
    server-->>browser: The post, or 404
  end
  browser->>browser: Remove unsafe HTML
  browser-->>person: The page
  Note over person,db: From now on, moving between pages only fetches data
```

### Signing in

```mermaid
sequenceDiagram
  actor person as Person
  participant browser as Browser
  participant server as Express server
  participant google as Google
  participant db as MongoDB

  person->>browser: Continue with Google
  browser->>server: GET /auth/google
  server->>db: Save a session with a random state
  server-->>browser: Session cookie, go to Google
  browser->>google: Open the sign-in page
  person->>google: Choose an account
  google-->>browser: Go back with a one-time code and the state
  browser->>server: GET /auth/google/callback
  server->>server: Is it the same state?
  server->>google: Exchange the code for name and picture
  google-->>server: Name and picture
  server->>db: Find the user by Google id, or create one
  server->>db: Save a new session with the user's id
  server-->>browser: New session cookie, go to /account
  browser->>server: GET /api/session, /api/profile and own work
  server-->>browser: Who is signed in, their profile and work
  browser-->>person: My account
```

`DEV_LOGIN=true` adds a choice of sample people, which skips the Google steps.
That works only on your own computer.

### Publishing a post

```mermaid
sequenceDiagram
  actor person as Member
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
  else Blocked by an organizer
    server-->>browser: 403 An organizer blocked this account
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

**Save as draft** sends the same request with `isDraft: true`. The post and its pictures are then only for its author until they publish it.

### Editing, hiding and deleting

```mermaid
sequenceDiagram
  actor author as Author
  participant browser as Browser
  participant server as Express server
  participant db as MongoDB

  author->>browser: Save changes, Make it a draft, or Delete post
  browser->>server: PUT /api/posts/:id, PUT …/visibility or DELETE
  server->>db: Find a post with this id and this author
  alt Someone else's, or gone
    db-->>server: Nothing
    server-->>browser: 404 Not found
  else Edit
    server->>db: Save the changes
    server->>db: Delete pictures it no longer uses
    server-->>browser: The post
  else Make it a draft, or publish it
    server->>db: Change isDraft
    server->>db: Hide or show its pictures
    server-->>browser: The post
  else Delete
    server->>db: Delete the post and its pictures
    server->>db: Close its reports
    server-->>browser: 204 Done
  end
```

Looking for the id **and** the author at once is what stops people from changing each other's work.

### Reporting and taking down

```mermaid
sequenceDiagram
  actor member as Member
  actor organizer as Organizer
  participant server as Express server
  participant db as MongoDB
  actor author as Author

  member->>server: POST /api/posts/:id/reports with a reason
  server->>db: Save the report
  server-->>member: Thank you
  Note over server,organizer: No message is sent. The report waits
  organizer->>server: Open the Organizer page
  server->>db: Find open reports
  server-->>organizer: What was reported, by whom and why
  alt Nothing is wrong
    organizer->>server: DELETE /api/posts/:id/reports
    server->>db: Close the reports
  else It breaks the guidelines
    organizer->>server: PUT /api/posts/:id/removal with a reason
    server->>db: Save the removal, hide the pictures
    server->>db: Close the reports
    author->>server: Open the post
    server-->>author: The post, with the reason
    member->>server: Open the post
    server-->>member: 404 Not found
    opt It was a mistake, or the author fixed it
      organizer->>server: DELETE /api/posts/:id/removal
      server->>db: Make it and its pictures public again
    end
  end
```

The browser is left out to keep the picture small. The server checks on each request that the person is an organizer.

### Blocking a member

```mermaid
sequenceDiagram
  actor organizer as Organizer
  participant server as Express server
  participant db as MongoDB
  actor member as Member

  organizer->>server: PUT /api/members/:id/block with a reason
  alt The member is an organizer
    server-->>organizer: 409 An organizer can't be blocked
  else Any other member
    server->>db: Save the block on the account
    server-->>organizer: Blocked
    member->>server: POST /api/posts
    server->>db: Load the account, with its block
    server-->>member: 403 An organizer blocked this account
    member->>server: Open My account
    server-->>member: The reason
    organizer->>server: DELETE /api/members/:id/block
    server->>db: Remove the block
    Note over server,member: The member can publish again, without signing in again
  end
```

### Deleting an account

```mermaid
sequenceDiagram
  actor member as Member
  participant server as Express server
  participant db as MongoDB

  member->>server: DELETE /api/account
  alt Blocked
    server-->>member: 403 Ask an organizer
  else Not blocked
    server->>db: Delete the drafts and their pictures
    server->>db: Delete the profile, then the account
    server->>db: End the session
    server-->>member: 204 Done, back to Home
    Note over member,db: What was published stays, with the author's name
  end
```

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

# The C4 model

The same site drawn four times, each time closer. [C4](https://c4model.com) is a common way to do this, so that everyone can stop at the level
they need.

| Level | Shows | For |
| --- | --- | --- |
| [1. Context](#level-1-context) | The site, who uses it, and the other systems it needs | Everyone |
| [2. Containers](#level-2-containers) | What runs, and how the parts talk to each other | Developers, and whoever runs the site |
| [3. Components](#level-3-components) | What is inside the server, and inside the front end | Developers |
| [4. Code](#level-4-code) | The classes behind one component | Developers who change it |
| [Deployment](#deployment) | Where each part runs | Whoever runs the site |

**How to read them:** dark blue is a person, blue is part of this site, light blue is a component inside it, and gray belongs to someone else. An
arrow points from the one that asks to the one that answers.

In C4, a "container" is something that runs or stores data, such as a program or a database. It has nothing to do with Docker.

## Level 1: Context

```mermaid
flowchart TB
  visitor["<b>Visitor</b><br>Reads, without an account"]:::person
  member["<b>Member</b><br>Publishes posts, projects and events"]:::person
  organizer["<b>Organizer</b><br>Looks after the community"]:::person

  site["<b>Theeruttop</b><br>Community site for developers"]:::system

  google["<b>Google</b><br>Confirms who someone is"]:::external
  github["<b>GitHub API</b><br>Lists public repositories"]:::external
  search["<b>Search engines and<br>link previews</b>"]:::external

  visitor -- "reads" --> site
  member -- "publishes, reports" --> site
  organizer -- "handles reports, takes down, blocks" --> site
  site -- "signs people in with" --> google
  site -- "shows a member's repositories from" --> github
  search -- "read titles and descriptions" --> site
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

The site asks Google only for a name and a picture. If GitHub doesn't answer, that part of a profile is left out and the rest works.

## Level 2: Containers

```mermaid
flowchart TB
  person["<b>Visitor, member or organizer</b>"]:::person

  subgraph site["Theeruttop"]
    spa["<b>Front end</b><br>React, React Router<br>Runs in the browser. Shows the pages and forms"]:::container
    server["<b>Server</b><br>Node.js, Express<br>Answers the API, checks every rule, sends the pages"]:::container
    db[("<b>Database</b><br>MongoDB<br>Accounts, content, pictures, sessions")]:::container
  end

  google["<b>Google</b><br>OAuth 2.0"]:::external
  github["<b>GitHub API</b>"]:::external

  person -- "uses, in a browser" --> spa
  spa -- "HTTPS, JSON<br>/api" --> server
  person -- "opens an address, signs in<br>HTTPS, HTML" --> server
  server -- "MongoDB protocol<br>Mongoose" --> db
  server -- "exchanges a one-time code<br>HTTPS" --> google
  spa -- "public repositories<br>HTTPS, JSON" --> github
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

There is **one program and one database**. The server also sends the front end to the browser, so there is no second site to host.
Pictures and sessions are in the database too, so the server keeps nothing on its own disk.

| Container | Code | Started with |
| --- | --- | --- |
| Front end | [`client/`](../client), built into `client/dist` | The browser loads it |
| Server | [`server/`](../server) | `npm start` |
| Database | Its shape is in [`server/src/models`](../server/src/models) | MongoDB, on its own |

## Level 3: Components

### Inside the server

```mermaid
flowchart TB
  spa["<b>Front end</b>"]:::container

  subgraph server["Server"]
    app["<b>App</b><br>app.js<br>Security headers, session, order of the steps"]:::component
    passport["<b>Sign-in</b><br>config/passport.js<br>Google, and who is asking"]:::component
    routes["<b>Routes</b><br>routes/<br>Which address leads where"]:::component
    guards["<b>Guards</b><br>middleware/<br>Signed in? Blocked? Organizer?"]:::component
    controllers["<b>Controllers</b><br>controllers/<br>Decide the answer"]:::component
    validation["<b>Validation</b><br>validation/, Zod<br>Is this input allowed?"]:::component
    services["<b>Services</b><br>services/<br>Accounts, pictures, profiles, reports"]:::component
    seo["<b>Page descriptions</b><br>seo/<br>Title, preview and sitemap"]:::component
    models["<b>Models</b><br>models/, Mongoose<br>What a record looks like"]:::component
  end

  db[("<b>Database</b><br>MongoDB")]:::container
  google["<b>Google</b>"]:::external

  spa -- "JSON" --> app
  app --> passport
  app --> routes
  routes --> guards
  routes --> controllers
  routes -- "for pages" --> seo
  controllers --> validation
  controllers --> services
  controllers --> models
  passport -- "finds or creates<br>the account" --> services
  passport --> google
  services --> models
  seo --> models
  models --> db
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

Posts, projects and events use the same controller, [`contentController.js`](../server/src/controllers/contentController.js). A rule
written there holds for all three. What each folder may and may not do is in the [code tour](code-tour.md#how-it-fits-together).

### Inside the front end

```mermaid
flowchart TB
  person["<b>Person</b>"]:::person

  subgraph spa["Front end"]
    routes["<b>Routes</b><br>routes.jsx<br>Which page, loader and action"]:::component
    data["<b>Loaders and actions</b><br>data/<br>Fetch before a page, send a form"]:::component
    pages["<b>Pages</b><br>pages/<br>One for each address"]:::component
    layout["<b>Layout</b><br>components/layout/<br>Header, menu, page title"]:::component
    content["<b>Stories, events, people</b><br>components/stories, events, people<br>Lists and cards"]:::component
    forms["<b>Forms</b><br>components/forms/<br>Fields and their messages"]:::component
    editor["<b>Text editor</b><br>components/editor/, Tiptap<br>Loaded only when someone writes"]:::component
    own["<b>Own work and moderation</b><br>components/account, moderation<br>Drafts, reports, notices"]:::component
    api["<b>API client</b><br>api/client.js<br>The only way to the server"]:::component
  end

  server["<b>Server</b>"]:::container
  github["<b>GitHub API</b>"]:::external

  person --> pages
  routes --> data
  routes --> pages
  pages --> layout
  pages --> content
  pages --> forms
  pages --> own
  pages --> editor
  data --> api
  forms -- "uploads a picture" --> api
  editor -- "uploads a picture" --> api
  api -- "JSON" --> server
  content -- "repositories<br>on a profile" --> github
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

Every single component, with its file and a picture of where it appears, is in the [component map](component-map.md).

## Level 4: Code

C4 advises drawing this level only where it helps. Here it is the part with the most rules: everything that can be published.

```mermaid
classDiagram
  class ContentController {
    Model
    schema
    list() listOwn() listRemoved() show()
    create() update() changeVisibility() remove()
    takeDown() putBack()
    report() dismissReports()
  }
  class ContentFields {
    title
    author
    authorName
    isDraft
    publishedAt
    removal
  }
  class Post {
    tag
    body
    coverImageUrl
  }
  class Project {
    technologies
    description
    coverImageUrl
  }
  class Event {
    startsAt
    endsAt
    timeZone
    location
  }
  class ImageService {
    saveImage()
    deleteUnusedImages()
    updateImageVisibility()
  }
  class ReportService {
    saveReport()
    closeReports()
    listOpenReports()
  }
  ContentFields <|-- Post
  ContentFields <|-- Project
  ContentFields <|-- Event
  ContentController --> Post
  ContentController --> Project
  ContentController --> Event
  ContentController ..> ImageService : uses
  ContentController ..> ReportService : uses
```

The code uses functions and plain objects, not classes. A box here is one file, or the fields that three models share (the open arrows). There is one controller for
each of the three, made by the same function. All fields are in
the [database guide](database.md#collections).

## Deployment

**On your own computer**, as it runs today:

```mermaid
flowchart LR
  subgraph mac["Your computer"]
    browser["<b>Browser</b><br>Front end"]:::container
    node["<b>Node.js 26</b><br>Server, port 5050"]:::container
    mongo[("<b>MongoDB</b><br>port 27017")]:::container
  end
  google["<b>Google</b>"]:::external
  browser -- "HTTP" --> node --> mongo
  node --> google
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

**Online, as planned.** The site isn't online yet, and no host is chosen:

```mermaid
flowchart LR
  subgraph device["Someone's phone or computer"]
    browser["<b>Browser</b><br>Front end"]:::container
  end
  subgraph host["The host: VPS, AWS or Azure"]
    proxy["<b>Front door</b><br>Handles HTTPS"]:::external
    node["<b>Node.js 26</b><br>Server"]:::container
  end
  subgraph atlas["MongoDB Atlas"]
    mongo[("<b>Database</b>")]:::container
  end
  google["<b>Google</b>"]:::external
  browser -- "HTTPS" --> proxy -- "HTTP" --> node
  node -- "TLS" --> mongo
  node -- "HTTPS" --> google
  classDef person fill:#08427b,stroke:#052e56,color:#ffffff
  classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
  classDef container fill:#2a6fb0,stroke:#1b4f80,color:#ffffff
  classDef component fill:#cfe3f7,stroke:#3b78ad,color:#10263a
  classDef external fill:#5f6670,stroke:#3f444b,color:#ffffff
```

The steps for each host are in the [runbook](runbook.md#part-3-put-it-online-on-any-host).

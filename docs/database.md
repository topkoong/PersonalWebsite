# The database

MongoDB, through Mongoose. The models in [`server/src/models`](../server/src/models) are the source of
truth, and this page explains them.

## Collections

```mermaid
erDiagram
  users ||--o| profiles : "has at most one"
  users ||--o{ posts : "writes"
  users ||--o{ projects : "builds"
  users ||--o{ events : "hosts"
  users ||--o{ images : "uploads"
  users {
    ObjectId _id
    string googleId "unique, never sent to the browser"
    string displayName
    string avatarUrl
  }
  profiles {
    ObjectId user "unique"
    string handle "unique"
    string status
    string[] skills
    string company
    string location
    string websiteUrl
    string bio
    string githubUsername
    object socialLinks "twitter, facebook, linkedin, instagram"
    object[] experience
    object[] education
  }
  posts {
    ObjectId author
    string authorName
    string title
    string tag
    string body "HTML"
    string coverImageUrl
    string coverImageAlt
  }
  projects {
    ObjectId author
    string authorName
    string title
    string[] technologies
    string description
    string coverImageUrl
    string coverImageAlt
  }
  events {
    ObjectId author
    string authorName
    string title
    date startsAt
    date endsAt
    string timeZone "such as Asia/Bangkok"
    string location
    string signUpUrl
    string description
  }
  images {
    ObjectId owner
    string contentType
    binary data
  }
```

Every record also has `createdAt` and `updatedAt`, which Mongoose fills in. A seventh collection,
`sessions`, holds who is signed in on which browser. The `connect-mongo` library manages it.

An item in `experience` has `title`, `company`, `location`, `startDate`, `endDate` and `description`. An
item in `education` has `school`, `degree`, `fieldOfStudy`, `startDate`, `endDate` and `description`. An
empty `endDate` means "until now".

## Why it looks like this

- **`author` and `authorName`.** `author` is the user's id. When posts are read, the server swaps it for
  the person's current name, picture and handle. `authorName` is a copy for when the account is deleted,
  because the post stays.
- **An event has exact moments and a `timeZone`.** The moments put events in order anywhere in the world.
  The zone is needed to show the time on the clock of the place.
- **Experience and education are inside the profile**, because they are never shown without it.
- **A picture is a separate record** with an address of its own, so a list of posts stays small and
  browsers can keep the pictures.
- **`_id` becomes `id`** in every answer of the API. `_id` is MongoDB's own habit, and the browser
  shouldn't have to know which database is used.

Indexes: `createdAt` and `author` on posts, projects and events, and unique ones on `googleId`, `user` and
`handle`.

## Converting an old database

The names below changed since 2018. The site needs the current ones. If it starts with an old
database, it says so in the terminal.

**Make a backup first.** The conversion changes the database in place, and there is no command to undo it.

```bash
mongodump --uri "<your MONGO_URI>" --out backup
npm run migrate
```

It prints how many records it converted. Running it again changes nothing. To go back, use
`mongorestore --drop --uri "<your MONGO_URI>" backup`.

| 2018 | Now |
| --- | --- |
| `blogposts` (collection) | `posts` |
| `users.image` | `avatarUrl` |
| `blogposts._user`, `projects._user` | `author` |
| `blogposts.author`, `projects.creator` | `authorName` |
| `projects.technology`, one text | `technologies`, a list |
| `datePosted`, and `profiles.date` | `createdAt` |
| `profiles._user` | `user` |
| `profiles.website` | `websiteUrl` |
| `profiles.githubusername` | `githubUsername` |
| `profiles.social` | `socialLinks` |
| `from`, `to`, `current` in experience and education | `startDate`, `endDate`. Empty means "until now" |
| `education.fieldofstudy` | `fieldOfStudy` |

Pictures were inside the text of posts in 2018. They stay there and still show. The conversion is
tested with made-up records in the 2018 format, not with the real old database, which hasn't been found.

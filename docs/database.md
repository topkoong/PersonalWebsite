# The database

MongoDB, through Mongoose. The models in [`server/src/models`](../server/src/models) are the source of
truth, and this page explains them.

- [The collections and how they connect](#collections)
- [Every relationship, one by one](#every-relationship-one-by-one)
- [What happens when something is deleted](#what-happens-when-something-is-deleted)
- [Published, draft or taken down](#published-draft-or-taken-down)
- [What happens when something is taken down](#what-happens-when-something-is-taken-down)
- [Reading related records in code](#reading-related-records-in-code)
- [Why it looks like this](#why-it-looks-like-this)
- [Converting an old database](#converting-an-old-database)

## Collections

Everything hangs on `users`. A person has an account, and everything else points back to it.

```mermaid
erDiagram
  users ||--o| profiles : "is described by"
  users |o--o{ posts : "writes"
  users |o--o{ projects : "builds"
  users |o--o{ events : "hosts"
  users |o--o{ images : "uploads"
  users |o--o{ reports : "sends"
  posts |o--o{ reports : "is reported in"
  projects |o--o{ reports : "is reported in"
  events |o--o{ reports : "is reported in"
  users |o..o{ sessions : "is signed in with"
  images |o..o{ posts : "is shown in"
  images |o..o{ projects : "is shown in"
  users {
    ObjectId _id PK
    string googleId "unique, never sent to the browser"
    string displayName
    string avatarUrl
    boolean isOrganizer "set only by a command"
    object block "only while blocked"
  }
  profiles {
    ObjectId _id PK
    ObjectId user FK "unique"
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
    ObjectId _id PK
    ObjectId author FK
    string authorName
    string title
    string tag
    string body "HTML"
    string coverImageUrl
    string coverImageAlt
    boolean isDraft "only its author sees a draft"
    date publishedAt "empty until first published"
    object removal "only while taken down"
  }
  projects {
    ObjectId _id PK
    ObjectId author FK
    string authorName
    string title
    string[] technologies
    string description
    string coverImageUrl
    string coverImageAlt
    boolean isDraft "only its author sees a draft"
    date publishedAt "empty until first published"
    object removal "only while taken down"
  }
  events {
    ObjectId _id PK
    ObjectId author FK
    string authorName
    string title
    date startsAt
    date endsAt
    string timeZone "such as Asia/Bangkok"
    string location
    string signUpUrl
    string description
    boolean isDraft "only its author sees a draft"
    date publishedAt "empty until first published"
    object removal "only while taken down"
  }
  reports {
    ObjectId _id PK
    string kind "Post, Project or Event"
    ObjectId item FK "in the collection that kind names"
    ObjectId reporter FK
    string reporterName
    string reason
    date closedAt "empty while open"
  }
  images {
    ObjectId _id PK
    ObjectId owner FK
    string contentType
    boolean isHidden
    binary data
  }
  sessions {
    string _id PK
    date expires
    string session "JSON, holds the user's id"
  }
```

How to read the lines:

| Sign | Means |
| --- | --- |
| `\|\|` | exactly one |
| `o\|` | none or one |
| `o{` | none, one or many |
| Solid line | The record holds the other one's id, in the field marked FK |
| Dotted line | A loose link: an address or a piece of text that contains the id |

Every record also has `createdAt` and `updatedAt`, which Mongoose fills in. `sessions` is different: the
`connect-mongo` library manages it, and removes a session when it expires.

Posts, projects and events can also have a `removal`, with `removedAt`, `removedBy` and `reason`. It is there only
while an organizer has [taken the item down](#what-happens-when-something-is-taken-down). In the same way, a user can have a `block`, with
`blockedAt`, `blockedBy` and `reason`.

An item in `experience` has `title`, `company`, `location`, `startDate`, `endDate` and `description`. An
item in `education` has `school`, `degree`, `fieldOfStudy`, `startDate`, `endDate` and `description`. An
empty `endDate` means "until now".

## Every relationship, one by one

| From | Field | To | How many | Required |
| --- | --- | --- | --- | :-: |
| `profiles` | `user` | `users._id` | A user has no profile or one. A profile has one user | ✓ |
| `posts` | `author` | `users._id` | A user writes any number of posts. A post has one author | ✓ |
| `projects` | `author` | `users._id` | The same | ✓ |
| `events` | `author` | `users._id` | The same. The author is the host | ✓ |
| `posts`, `projects`, `events` | `removal.removedBy` | `users._id` | None, or the organizer who took it down | |
| `reports` | `item` | `posts._id`, `projects._id` or `events._id` | An item has any number of reports. A report is about one item, and `kind` says in which collection it is | ✓ |
| `reports` | `reporter` | `users._id` | A member sends any number of reports, but only one open report about each item | ✓ |
| `users` | `block.blockedBy` | `users._id` | None, or the organizer who blocked them | |
| `images` | `owner` | `users._id` | A user uploads any number of pictures. A picture has one owner | ✓ |
| `posts`, `projects` | `coverImageUrl` | `images._id` | None or one, as the address `/api/images/<id>` | |
| `posts` | `body` | `images._id` | Any number, as addresses inside the HTML | |
| `sessions` | `session` | `users._id` | None when nobody is signed in on that browser. A user can be signed in on many | |

Three things that are easy to assume, and not so:

- **Events have no pictures and no list of guests.** An event connects only to its host. `signUpUrl` leads
  to a page somewhere else.
- **Posts, projects and events don't connect to each other**, only through the person who published them.
  That is how a profile page collects someone's work.
- **`tag`, `technologies` and `skills` are plain text**, not records of their own.

MongoDB doesn't check these links. A relational database would refuse a post whose author doesn't exist,
while here the server's code makes sure of it: it takes the author from the account that is signed in.

## What happens when something is deleted

| Deleted | Also deleted | Stays |
| --- | --- | --- |
| An account | Its profile, and its drafts with their pictures | What was published. `author` then points to nobody, and `authorName` still shows the name. Their pictures and reports stay too |
| A post or project, also a draft | Its pictures, if its author uploaded them. The server doesn't check whether another post shows the same picture | |
| An event | Nothing | |
| A post, project or event that was reported | Nothing | Its reports are closed, and stay |
| A job or school | Nothing. It is part of the profile | |

This is why the diagram shows "none or one" user for posts, projects, events and pictures. A person who
signs in again after deleting the account gets a new one, and the old posts are not connected to it.

## Published, draft or taken down

| `isDraft` | `removal` | Who sees it |
| --- | --- | --- |
| false, or missing | empty | Everyone |
| true | empty | Its author |
| false, or missing | filled | Its author and organizers |
| true | filled | Its author |

Records from before December 31, 2026 have no `isDraft` and no `publishedAt`. They count as published, and `createdAt` is used as their date.
Nothing had to be converted. `publishedAt` is set the first time and never changes, so hiding something and publishing it again doesn't
move it to the top.

To find what is public, use `PUBLIC_ONLY` from [`contentFields.js`](../server/src/models/contentFields.js) in place of writing the
conditions again.

## What happens when something is taken down

Nothing is deleted. The record gets a `removal`, and its pictures get `isHidden`. Lists, profiles, the sitemap and the
page itself then leave it out for everyone but its author and organizers. Putting it back takes both marks
away, and the rest of the record is as it was. A picture is hidden only if the author of the item uploaded it.

Taking something down also closes its reports. Blocking a member changes only their user record: what they published
stays until it is taken down.

## Reading related records in code

`populate` is Mongoose's word for swapping an id for the record it points to. The API answers with the
author already filled in:

```js
Post.findById(id).populate({
  path: 'author', // users, through posts.author
  select: 'displayName avatarUrl',
  populate: { path: 'profile', select: 'handle user' }, // profiles, through profiles.user
});
```

`profile` isn't stored on the user. It is a *virtual* field in
[`User.js`](../server/src/models/User.js), which finds the profile whose `user` is this account.

To go the other way, from a person to their work, search by `author`:

```js
Event.find({ author: userId });
```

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

Indexes: `author` on posts, projects and events, `createdAt` on posts and projects, and unique ones on
`googleId`, `user` and `handle`.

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

# Server

An [Express](https://expressjs.com) app that stores data in MongoDB through
[Mongoose](https://mongoosejs.com) and signs people in with
[Passport](https://www.passportjs.org).

## Folders

A request goes through them in this order.

```
src/
  index.js        connects to MongoDB and starts listening
  app.js          puts the app together
  config/         settings, and Google sign-in
  routes/         which address leads to which function
  middleware/     the sign-in check, and error answers
  controllers/    answers a request
  validation/     what a request may contain, checked with Zod
  services/       work that takes several steps
  seo/            titles, descriptions and the sitemap for search engines
  models/         what each record looks like in MongoDB
  database/       sample data, choosing organizers, and converting old databases
test/             tests of the API. See docs/testing.md
```

The [code tour](../docs/code-tour.md#server-files) explains every file, and
[the database](../docs/database.md) every field.

## Pages

| Address | Answer |
| --- | --- |
| Any page | The front end, with the title, description and picture of that page already in the HTML. Status 404 when there is no such page |
| `/sitemap.xml` | Every address worth finding |
| `/robots.txt` | Where the sitemap is |
| `/resume`, `/project/:id`, `/admin`, `/dashboard` | Sends old links to the current address |

[Search engines and shared links](../docs/developer-guide.md#search-engines-and-shared-links) explains it.

## API

| Address | Methods | Who |
| --- | --- | --- |
| `/api/session` | GET | anyone |
| | DELETE | anyone, signs out |
| `/api/account` | DELETE | signed in, deletes their account, profile and drafts |
| `/api/posts`, `/api/projects`, `/api/events` | GET | anyone |
| | POST | signed in. `"isDraft": true` saves a draft |
| `/api/posts/mine`, and the same for projects and events | GET | signed in. Everything of their own, also drafts and what is taken down |
| `/api/posts/:id`, `/api/projects/:id`, `/api/events/:id` | GET | anyone |
| | PUT, DELETE | the person who added it |
| `/api/posts/:id/visibility`, and the same for projects and events | PUT | the person who added it. `{ "isDraft": true }` hides it, `false` publishes it |
| `/api/posts/:id/removal`, and the same for projects and events | PUT, DELETE | an organizer. PUT takes it down and needs a `reason`, DELETE puts it back |
| `/api/posts/removed`, and the same for projects and events | GET | an organizer. Everything that is taken down |
| `/api/posts/:id/reports`, and the same for projects and events | POST | signed in, about someone else's work. Needs a `reason` |
| | DELETE | an organizer, who found nothing wrong. Closes the reports |
| `/api/reports` | GET | an organizer. The open ones |
| `/api/members/blocked` | GET | an organizer |
| `/api/members/:id/block` | PUT, DELETE | an organizer. PUT blocks and needs a `reason`, DELETE unblocks. `:id` is the user's id |
| `/api/images` | POST | signed in. The body is the picture file, up to 3 MB |
| `/api/images/:id` | GET | anyone. While its post is a draft or taken down, only its owner and organizers |
| `/api/profiles`, `/api/profiles/:handle` | GET | anyone |
| `/api/profile` | GET, PUT | signed in, their own |
| `/api/profile/experience`, `/api/profile/education` | POST | signed in, their own |
| `/api/profile/experience/:id`, `/api/profile/education/:id` | DELETE | signed in, their own |

Someone who is blocked gets 403 when they publish, edit, upload, report or delete their account.

Drafts and what was taken down are missing from every public list. A draft answers 404 to everyone but its author. What was taken
down answers 404 to everyone but its author and organizers. The [business rules](../docs/business-rules.md) say why.

Add `?author=<user id>` to `/api/posts`, `/api/projects` or `/api/events` for what one person published. A post
looks like this. `author` is `null` when the account was deleted, and `authorName` stays.

```json
{
  "id": "66f0…",
  "title": "The trash cans have learned to drive",
  "tag": "Robots",
  "body": "<p>About 2.7 million people…</p>",
  "coverImageUrl": "/api/images/66f1…",
  "coverImageAlt": "",
  "author": { "id": "66e9…", "displayName": "Kenji Sample", "avatarUrl": "", "handle": "kenji" },
  "authorName": "Kenji Sample",
  "isDraft": false,
  "publishedAt": "2026-12-28T09:00:00.000Z",
  "createdAt": "2026-12-28T09:00:00.000Z",
  "updatedAt": "2026-12-28T09:00:00.000Z"
}
```

An event is sent with the time on the clock and the time zone of the place, such as
`"startsAt": "2027-01-12T20:00", "timeZone": "Asia/Tokyo"`. The answer has the exact moment,
`"startsAt": "2027-01-12T11:00:00.000Z"`, and the same `timeZone`.

`/api/profiles/:handle` also accepts a user's id, for people without a profile.

Errors look like this. `fields` is there only when particular fields need fixing.

```json
{ "message": "Please check the highlighted fields", "fields": { "title": "Title is required" } }
```

## Signing in

1. The browser opens `/auth/google`, and the server sends it on to Google.
2. Google sends it back to `/auth/google/callback`.
3. `accountService.js` finds the user by Google id, or creates one.
4. The server saves a session in MongoDB and gives the browser a cookie with the
   session's id. The cookie lasts 30 days.

Anyone with a Google account can sign in and publish, as on the 2018
site. They can't change what others published. `npm run organizer` lets someone take things down.

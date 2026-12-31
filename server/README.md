# Server

An [Express](https://expressjs.com) app that stores data in MongoDB through
[Mongoose](https://mongoosejs.com) and signs people in with
[Passport](https://www.passportjs.org).

## Files

```
src/
  index.js          connects to MongoDB and starts listening
  app.js            puts the app together, in the order requests pass through it
  config.js         reads the environment variables
  auth.js           Google sign-in
  schemas.js        what each request may contain, checked with Zod
  models/           how each kind of record is stored
  routes/
    auth.js             session, sign in, sign out
    ownedCollection.js  posts and projects, which work the same way
    profiles.js         profiles, with their experience and education
    images.js           pictures: adding, showing, and cleaning up unused ones
  middleware/       the sign-in check and error answers
  sampleData.js     made-up people, posts and projects
  samples/          their pictures
  seed.js           adds or removes them
test/api.test.js    tests of the whole API
```

## API

| Address | Methods | Who |
| --- | --- | --- |
| `/api/session` | GET | anyone |
| `/api/logout` | POST | anyone |
| `/api/posts`, `/api/projects` | GET | anyone |
| | POST | signed in |
| `/api/posts/:id`, `/api/projects/:id` | GET | anyone |
| | PUT, DELETE | the person who added it |
| `/api/images` | POST | signed in. The body is the picture file, up to 3 MB |
| `/api/images/:id` | GET | anyone |
| `/api/profiles`, `/api/profiles/:handle` | GET | anyone |
| `/api/profile` | GET, PUT | signed in, their own |
| `/api/profile` | DELETE | signed in, deletes their account and profile |
| `/api/profile/experience`, `/api/profile/education` | POST | signed in, their own |
| `/api/profile/experience/:id`, `/api/profile/education/:id` | DELETE | signed in, their own |

`/api/posts?user=<id>` and `/api/projects?user=<id>` give what one person published.
Posts and projects arrive with their owner's name, picture and profile handle in `_user`.
`/api/profiles/:handle` also accepts a user's id, for people without a profile.

Errors look like this. `fields` is there only when particular fields need fixing.

```json
{ "message": "Please check the highlighted fields", "fields": { "title": "Title is required" } }
```

## Data

| Collection | Holds | Belongs to |
| --- | --- | --- |
| `users` | Google id, name and picture | |
| `blogposts` | title, author, tag, HTML body, picture address, date | a user, through `_user` |
| `projects` | title, technology, description, creator, picture address, date | a user, through `_user` |
| `profiles` | handle, status, skills, links, experience, education | a user, through `_user` |
| `images` | the picture files | a user, through `_user` |
| `sessions` | who is signed in on which browser | |

The names are the same as in 2018, so a database from the old site can be used by
setting `MONGO_URI`.

## Signing in

1. The browser opens `/auth/google`, and the server sends it on to Google.
2. Google sends it back to `/auth/google/callback`.
3. `auth.js` finds the user by Google id, or creates one.
4. The server saves a session in MongoDB and gives the browser a cookie with the
   session's id. The cookie lasts 30 days.

Anyone with a Google account can sign in and add their own entries, as on the 2018
site. They can't change anyone else's.

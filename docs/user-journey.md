# User journey

What people see and do, step by step, and which code is behind each step. The pictures are taken
automatically from the real site with sample people. `npm run docs:screenshots` takes them again.

| Who | Steps |
| --- | --- |
| Anyone | [1. Arrive](#1-arrive) · [2. Read](#2-read-a-post) · [3. Meet the author](#3-meet-the-author) |
| Someone who wants to publish | [4. Sign in](#4-sign-in) · [5. Dashboard](#5-the-dashboard) · [6. Write](#6-write-a-post) · [7. Publish](#7-publish) · [8. Add a project](#8-add-a-project) · [9. Fill in a profile](#9-fill-in-a-profile) |

## Reading, without an account

### 1. Arrive

![Home, with the newest post in large type](images/journey/01-home.jpg)

The newest post is the largest thing on the page. Below it are four more posts and the newest projects,
and on the right are older posts and people. The site says early what it is for, and that you only need
to sign in to publish.

- **You can** open any story, any author, or any part of the menu.
- **Behind it:** `HomePage`. `loadHome` fetches posts, projects and profiles at the same time.

On a phone, everything is in one column, and the name fills the width.

<img src="images/journey/11-home-on-a-phone.jpg" alt="Home on a phone" width="320">

### 2. Read a post

![A post with a large headline and picture](images/journey/02-read-a-post.jpg)

The headline comes first, then the author, the date and the tag, then the picture and the text.

- **You can** select the author's name to see who wrote it.
- **Behind it:** `PostPage`. It removes anything from the post that could run code before showing it.
- **If the address is wrong,** "Page not found" appears, and the menu still works.

### 3. Meet the author

![A profile with a picture, a job and posts](images/journey/03-author-profile.jpg)

A person's job, bio, links, experience and education, and everything they published here. Someone who
publishes without filling in a profile still has this page, with only their name and work.

- **Behind it:** `ProfilePage`. `loadProfile` finds the person by handle, then fetches their posts and projects.

## Publishing, with an account

### 4. Sign in

![The sign-in page with a button for each sample person](images/journey/04-sign-in.jpg)

A visitor who selects **Write a post** arrives here. Online there is one button, **Continue with
Google**. On a developer's computer there is a button for each sample person instead, as in the picture.

- **Behind it:** `SignInPage`. The server tells it which buttons to show. `signedInOnly` in
  `loaders.js` is what sends visitors here.
- After signing in, everyone goes to the dashboard.

### 5. The dashboard

![The dashboard with profile, experience and education](images/journey/05-dashboard.jpg)

The place for everything that is yours. A new person sees **Create your profile** instead of the lists.
Deleting the account is at the bottom.

- **Behind it:** `DashboardPage`.

### 6. Write a post

![The post form with the menu above a selected word](images/journey/07-write-a-post.jpg)

A title, a tag, an optional picture, and the text. Selecting text opens a small menu to format it or add
a link. Pictures can be chosen, pasted or dropped into the text.

- **Behind it:** `PostFormPage` and `RichTextEditor`. Pictures are uploaded as soon as they are chosen.

If something is missing, the form stays open, says what is wrong beside each field, and keeps what was written.

![The post form with messages beside the empty fields](images/journey/06-missing-fields.jpg)

- **Behind it:** the server checks the fields, and `Field` shows its messages.

### 7. Publish

![The published post with Edit and Delete buttons](images/journey/08-published.jpg)

The post opens right away and is the newest one on the home page. Its author sees **Edit post** and
**Delete post**. Nobody else does, and the server refuses anyone else who tries.

- **Behind it:** `useIsAuthor` shows the buttons. `ownedBy` in `contentController.js` is the real protection.

### 8. Add a project

![The project form](images/journey/09-add-a-project.jpg)

Like a post, with the technologies it was built with and a plain description.

- **Behind it:** `ProjectFormPage`.

### 9. Fill in a profile

![The profile form](images/journey/10-edit-profile.jpg)

The handle becomes the end of the profile's address. Experience and education have small forms of their
own, opened from the dashboard.

- **Behind it:** `ProfileFormPage` and `TimelineFormPage`.

## Leaving

**Sign out** is in the header. **Delete my account**, on the dashboard, asks first, then removes the
account and the profile. Posts and projects stay, with the author's name but without a link.

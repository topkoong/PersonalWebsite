# User journey

What people see and do, step by step, and which code is behind each step. The pictures are taken
automatically from the real site with sample people. `npm run docs:screenshots` takes them again.

To learn how to do something, with every button to press highlighted, see the [step-by-step guides](how-to.md) and their videos.

| Who | Steps |
| --- | --- |
| Anyone | [1. Arrive](#1-arrive) · [2. Read](#2-read-a-post) · [3. Meet the author](#3-meet-the-author) · [4. Find an event](#4-find-an-event) |
| Members | [5. Sign in](#5-sign-in) · [6. My account](#6-my-account) · [7. Write](#7-write-a-post) · [8. Publish, or keep a draft](#8-publish-or-keep-a-draft) · [9. Add a project](#9-add-a-project) · [10. Add an event](#10-add-an-event) · [11. Fill in a profile](#11-fill-in-a-profile) |
| Everyone together | [12. Take something down](#12-take-something-down) · [13. Report something](#13-report-something) · [14. Block a member](#14-block-a-member) |

## Reading, without an account

### 1. Arrive

![Home, with a board of lights that spells BUILD, and a headline](images/journey/01-home.jpg)

A board of lights spells what people do here, one word after another, and lights up under the pointer.
Below it, one sentence says what the place is, with two buttons: join, or see the events. Then come the
newest posts and projects, with the next events and the members on the right. Things rise into place
while scrolling.

- **You can** open any story, any author, or any part of the menu.
- **You can** pause the board. For people whose device asks for less motion, it stands still, as in
  these pictures.
- **Behind it:** `HomePage`, with `Hero` and `LedBoard` at the top. `loadHome` fetches everything at the
  same time. The [design system](design-system.md#motion) lists every movement.

On a phone, everything is in one column, and the name fills the width.

<img src="images/journey/13-home-on-a-phone.jpg" alt="Home on a phone" width="320">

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

- **Behind it:** `ProfilePage`. `loadProfile` finds the person by handle, then fetches their posts, projects
  and events.

### 4. Find an event

![Events to come, then past events](images/journey/04-events.jpg)

Events to come are first, the nearest at the top. Times are on the clock of the place where it happens.
An event's page has the description, the place, the host, and a **Sign up** button if the host gave a
link.

- **Behind it:** `EventsPage` and `EventPage`. `splitEvents` tells events to come from past ones.

## Publishing, with an account

### 5. Sign in

![The sign-in page with a button for each sample person](images/journey/05-sign-in.jpg)

A visitor who selects **Write a post** arrives here. Online there is one button, **Continue with
Google**. On a developer's computer there is also a button for each sample person, as in the picture.

- **Behind it:** `SignInPage`. The server tells it which buttons to show. `signedInOnly` in
  `loaders.js` is what sends visitors here.
- After signing in, everyone goes to **My account**.

### 6. My account

![My account, with everything this person made, their profile, experience and education](images/journey/06-my-account.jpg)

The place for everything that is yours. **Your work** lists each post, project and event, and says whether it is published, a draft, or taken
down, with the reason. The button beside it publishes or hides it. A new person sees **Create your profile** instead of the profile.
Deleting the account is at the bottom.

- **Behind it:** `AccountPage`, with `OwnWork` for the list. The old address `/dashboard` still leads here.

### 7. Write a post

![The post form with the menu above a selected word](images/journey/08-write-a-post.jpg)

A title, a tag, an optional picture, and the text. Selecting text opens a small menu to format it or add
a link. Pictures can be chosen, pasted or dropped into the text.

- **Behind it:** `PostFormPage` and `RichTextEditor`. Pictures are uploaded as soon as they are chosen.

If something is missing, the form stays open, says what is wrong beside each field, and keeps what was written.

![The post form with messages beside the empty fields](images/journey/07-missing-fields.jpg)

- **Behind it:** the server checks the fields, and `Field` shows its messages.

### 8. Publish, or keep a draft

![The published post with Edit and Delete buttons](images/journey/09-published.jpg)

The post opens right away and is the newest one on the home page. Its author sees **Edit post**,
**Make it a draft** and **Delete post**. Nobody else does, and the server refuses anyone else who tries.

**Save as draft**, next to **Publish post** in the form, saves it without showing it to anyone.

![A draft, with a note that only its author can see it, and the button Publish](images/journey/19-draft.jpg)

Only its author can open a draft, not even an organizer. **Publish** makes it public. A published post can become a draft again at any time,
and keeps its date when it returns. Projects and events work the same way.

- **Behind it:** `ItemActions` shows the buttons, and `VisibilityButton` publishes or hides. `ownedBy` and `canSee` in
  `contentController.js` are the real protection.

### 9. Add a project

![The project form](images/journey/10-add-a-project.jpg)

Like a post, with the technologies it was built with and a plain description.

- **Behind it:** `ProjectFormPage`.

### 10. Add an event

![The event form](images/journey/11-add-an-event.jpg)

A start, an end, the time zone, a place, and an optional link for signing up. The form suggests the time
zone of the person's own computer.

- **Behind it:** `EventFormPage`. The server refuses an end before the start.

### 11. Fill in a profile

![The profile form](images/journey/12-edit-profile.jpg)

The handle becomes the end of the profile's address. Experience and education have small forms of their
own, opened from **My account**.

- **Behind it:** `ProfileFormPage` and `TimelineFormPage`.

## Keeping it friendly

This is the short version. The [organizer's guide](organizer-guide.md) says how to do it well.

### 12. Take something down

![The form that asks for a reason](images/journey/14-take-down.jpg)

On other people's posts, projects and events, an organizer sees **Take down**. It asks for a reason, which the
author will see.

![A post that was taken down, with the reason and a button to put it back](images/journey/15-taken-down.jpg)

The post is then gone for everyone else, also from lists, and visitors get "Page not found". Its author still sees it,
with the reason, on the page and under **My account**. **Put back** makes it public again, as it was.

- **Behind it:** `TakeDownPage` and `RemovalNotice`. `requireOrganizer` on the server is the real
  protection. The guide says [how to choose an organizer](organizer-guide.md#choose-another-organizer).

### 13. Report something

![The form that asks what is wrong](images/journey/16-report.jpg)

Members see **Report** on other people's posts, projects and events. The organizers see who sent it, and the author doesn't.

![The Organizer page with a report at the top](images/journey/17-reports.jpg)

Organizers have a page of their own, **Organizer** in the menu. It lists the reports, what is taken down, and who is blocked. They open
the item, and take it down or choose **Dismiss**.

- **Behind it:** `ReportPage` and `OrganizerPage`, and `reportService.js` on the server.

### 14. Block a member

![A member's profile with the reason they are blocked, and a button to unblock them](images/journey/18-blocked.jpg)

On a member's profile, an organizer sees **Block member**, which asks for a reason. The member can then still read, and
hide or delete their own work, but not publish, edit or report. They see the reason under **My account**. Other people don't
see that someone is blocked. **Unblock** ends it.

- **Behind it:** `BlockPage` and `BlockNotice`. `requireNotBlocked` on the server is the real protection.

## Leaving

**Sign out** is in the header. **Delete my account**, at the bottom of **My account**, asks first, then removes the
account, the profile and the drafts. What was published stays, with the author's name but without a link.

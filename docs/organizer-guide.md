# The organizer's guide

For the person who looks after the community. The first half needs only the site, and no technical knowledge. The second half is about
what is behind it: the data, backups and accounts.

| On the site | Behind the site |
| --- | --- |
| [Your job in short](#your-job-in-short) | [What needs the command line](#what-needs-the-command-line) |
| [1. Open the Organizer page](#1-open-the-organizer-page) | [Choose another organizer](#choose-another-organizer) |
| [2. Handle a report](#2-handle-a-report) | [Look at the data](#look-at-the-data) |
| [3. Take something down](#3-take-something-down) | [Back up](#back-up) |
| [4. Put something back](#4-put-something-back) | [Someone asks you to delete something](#someone-asks-you-to-delete-something) |
| [5. Block a member](#5-block-a-member) | [When the site is down](#when-the-site-is-down) |
| [What members see](#what-members-see) | |

**Watch it, or follow it picture by picture:** [handle a report](how-to.md#handle-a-report),
[take something down and put it back](how-to.md#take-something-down-and-put-it-back),
[block and unblock a member](how-to.md#block-a-member-and-unblock-them).

The pictures show sample people. The exact rules are in [Business rules](business-rules.md).

## Your job in short

```mermaid
flowchart TD
  start(["Open the Organizer page"]) --> reports{"Any reports?"}
  reports -- "no" --> done(["Done"])
  reports -- "yes" --> read["Open the item and read it"]
  read --> breaks{"Does it break<br>the guidelines?"}
  breaks -- "no" --> dismiss["Dismiss"]
  breaks -- "yes" --> takedown["Take it down,<br>with a reason"]
  takedown --> again{"Does this person<br>keep doing it?"}
  again -- "no" --> done
  again -- "yes" --> block["Block the member,<br>with a reason"]
  dismiss --> done
  block --> done
```

**Every day or two:** open the Organizer page. The site doesn't send messages, so nothing tells you about a new report.

**Every week:** [back up](#back-up).

The guidelines you judge by are on the About page. To change them, edit `about.guidelines` in
[`content.js`](../client/src/content.js).

# On the site

## 1. Open the Organizer page

Sign in, and choose **Organizer** in the menu. Only organizers have it. For anyone else, the page doesn't exist.

![The Organizer page with a report from a member](images/journey/17-reports.jpg)

It has three parts:

| Part | What is there |
| --- | --- |
| **Reports** | What members reported and nobody has handled yet. If several people report the same item, it is one entry with all their reasons |
| **Taken down** | What is hidden at the moment, with the reasons |
| **Blocked members** | Who is blocked, and why |

Your own posts, projects and events are under **My account**, as for everyone.

## 2. Handle a report

1. Read the reason, and who sent it. **Keep that name to yourself.** The author doesn't learn who it was.
2. Choose the title to open the item. Read it yourself, not only the report.
3. Decide:

| You think | Do | What happens |
| --- | --- | --- |
| Nothing is wrong | **Dismiss**, on the Organizer page | The reports close. The item stays as it is, and nobody is told |
| It breaks the guidelines | **Take down**, on the item | It is hidden, and its reports close |
| You aren't sure | Leave it, and ask another organizer | The report waits. The item stays public until then |

The person who sent the report isn't told what you decided.

If a report disappears by itself, the author deleted the item or made it a draft. It returns if they publish it again.

## 3. Take something down

On the page of the post, project or event, choose **Take down**. You don't need a report for this.

![The form that asks for a reason](images/journey/14-take-down.jpg)

The author will read your reason, so write it to them: say which guideline it is about, and what would make it fine. "Advertisement" helps less
than "This only advertises a product. Tell us how you built it, and you are welcome to post it again."

![The post after it was taken down, with the reason and the button Put back](images/journey/15-taken-down.jpg)

It is now gone for everyone except its author and organizers, also from search engines and by its address. Nothing is deleted.

You can't edit what others wrote, and can't delete it. That is on purpose.

## 4. Put something back

Find it on the Organizer page under **Taken down**, open it, and choose **Put back**. It is public again, exactly as before.

Do this when you made a mistake, or when the author fixed it. Authors can edit an item while it is down, but can't put it back
themselves, and the site doesn't tell you when they changed something. They have to reach you another way. **Give people one**, for example on the
About page.

## 5. Block a member

For someone who keeps breaking the guidelines. Open their profile, by choosing their name, and choose **Block member**.

![A member's profile after blocking, with the reason and the button Unblock](images/journey/18-blocked.jpg)

- They can't publish, edit, report or change their profile. They can read, hide and delete their own items.
- They see your reason under **My account**. Other members don't see that they are blocked.
- What they published **stays**. Take down what shouldn't.
- **Unblock** is in the same place, and on the Organizer page you find everyone who is blocked.

![The Organizer page with a post that is taken down and a blocked member](images/journey/20-organizer.jpg)

A block is for one account. Someone can come back with another Google account.

## What members see

| You | The author or member sees | Everyone else sees |
| --- | --- | --- |
| Dismiss a report | Nothing | Nothing |
| Take an item down | The reason, on the item and under **My account** | "Page not found" |
| Put it back | The item as before | The item as before |
| Block someone | The reason, under **My account** | Nothing |

**Drafts.** Authors can save something as a draft. You don't see drafts, and don't need to: nobody else does either.

# Behind the site

## What needs the command line

These have no button, on purpose. They are done in a terminal, in the folder of the project, by someone who may connect to the database.
The [runbook](runbook.md) explains how to set that up.

First say which database you mean:

- **The one on your own computer:** do nothing.
- **The online one:** run this, paste its address, and press Enter. Close the terminal window when you are done.

```bash
read -rs MONGO_URI && export MONGO_URI
```

## Choose another organizer

[Set up the admin](admin-setup.md) has every step, and how to check that it worked. In short: they sign in on the site once. Then:

```bash
npm run organizer                  # lists the accounts with their ids
npm run organizer -- <id>          # makes this person an organizer
npm run organizer -- <id> --stop   # makes them a normal member again
```

It works at once. Have at least two organizers, so that someone is there when you are away.

## Look at the data

The easiest way is [MongoDB Compass](https://www.mongodb.com/products/tools/compass), a free program. Connect it to
`mongodb://127.0.0.1:27017` for your own computer, or to the online address, and open `personal-website`.

| Collection | One record is |
| --- | --- |
| `users` | An account. `isOrganizer` and `block` are here |
| `profiles` | What a member tells about themselves |
| `posts`, `projects`, `events` | An item. `isDraft` and `removal` say whether it is public |
| `reports` | A report. `closedAt` is empty while it is open |
| `images` | An uploaded picture |
| `sessions` | Someone who is signed in on a browser |

**Look, and don't change.** The site checks what people send, but Compass doesn't. The [database guide](database.md) explains every field.

In a terminal, `mongosh "$MONGO_URI"` does the same (on your own computer, `mongosh personal-website`). Some useful questions:

```js
db.reports.find({ closedAt: null }, { kind: 1, reason: 1, reporterName: 1 }); // open reports
db.users.find({ isOrganizer: true }, { displayName: 1 }); // who the organizers are
db.users.find({ block: { $ne: null } }, { displayName: 1, block: 1 }); // who is blocked, and why
db.posts.countDocuments({ isDraft: { $ne: true }, removal: null }); // how many posts are public
db.stats().dataSize / 1024 / 1024; // how full it is, in MB
```

## Back up

```bash
mkdir -p backup
mongodump --uri "${MONGO_URI:-mongodb://127.0.0.1:27017/personal-website}" --gzip \
  --archive="backup/site-$(date +%F).gz"
```

The file holds everything people wrote, including drafts, so keep it private. The runbook explains
[how to restore it](runbook.md#restore-a-backup). Practice that before you need it.

## Someone asks you to delete something

| They ask | What to do |
| --- | --- |
| "Delete my post" | They can do it: on the post, **Delete post** |
| "Delete my account" | They can do it: **My account**, at the bottom. Their published items stay, so they should delete those first |
| "Delete my account", but they are blocked | Unblock them, and ask them to do it then |
| "Delete my posts, I deleted my account already" | Nobody can do this on the site any more. Take them down, which hides them. If they must go completely, [back up](#back-up), then delete those records in Compass |
| "Someone else posted something about me" | Take it down first, so that it is hidden. Then talk |

If the law requires you to answer such a request, ask someone who knows the law. This page doesn't replace that.

## When the site is down

1. Open it on another device, to be sure that it isn't your own connection.
2. Look at the host's page for the site. Is it running? What do its messages say?
3. Look at Atlas. Is the database running, or paused?
4. Did someone just update the site? [Go back to the version before](runbook.md#go-back-to-the-version-before) first, and look for the reason after.
5. The runbook has a list of [common problems](runbook.md#when-something-goes-wrong).

**Leave the data alone while you look for the cause.** Restoring a backup is for lost data, not for a site that doesn't start.

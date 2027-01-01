# Solution design

What the site has to do, how it is built to do that, why it was built this way, and what that costs. For anyone who decides about the site, and
for developers who want the reasons.

- [The need](#the-need)
- [The solution in short](#the-solution-in-short)
- [What it must do](#what-it-must-do)
- [How well it must do it](#how-well-it-must-do-it)
- [The decisions](#the-decisions)
- [Security](#security)
- [Data](#data)
- [Running it](#running-it)
- [Limits and risks](#limits-and-risks)
- [If it grows](#if-it-grows)

## The need

Developers in a community want one place to write about what they learn, show what they build, and find the next meetup. Anyone should be able to
read without an account. Members own what they publish. A few organizers keep it friendly.

## The solution in short

One web application with one database. People sign in with Google, so the site never holds a password.

```mermaid
flowchart LR
  people(["Visitors, members,<br>organizers"]) --> front["<b>Front end</b><br>React, in the browser"]
  front -- "JSON" --> server["<b>Server</b><br>Node.js, Express<br>Every rule is checked here"]
  server --> db[("<b>MongoDB</b><br>Content, accounts,<br>pictures, sessions")]
  server -- "sign-in" --> google["Google"]
  front -- "repositories on a profile" --> github["GitHub"]
```

The details are in the [C4 model](c4-model.md), and what happens step by step is in the [sequence diagrams](diagrams.md#sequence-diagrams).

## What it must do

| Need | How | Rules |
| --- | --- | --- |
| Read everything without an account | Public pages, each with its own title for search engines | [Who may do what](business-rules.md#who-may-do-what) |
| Publish posts, projects and events | One set of code for all three, and a text editor for posts | [Publishing and drafts](business-rules.md#publishing-and-drafts) |
| Decide what is visible | Drafts that only the author can see | [The life of an item](business-rules.md#the-life-of-a-post-project-or-event) |
| Show who is behind it | A public profile for each member | [Accounts and profiles](business-rules.md#accounts-and-profiles) |
| Keep it friendly | Reports, taking down with a reason, blocking | [Reports](business-rules.md#reports), [taking down](business-rules.md#taking-something-down), [blocking](business-rules.md#blocking-a-member) |
| Leave | Members can delete their account themselves | [When something is deleted](database.md#what-happens-when-something-is-deleted) |

## How well it must do it

| Goal | What is done for it | How it is checked |
| --- | --- | --- |
| **Safe** | Every rule is checked on the server, whatever the browser shows | Automated tests for each rule |
| **Easy to change** | One job for each folder, and little code of our own | [Lint and tests](testing.md) on every change on GitHub |
| **Usable by everyone** | Works with a keyboard, on a phone, and with less movement if someone prefers that | Accessibility checks and runs on two screen sizes in a real browser |
| **Found by search engines** | Title, description and sitemap come from the server | Tests of the HTML |
| **Simple to run** | One program to start, and nothing stored on its disk | Setup, backup and restore were [rehearsed](runbook.md) |

Speed with many visitors hasn't been measured, and there is no agreed goal for it yet.

## The decisions

| Decision | Why | What it costs | Instead of |
| --- | --- | --- | --- |
| **One server for pages and API** | One thing to host and update. The sign-in cookie works without extra setup | Both are updated together | Separate sites for the two |
| **React in the browser, titles from the server** | Quick moves between pages. Search engines and link previews still get a title and text | The first visit loads the app before it shows | Next.js, which would have meant another framework |
| **MongoDB** | The 2018 site used it, so its records can be converted. A post is one record | No links enforced by the database, so the code must keep them right | PostgreSQL |
| **Sign-in with Google only** | No passwords to store, lose or reset | People without a Google account can't join | Our own passwords |
| **Sessions in the database** | A restart signs nobody out, and a session can be ended at once | A look in the database for each request of someone signed in | Tokens kept in the browser |
| **Pictures in the database** | One backup holds everything, and a hidden picture is protected like its post | The database grows faster | A file storage service |
| **Hide, don't delete** | An organizer can undo a mistake, and the author learns the reason | Hidden items take up space | Deleting at once |
| **Organizers are chosen with a command** | Nobody can give themselves the right through the site | Needs someone with access to the database | A button |
| **Tiptap for writing** | Widely used, free, and its look is ours | Its updates must be followed | [Others that were compared](developer-guide.md#why-tiptap) |

## Security

```mermaid
flowchart LR
  browser["<b>Browser</b><br>Not trusted"] -- "HTTPS<br>online" --> who
  subgraph server["Checked on the server, in this order"]
    who["Who<br>is it?"] --> may["Are they<br>allowed?"] --> valid["Is the<br>input valid?"] --> own["Is it<br>theirs?"]
  end
  own --> db[("MongoDB")]
```

| Danger | Protection |
| --- | --- |
| Someone changes another person's work | The server looks for an item with that id **and** that author |
| Code hidden in a post | It is cleaned with DOMPurify before it is shown, and a content security policy limits what can run |
| Another site acts in someone's name | The cookie is `SameSite=Lax`, and code on the page can't read it |
| A false answer during sign-in | Google's answer must carry the `state` of the same browser |
| Harmful files | Only JPEG, PNG, WebP and GIF, up to 3 MB. No SVG |
| Secrets in the code | They are settings in `.env`, which is never committed |

The [rules that must stay true](developer-guide.md#rules-that-must-stay-true) list them all. No outside expert has tested the security.

## Data

Eight collections, all tied to an account. [The database guide](database.md) has the diagram and every field.

- **Personal data:** a name and a picture from Google, and what members write about themselves. No email address and no password.
- **Leaving:** the profile, the drafts and the account are deleted. What was published stays, with the author's name.
- **Backup:** one command saves everything, [once a week](organizer-guide.md#back-up). It doesn't run by itself.

## Running it

| | Now | Online, as planned |
| --- | --- | --- |
| Where | One computer | One Node.js host and MongoDB Atlas |
| Address | `localhost:5050` | A domain, with HTTPS |
| Updates | By hand | By hand, after the checks on GitHub pass |
| Watching it | Nobody | An uptime service, which still has to be set up |

[Deployment diagrams](c4-model.md#deployment) · [Steps and examples for each host](runbook.md)

## Limits and risks

| Limit | What can happen | What to do |
| --- | --- | --- |
| No limit on publishing or uploading | Someone fills the database | Add limits **before** opening the site to strangers |
| No messages | A report waits until an organizer looks | Look every day or two. Later, send emails |
| Lists load everything at once | Slow pages with many thousands of items | Load them page by page |
| A block is for one account | Someone returns with another | Block again. There is no full solution |
| Only Google sign-in | If Google can't be reached, nobody new can sign in. Who is signed in stays so | Add a second way |
| One copy of the server | The site is down while it restarts or fails | Run two copies |
| No host chosen | The site can't be opened by others | [Choose one](runbook.md#decide) |

## If it grows

None of this is needed now. In the order in which it would likely matter:

1. **Limits** on publishing and uploading.
2. **Pages of results** instead of whole lists.
3. **Pictures in a file storage service**, when they make the database large. Only `imageService.js`, `imageController.js` and the model change.
4. **More copies of the server.** Sessions are in the database, so copies can share them. This hasn't been tried.

# Business rules

What the site allows, to whom, and why, in plain words. Each rule names the code that enforces it, so you can check it or change
it. If a rule here and the code disagree, one of them is a mistake: find out which before changing either.

- [Who is who](#who-is-who)
- [Who may do what](#who-may-do-what)
- [The life of a post, project or event](#the-life-of-a-post-project-or-event)
- [Publishing and drafts](#publishing-and-drafts)
- [Editing and deleting](#editing-and-deleting)
- [Reports](#reports)
- [Taking something down](#taking-something-down)
- [Blocking a member](#blocking-a-member)
- [Accounts and profiles](#accounts-and-profiles)
- [Events](#events)
- [Pictures](#pictures)
- [What a form accepts](#what-a-form-accepts)
- [Changing a rule](#changing-a-rule)

"Item" means a post, a project or an event. The three follow the same rules, because they share
[`contentController.js`](../server/src/controllers/contentController.js) and [`contentRoutes.js`](../server/src/routes/contentRoutes.js).

**The server enforces every rule.** The front end also hides buttons that wouldn't work, but that is only for convenience. The tables
name the server's code.

## Who is who

| Role | Who | How you become one |
| --- | --- | --- |
| **Visitor** | Anyone who isn't signed in | Open the site |
| **Member** | Anyone with an account | Sign in with Google. Nobody has to approve it |
| **Author** | The member who made an item. For that item only | Publish it, or save it as a draft |
| **Organizer** | A member who looks after the community | Someone with access to the database runs `npm run organizer`. **Never through the site**, so nobody can make themselves one |
| **Blocked member** | A member an organizer stopped from publishing | An organizer blocks them, with a reason |

## Who may do what

| | Visitor | Member | Its author | Organizer | Blocked |
| --- | :-: | :-: | :-: | :-: | :-: |
| Read what is published | ✓ | ✓ | ✓ | ✓ | ✓ |
| Publish, and save drafts | | ✓ | ✓ | ✓ | |
| See a draft | | | ✓ | | their own |
| Edit an item | | | ✓ | | |
| Publish a draft | | | ✓ | | |
| Make a published item a draft | | | ✓ | | their own |
| Delete an item | | | ✓ | | their own |
| Report an item | | ✓ | | ✓ | |
| See an item that is taken down | | | ✓ | ✓ | their own |
| Take an item down, put it back | | | | ✓ | |
| See and dismiss reports | | | | ✓ | |
| Block and unblock a member | | | | ✓ | |

Organizers are members too, so they publish and edit their own items like everyone else. An organizer sees **Take down** in place of
**Report**, because that is what a report asks for.

## The life of a post, project or event

```mermaid
stateDiagram-v2
  [*] --> Draft: Save as draft
  [*] --> Published: Publish
  Draft --> Published: the author publishes it
  Published --> Draft: the author makes it a draft
  Published --> TakenDown: an organizer takes it down
  TakenDown --> Published: an organizer puts it back
  Draft --> [*]: the author deletes it
  Published --> [*]: the author deletes it
  TakenDown --> [*]: the author deletes it
  TakenDown: Taken down
```

| State | Who sees it | In the database |
| --- | --- | --- |
| Published | Everyone | `isDraft` is false, and there is no `removal` |
| Draft | Only its author | `isDraft` is true |
| Taken down | Its author and organizers | There is a `removal`, with a reason, a date and who did it |

`isDraft` belongs to the author and `removal` to the organizers. Neither can change the other's. An item is public only when both say so.

## Publishing and drafts

| Rule | Why | Where |
| --- | --- | --- |
| Publishing needs an account, and reading never does | Everyone can look around first. An author must be a real account | `requireSignIn` in [`contentRoutes.js`](../server/src/routes/contentRoutes.js) |
| The author is always the account that is signed in | In 2018 people typed a name, which could be anyone's | `create` in [`contentController.js`](../server/src/controllers/contentController.js) |
| Nothing is checked by a person before it is published | A small community. Reports and taking down come after | |
| A new item is published, unless the author chooses **Save as draft** | | `create` |
| Only its author sees a draft. **Organizers don't** | It isn't public, so there is nothing for them to look after | `canSee`, and `PUBLIC_ONLY` in [`contentFields.js`](../server/src/models/contentFields.js) |
| A draft needs the same fields as a published item | So that publishing it later always works | [`contentSchemas.js`](../server/src/validation/contentSchemas.js) |
| The date shown is the day it was first published. Hiding it and publishing it again keeps that date | Otherwise old items could be moved to the top again and again | `setVisibility` |
| Items from before there were drafts are published, with the date they were made | Nothing may disappear because of an update | `publishedAt` in `contentFields.js` |
| Editing never changes whether something is a draft | Saving a correction shouldn't publish by accident | `update` |

## Editing and deleting

| Rule | Why | Where |
| --- | --- | --- |
| Only the author edits or deletes an item. Organizers can't either | An organizer may hide words, but never put words in someone's mouth | `ownedBy` |
| For anyone else, the answer is "Not found" and not "Not allowed" | It doesn't give away that something exists | `ownedBy`, `notFound` |
| Deleting is for good. There is no bin | | `remove` |
| Deleting an item deletes its pictures and closes its reports | Nothing is left behind | `deleteUnusedImages`, `closeReports` |

## Reports

| Rule | Why | Where |
| --- | --- | --- |
| Members report items, with a reason. Visitors can't | An organizer can judge a report better with a person behind it | `requireSignIn`, [`reasonSchema.js`](../server/src/validation/reasonSchema.js) |
| You can't report your own item | You can edit, hide or delete it | `report` in `contentController.js` |
| Reporting the same item again changes your open report | Nobody can fill the list alone | `saveReport` in [`reportService.js`](../server/src/services/reportService.js) |
| Only organizers see who reported something. The author isn't told | People must be able to report without fear | [`organizerRoutes.js`](../server/src/routes/organizerRoutes.js) |
| A report hides nothing by itself, however many there are | A group could otherwise silence someone | |
| Reports close when the item is taken down, dismissed or deleted | All three are an answer | `closeReports` |
| While the item is a draft, its reports wait. They return when it is published again | Hiding it for a moment is no way out | `listOpenReports` |
| Closed reports stay in the database | To look back at, if it comes to a disagreement | |

## Taking something down

| Rule | Why | Where |
| --- | --- | --- |
| Only an organizer does it, with a reason | | `requireOrganizer`, `takeDown` |
| The author sees the reason, on the item and on **My account** | So that they can learn from it, or disagree | `RemovalNotice`, `OwnWork` |
| It disappears for everyone else at once: from lists, search engines and by its address, with its pictures | | `PUBLIC_ONLY`, `canSee`, [`imageService.js`](../server/src/services/imageService.js) |
| Nothing is deleted. Putting it back restores it as it was | An organizer can make a mistake | `putBack` |
| Only an organizer puts it back. Editing it, or making it a draft and publishing it, doesn't | Otherwise it would mean nothing | `removal` is separate from `isDraft` |
| A draft can't be taken down | Nobody sees it | `changeRemoval` |

## Blocking a member

| Rule | Why | Where |
| --- | --- | --- |
| Only an organizer does it, with a reason that the member sees | | `blockMember` in [`organizerController.js`](../server/src/controllers/organizerController.js) |
| It works at once, also where they are signed in | The account is loaded anew for each request | [`passport.js`](../server/src/config/passport.js) |
| They can't publish, edit, upload, report, or change their profile | | [`requireNotBlocked.js`](../server/src/middleware/requireNotBlocked.js) |
| They can still read, hide and delete their own items | Having less online is never a problem | `changeVisibility`, `remove` |
| They can't delete their account | Signing in again would give them a new one that isn't blocked | `removeAccount` in [`sessionController.js`](../server/src/controllers/sessionController.js) |
| What they published stays until it is taken down | One bad post doesn't make the others bad | |
| Other members don't see that someone is blocked | It isn't meant to shame anyone | `findPublicProfile` in [`profileService.js`](../server/src/services/profileService.js) |
| An organizer can't be blocked | One of them could otherwise lock out the others. Take the role away first | `blockMember` |

## Accounts and profiles

| Rule | Why | Where |
| --- | --- | --- |
| The first sign-in with Google makes the account | | `findOrCreateGoogleUser` in [`accountService.js`](../server/src/services/accountService.js) |
| The site asks Google for a name and a picture, and never for an email address | What isn't stored can't leak. It also means that the site can't write to anyone | `scope` in [`sessionRoutes.js`](../server/src/routes/sessionRoutes.js) |
| The name and picture are taken from Google again at each sign-in | They can't be changed on the site | `findOrCreateGoogleUser` |
| You stay signed in for 30 days | | `THIRTY_DAYS_IN_MS` in [`app.js`](../server/src/app.js) |
| A profile is optional. The Members page shows only people who filled one in | | `listProfiles` |
| Someone who publishes without a profile still has a page, with their name and items | Every author can be looked up | `findPublicProfile` |
| Each handle exists once. Changing yours breaks links to the old address | It is part of the address | `unique` in [`Profile.js`](../server/src/models/Profile.js) |
| Deleting an account deletes the profile and the drafts. Published items stay, with the name but without a link | Others may have linked to them. Delete them first if they should go too | `deleteAccount` |
| Coming back afterwards makes a new account, without the old items | The link between them is gone | |

## Events

| Rule | Why | Where |
| --- | --- | --- |
| Times are those on the clock of the place, and shown with the time zone | People travel to the place, not to their own time zone | [`eventSchema.js`](../server/src/validation/eventSchema.js), `formatEventTime` |
| An event ends after it starts | | `eventSchema.js` |
| It counts as past once it has ended | During an event, people may still be looking for the address | `isOver` in [`events.js`](../client/src/utils/events.js) |
| Past events stay on the site, below the ones to come | | `splitEvents` |
| Signing up happens elsewhere, through a link that the host gives | The site keeps no guest lists | `signUpUrl` |

## Pictures

| Rule | Why | Where |
| --- | --- | --- |
| JPEG, PNG, WebP or GIF, up to 3 MB. No SVG | An SVG file can contain code | [`imageRoutes.js`](../server/src/routes/imageRoutes.js) |
| A cover must be uploaded here. A link to another site isn't accepted | It could change or disappear | `coverImageUrl` in `contentSchemas.js` |
| The pictures of a draft or of something taken down are hidden too. Only their owner and organizers can open them, if they know the address | Otherwise they would still be there for anyone with the address | `showImage` in [`imageController.js`](../server/src/controllers/imageController.js) |

Browsers may keep a picture that was public for up to a year. Someone who saw it before can still have a copy.

## What a form accepts

| Field | Rule |
| --- | --- |
| Titles, tags, names, places | Required where the form doesn't say optional. Up to 200 characters |
| Text of a post | Required. No limit of its own, but a whole request can be 5 MB at most |
| Descriptions and bios | Up to 5,000 characters |
| Reasons for a report, taking down or a block | Required, up to 500 characters |
| Skills and technologies | At least one, with commas between them |
| Handle | 2 to 40 letters, numbers, dashes or underscores |
| Links | Must start with `http://` or `https://`, so a link can't run code |
| Jobs and schools | A start date, and an end date that isn't before it. No end date means "until now" |

They are all in [`server/src/validation/`](../server/src/validation). Anything a form sends beyond its own fields is dropped.

## Changing a rule

1. Change it here first, in words. If it is hard to write down, it will be hard to build.
2. Write a test in `server/test/` that describes the new rule, and see it fail. The rules are tested in `content`, `drafts`, `moderation`,
   `reporting`, `events`, `images`, `profiles` and `session`.
3. Change the server's code, named in the tables above.
4. Change the buttons in the front end to match, usually in
   [`ItemActions.jsx`](../client/src/components/moderation/ItemActions.jsx) or [`AccountPage.jsx`](../client/src/pages/AccountPage.jsx).
5. If people should know, change the guidelines and questions in [`content.js`](../client/src/content.js).

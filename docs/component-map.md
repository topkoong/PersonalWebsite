# Component map

Which component draws each part of a page, and which file it is in.

Every picture below is the real site with an outline around each component. The label has the component's name,
and under it the file, counted from `client/src/`. So `components/stories/Story.jsx` is
`client/src/components/stories/Story.jsx`. When a component appears many times, only the first one has an outline.

**Watch it:** [a video through all of these pages](videos/component-tour.mp4), 1 minute and 40 seconds. GitHub downloads it instead
of playing it.

To find the code of something you see on the site:

1. Find the page below, and the outline around the part you mean.
2. Open the file on its label. The comment at the top of the component says what it does.
3. To see who uses it, look it up in [every component, by name](#every-component-by-name).

What the files do, and how data reaches them, is in the [code tour](code-tour.md).

> This page is made by `npm run docs:components`, from the site and from the comments in the code. Don't edit it by
> hand. Change the comment, [`componentMaps.js`](../e2e/docs/componentMaps.js) or
> [`componentMapIntro.md`](../e2e/docs/componentMapIntro.md), and run the command again.

## Home

`/` is drawn by [`pages/HomePage.jsx`](../client/src/pages/HomePage.jsx), with data from `loadHome` in [`data/loaders.js`](../client/src/data/loaders.js).

![Home, with the name and file of every component](images/components/home.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `HomePage` | [`pages/HomePage.jsx`](../client/src/pages/HomePage.jsx) | /: what the community is, its newest posts and projects, events and people. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Hero` | [`components/home/Hero.jsx`](../client/src/components/home/Hero.jsx) | The top of Home: what this place is, and how to join. |
| `LedBoard` | [`components/home/LedBoard.jsx`](../client/src/components/home/LedBoard.jsx) | A board of small lights that spells one word after another and follows the pointer. |
| `LeadStory` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | The largest story, at the top of the home page. |
| `EventList` | [`components/events/EventList.jsx`](../client/src/components/events/EventList.jsx) | Events below each other, each with its date in large type. |
| `Organizer` | [`components/people/Organizer.jsx`](../client/src/components/people/Organizer.jsx) | Introduces the main organizer, on Home and About. |
| `StoryList` | [`components/stories/StoryList.jsx`](../client/src/components/stories/StoryList.jsx) | Small stories below each other, or in two columns. |
| `StoryRow` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | A small picture beside the headline. |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | A colored line, then "Projects / What people here are building". |
| `StoryCard` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | A large picture with the headline below it. |
| `PeopleList` | [`components/people/PeopleList.jsx`](../client/src/components/people/PeopleList.jsx) | People with their picture and job, each leading to their profile. |
| `Avatar` | [`components/people/Avatar.jsx`](../client/src/components/people/Avatar.jsx) | A round picture of a person, or the first letter of their name. |
| `Byline` | [`components/stories/Byline.jsx`](../client/src/components/stories/Byline.jsx) | Who published something, leading to their profile, and when. |

## Blog. Projects look the same

`/blog` is drawn by [`pages/BlogPage.jsx`](../client/src/pages/BlogPage.jsx), with data from `loadPosts` in [`data/loaders.js`](../client/src/data/loaders.js). These pages are built the same way: [`pages/ProjectsPage.jsx`](../client/src/pages/ProjectsPage.jsx).

![Blog. Projects look the same, with the name and file of every component](images/components/blog.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `BlogPage` | [`pages/BlogPage.jsx`](../client/src/pages/BlogPage.jsx) | /blog: every post as a card. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `StoryGrid` | [`components/stories/StoryGrid.jsx`](../client/src/components/stories/StoryGrid.jsx) | A page of cards, for the Blog, Projects and profile pages. |
| `StoryCard` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | A large picture with the headline below it. |
| `Byline` | [`components/stories/Byline.jsx`](../client/src/components/stories/Byline.jsx) | Who published something, leading to their profile, and when. |

## A post, as its author sees it

`/blog/:id` is drawn by [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx), with data from `loadPost` in [`data/loaders.js`](../client/src/data/loaders.js).

![A post, as its author sees it, with the name and file of every component](images/components/post.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `PostPage` | [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx) | /blog/:id: one post. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `Byline` | [`components/stories/Byline.jsx`](../client/src/components/stories/Byline.jsx) | Who published something, leading to their profile, and when. |
| `ItemActions` | [`components/moderation/ItemActions.jsx`](../client/src/components/moderation/ItemActions.jsx) | The buttons on a post, project or event. |
| `VisibilityButton` | [`components/account/VisibilityButton.jsx`](../client/src/components/account/VisibilityButton.jsx) | Publishes a draft, or makes something a draft again, without leaving the page. |
| `DeleteButton` | [`components/forms/DeleteButton.jsx`](../client/src/components/forms/DeleteButton.jsx) | Asks first, then submits to the delete action at `action`. |
| `DraftNotice` | [`components/account/DraftNotice.jsx`](../client/src/components/account/DraftNotice.jsx) | Tells the author that nobody else sees this yet. |

## A post that was taken down, as an organizer sees it

`/blog/:id` is drawn by [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx), with data from `loadPost` in [`data/loaders.js`](../client/src/data/loaders.js).

![A post that was taken down, as an organizer sees it, with the name and file of every component](images/components/taken-down.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `PostPage` | [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx) | /blog/:id: one post. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `RemovalNotice` | [`components/moderation/RemovalNotice.jsx`](../client/src/components/moderation/RemovalNotice.jsx) | Says that something was taken down, and why. |

## A project

`/projects/:id` is drawn by [`pages/ProjectPage.jsx`](../client/src/pages/ProjectPage.jsx), with data from `loadProject` in [`data/loaders.js`](../client/src/data/loaders.js).

![A project, with the name and file of every component](images/components/project.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `ProjectPage` | [`pages/ProjectPage.jsx`](../client/src/pages/ProjectPage.jsx) | /projects/:id: one project. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `Byline` | [`components/stories/Byline.jsx`](../client/src/components/stories/Byline.jsx) | Who published something, leading to their profile, and when. |

## Events

`/events` is drawn by [`pages/EventsPage.jsx`](../client/src/pages/EventsPage.jsx), with data from `loadEvents` in [`data/loaders.js`](../client/src/data/loaders.js).

![Events, with the name and file of every component](images/components/events.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `EventsPage` | [`pages/EventsPage.jsx`](../client/src/pages/EventsPage.jsx) | /events: what is coming up, then what is over. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | A colored line, then "Projects / What people here are building". |
| `EventList` | [`components/events/EventList.jsx`](../client/src/components/events/EventList.jsx) | Events below each other, each with its date in large type. |

## An event, as its author sees it

`/events/:id` is drawn by [`pages/EventPage.jsx`](../client/src/pages/EventPage.jsx), with data from `loadEvent` in [`data/loaders.js`](../client/src/data/loaders.js).

![An event, as its author sees it, with the name and file of every component](images/components/event.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `EventPage` | [`pages/EventPage.jsx`](../client/src/pages/EventPage.jsx) | /events/:id: one event. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `ItemActions` | [`components/moderation/ItemActions.jsx`](../client/src/components/moderation/ItemActions.jsx) | The buttons on a post, project or event. |

## Members

`/profiles` is drawn by [`pages/PeoplePage.jsx`](../client/src/pages/PeoplePage.jsx), with data from `loadProfiles` in [`data/loaders.js`](../client/src/data/loaders.js).

![Members, with the name and file of every component](images/components/people.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `PeoplePage` | [`pages/PeoplePage.jsx`](../client/src/pages/PeoplePage.jsx) | /profiles: everyone who has a profile. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `PeopleList` | [`components/people/PeopleList.jsx`](../client/src/components/people/PeopleList.jsx) | People with their picture and job, each leading to their profile. |
| `Avatar` | [`components/people/Avatar.jsx`](../client/src/components/people/Avatar.jsx) | A round picture of a person, or the first letter of their name. |

## A member's profile

`/profiles/mali` is drawn by [`pages/ProfilePage.jsx`](../client/src/pages/ProfilePage.jsx), with data from `loadProfile` in [`data/loaders.js`](../client/src/data/loaders.js).

![A member's profile, with the name and file of every component](images/components/profile.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `ProfilePage` | [`pages/ProfilePage.jsx`](../client/src/pages/ProfilePage.jsx) | /profiles/:handle: a person, and everything they published. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `Avatar` | [`components/people/Avatar.jsx`](../client/src/components/people/Avatar.jsx) | A round picture of a person, or the first letter of their name. |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | A colored line, then "Projects / What people here are building". |
| `StoryGrid` | [`components/stories/StoryGrid.jsx`](../client/src/components/stories/StoryGrid.jsx) | A page of cards, for the Blog, Projects and profile pages. |
| `StoryCard` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | A large picture with the headline below it. |
| `EventList` | [`components/events/EventList.jsx`](../client/src/components/events/EventList.jsx) | Events below each other, each with its date in large type. |
| `Timeline` | [`components/people/Timeline.jsx`](../client/src/components/people/Timeline.jsx) | Dated entries on a profile, such as jobs. |
| `GithubRepos` | [`components/people/GithubRepos.jsx`](../client/src/components/people/GithubRepos.jsx) | The newest public repositories, straight from GitHub. |

## A member who is blocked, as an organizer sees it

`/profiles/kenji` is drawn by [`pages/ProfilePage.jsx`](../client/src/pages/ProfilePage.jsx), with data from `loadProfile` in [`data/loaders.js`](../client/src/data/loaders.js).

![A member who is blocked, as an organizer sees it, with the name and file of every component](images/components/blocked.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `ProfilePage` | [`pages/ProfilePage.jsx`](../client/src/pages/ProfilePage.jsx) | /profiles/:handle: a person, and everything they published. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `BlockNotice` | [`components/moderation/BlockNotice.jsx`](../client/src/components/moderation/BlockNotice.jsx) | Says that someone is blocked, and why. |
| `Avatar` | [`components/people/Avatar.jsx`](../client/src/components/people/Avatar.jsx) | A round picture of a person, or the first letter of their name. |

## About

`/about` is drawn by [`pages/AboutPage.jsx`](../client/src/pages/AboutPage.jsx).

![About, with the name and file of every component](images/components/about.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `AboutPage` | [`pages/AboutPage.jsx`](../client/src/pages/AboutPage.jsx) | /about: what the community is, how to take part, and who organizes it. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | A colored line, then "Projects / What people here are building". |
| `Organizer` | [`components/people/Organizer.jsx`](../client/src/components/people/Organizer.jsx) | Introduces the main organizer, on Home and About. |

## Sign in

`/sign-in` is drawn by [`pages/SignInPage.jsx`](../client/src/pages/SignInPage.jsx).

![Sign in, with the name and file of every component](images/components/sign-in.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `SignInPage` | [`pages/SignInPage.jsx`](../client/src/pages/SignInPage.jsx) | /sign-in: the ways to sign in that this copy of the site offers. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |

## Writing a post. The other forms use the same parts

`/blog/new` is drawn by [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx). These pages are built the same way: [`pages/ProjectFormPage.jsx`](../client/src/pages/ProjectFormPage.jsx), [`pages/EventFormPage.jsx`](../client/src/pages/EventFormPage.jsx), [`pages/ProfileFormPage.jsx`](../client/src/pages/ProfileFormPage.jsx), [`pages/TimelineFormPage.jsx`](../client/src/pages/TimelineFormPage.jsx).

![Writing a post. The other forms use the same parts, with the name and file of every component](images/components/editor.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `PostFormPage` | [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx) | /blog/new and /blog/:id/edit. |
| `FormPage` | [`components/forms/FormPage.jsx`](../client/src/components/forms/FormPage.jsx) | A page with one form. |
| `Field` | [`components/forms/Field.jsx`](../client/src/components/forms/Field.jsx) | A label with an input, and below it a hint or the server's message for this field. |
| `CoverImageField` | [`components/forms/CoverImageField.jsx`](../client/src/components/forms/CoverImageField.jsx) | Uploads the picture as soon as it is chosen. |
| `RichTextEditor` | [`components/editor/RichTextEditor.jsx`](../client/src/components/editor/RichTextEditor.jsx) | The editor for posts, built on Tiptap. |
| `EditorToolbar` | [`components/editor/EditorToolbar.jsx`](../client/src/components/editor/EditorToolbar.jsx) | The buttons above the text. |
| `ToolButtons` | [`components/editor/ToolButtons.jsx`](../client/src/components/editor/ToolButtons.jsx) | One button for each tool in tools.js. |
| `ToolButton` | [`components/ToolButton.jsx`](../client/src/components/ToolButton.jsx) | An icon button. |

## Adding a link to selected text

`/blog/new` is drawn by [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx).

![Adding a link to selected text, with the name and file of every component](images/components/link.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `PostFormPage` | [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx) | /blog/new and /blog/:id/edit. |
| `RichTextEditor` | [`components/editor/RichTextEditor.jsx`](../client/src/components/editor/RichTextEditor.jsx) | The editor for posts, built on Tiptap. |
| `SelectionMenu` | [`components/editor/SelectionMenu.jsx`](../client/src/components/editor/SelectionMenu.jsx) | The menu above selected text, or a field to describe a selected picture. |
| `InlineInput` | [`components/editor/InlineInput.jsx`](../client/src/components/editor/InlineInput.jsx) | One line to fill in inside the selection menu. |

## Giving a reason. Reporting and blocking look the same

`/blog/:id/take-down` is drawn by [`pages/TakeDownPage.jsx`](../client/src/pages/TakeDownPage.jsx), with data from `loadPost` in [`data/loaders.js`](../client/src/data/loaders.js). These pages are built the same way: [`pages/ReportPage.jsx`](../client/src/pages/ReportPage.jsx), [`pages/BlockPage.jsx`](../client/src/pages/BlockPage.jsx).

![Giving a reason. Reporting and blocking look the same, with the name and file of every component](images/components/take-down.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `TakeDownPage` | [`pages/TakeDownPage.jsx`](../client/src/pages/TakeDownPage.jsx) | /blog/:id/take-down, and the same for projects and events: an organizer says why. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `FormPage` | [`components/forms/FormPage.jsx`](../client/src/components/forms/FormPage.jsx) | A page with one form. |
| `Field` | [`components/forms/Field.jsx`](../client/src/components/forms/Field.jsx) | A label with an input, and below it a hint or the server's message for this field. |

## My account

`/account` is drawn by [`pages/AccountPage.jsx`](../client/src/pages/AccountPage.jsx), with data from `loadAccount` in [`data/loaders.js`](../client/src/data/loaders.js).

![My account, with the name and file of every component](images/components/account.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `AccountPage` | [`pages/AccountPage.jsx`](../client/src/pages/AccountPage.jsx) | /account: your profile, everything you made, and deleting your account. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `OwnWork` | [`components/account/OwnWork.jsx`](../client/src/components/account/OwnWork.jsx) | The part of My account with everything you made, and whether others can see it. |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | A colored line, then "Projects / What people here are building". |
| `VisibilityButton` | [`components/account/VisibilityButton.jsx`](../client/src/components/account/VisibilityButton.jsx) | Publishes a draft, or makes something a draft again, without leaving the page. |
| `DeleteButton` | [`components/forms/DeleteButton.jsx`](../client/src/components/forms/DeleteButton.jsx) | Asks first, then submits to the delete action at `action`. |

## Organizer

`/organizer` is drawn by [`pages/OrganizerPage.jsx`](../client/src/pages/OrganizerPage.jsx), with data from `loadOrganizer` in [`data/loaders.js`](../client/src/data/loaders.js).

![Organizer, with the name and file of every component](images/components/organizer.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `OrganizerPage` | [`pages/OrganizerPage.jsx`](../client/src/pages/OrganizerPage.jsx) | /organizer: what members reported, what was taken down, and who is blocked. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |
| `ReportList` | [`components/moderation/ReportList.jsx`](../client/src/components/moderation/ReportList.jsx) | The part of the Organizer page with what members reported, one entry for each item. |
| `RemovedList` | [`components/moderation/RemovedList.jsx`](../client/src/components/moderation/RemovedList.jsx) | The part of the Organizer page with what was taken down. |
| `BlockedList` | [`components/moderation/BlockedList.jsx`](../client/src/components/moderation/BlockedList.jsx) | The part of the Organizer page with who is blocked. |

## An address that leads nowhere

`/nowhere` is drawn by [`pages/ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx). These pages are built the same way: [`pages/ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx), [`pages/ReportPage.jsx`](../client/src/pages/ReportPage.jsx).

![An address that leads nowhere, with the name and file of every component](images/components/not-found.jpg)

| Component | File in `client/src/` | What it is |
| --- | --- | --- |
| `NotFoundPage` | [`pages/ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx) | For every address that is not in routes.jsx. |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | The header and footer around every page. |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | The frame most pages share: tab title, a color band with the heading, and actions. |

## Every component, by name

"Drawn by" is the file that uses it. Pages are chosen in [`routes.jsx`](../client/src/routes.jsx).

| Component | File in `client/src/` | Drawn by | See it on |
| --- | --- | --- | --- |
| `AboutPage` | [`pages/AboutPage.jsx`](../client/src/pages/AboutPage.jsx) | `routes` | [About](#about) |
| `AccountPage` | [`pages/AccountPage.jsx`](../client/src/pages/AccountPage.jsx) | `routes` | [My account](#my-account) |
| `Avatar` | [`components/people/Avatar.jsx`](../client/src/components/people/Avatar.jsx) | `PeopleList`, `ProfilePage` | [Home](#home), [Members](#members), [A member's profile](#a-members-profile), [A member who is blocked](#a-member-who-is-blocked-as-an-organizer-sees-it) |
| `BlockNotice` | [`components/moderation/BlockNotice.jsx`](../client/src/components/moderation/BlockNotice.jsx) | `AccountPage`, `ProfilePage` | [A member who is blocked](#a-member-who-is-blocked-as-an-organizer-sees-it) |
| `BlockPage` | [`pages/BlockPage.jsx`](../client/src/pages/BlockPage.jsx) | `routes` | [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same) |
| `BlockedList` | [`components/moderation/BlockedList.jsx`](../client/src/components/moderation/BlockedList.jsx) | `OrganizerPage` | [Organizer](#organizer) |
| `BlogPage` | [`pages/BlogPage.jsx`](../client/src/pages/BlogPage.jsx) | `routes` | [Blog](#blog-projects-look-the-same) |
| `Byline` | [`components/stories/Byline.jsx`](../client/src/components/stories/Byline.jsx) | `Story`, `PostPage`, `ProjectPage` | [Home](#home), [Blog](#blog-projects-look-the-same), [A post](#a-post-as-its-author-sees-it), [A project](#a-project) |
| `CoverImageField` | [`components/forms/CoverImageField.jsx`](../client/src/components/forms/CoverImageField.jsx) | `PostFormPage`, `ProjectFormPage` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `DeleteButton` | [`components/forms/DeleteButton.jsx`](../client/src/components/forms/DeleteButton.jsx) | `ItemActions`, `AccountPage` | [A post](#a-post-as-its-author-sees-it), [My account](#my-account) |
| `DraftNotice` | [`components/account/DraftNotice.jsx`](../client/src/components/account/DraftNotice.jsx) | `EventPage`, `PostPage`, `ProjectPage` | [A post](#a-post-as-its-author-sees-it) |
| `EditorToolbar` | [`components/editor/EditorToolbar.jsx`](../client/src/components/editor/EditorToolbar.jsx) | `RichTextEditor` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `ErrorPage` | [`pages/ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx) | `routes` | [An address that leads nowhere](#an-address-that-leads-nowhere) |
| `EventFormPage` | [`pages/EventFormPage.jsx`](../client/src/pages/EventFormPage.jsx) | `routes` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `EventList` | [`components/events/EventList.jsx`](../client/src/components/events/EventList.jsx) | `EventsPage`, `HomePage`, `ProfilePage` | [Home](#home), [Events](#events), [A member's profile](#a-members-profile) |
| `EventPage` | [`pages/EventPage.jsx`](../client/src/pages/EventPage.jsx) | `routes` | [An event](#an-event-as-its-author-sees-it) |
| `EventsPage` | [`pages/EventsPage.jsx`](../client/src/pages/EventsPage.jsx) | `routes` | [Events](#events) |
| `Field` | [`components/forms/Field.jsx`](../client/src/components/forms/Field.jsx) | `BlockPage`, `EventFormPage`, `PostFormPage`, `ProfileFormPage`, `ProjectFormPage`, `ReportPage`, `TakeDownPage`, `TimelineFormPage` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts), [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same) |
| `FormPage` | [`components/forms/FormPage.jsx`](../client/src/components/forms/FormPage.jsx) | `BlockPage`, `EventFormPage`, `PostFormPage`, `ProfileFormPage`, `ProjectFormPage`, `ReportPage`, `TakeDownPage`, `TimelineFormPage` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts), [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same) |
| `GithubRepos` | [`components/people/GithubRepos.jsx`](../client/src/components/people/GithubRepos.jsx) | `ProfilePage` | [A member's profile](#a-members-profile) |
| `Hero` | [`components/home/Hero.jsx`](../client/src/components/home/Hero.jsx) | `HomePage` | [Home](#home) |
| `HomePage` | [`pages/HomePage.jsx`](../client/src/pages/HomePage.jsx) | `routes` | [Home](#home) |
| `InlineInput` | [`components/editor/InlineInput.jsx`](../client/src/components/editor/InlineInput.jsx) | `SelectionMenu` | [Adding a link to selected text](#adding-a-link-to-selected-text) |
| `ItemActions` | [`components/moderation/ItemActions.jsx`](../client/src/components/moderation/ItemActions.jsx) | `EventPage`, `PostPage`, `ProjectPage` | [A post](#a-post-as-its-author-sees-it), [An event](#an-event-as-its-author-sees-it) |
| `LeadStory` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | `HomePage` | [Home](#home) |
| `LedBoard` | [`components/home/LedBoard.jsx`](../client/src/components/home/LedBoard.jsx) | `Hero` | [Home](#home) |
| `NotFoundPage` | [`pages/ErrorPage.jsx`](../client/src/pages/ErrorPage.jsx) | `routes` | [An address that leads nowhere](#an-address-that-leads-nowhere) |
| `Organizer` | [`components/people/Organizer.jsx`](../client/src/components/people/Organizer.jsx) | `AboutPage`, `HomePage` | [Home](#home), [About](#about) |
| `OrganizerPage` | [`pages/OrganizerPage.jsx`](../client/src/pages/OrganizerPage.jsx) | `routes` | [Organizer](#organizer) |
| `OwnWork` | [`components/account/OwnWork.jsx`](../client/src/components/account/OwnWork.jsx) | `AccountPage` | [My account](#my-account) |
| `Page` | [`components/layout/Page.jsx`](../client/src/components/layout/Page.jsx) | `FormPage`, `AboutPage`, `AccountPage`, `BlogPage`, `ErrorPage`, `EventPage`, `EventsPage`, `OrganizerPage`, `PeoplePage`, `PostPage`, `ProfilePage`, `ProjectPage`, `ProjectsPage`, `ReportPage`, `SignInPage` | [Blog](#blog-projects-look-the-same), [A post](#a-post-as-its-author-sees-it), [A post that was taken down](#a-post-that-was-taken-down-as-an-organizer-sees-it), [A project](#a-project), [Events](#events), [An event](#an-event-as-its-author-sees-it), [Members](#members), [A member's profile](#a-members-profile), [A member who is blocked](#a-member-who-is-blocked-as-an-organizer-sees-it), [About](#about), [Sign in](#sign-in), [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same), [My account](#my-account), [Organizer](#organizer), [An address that leads nowhere](#an-address-that-leads-nowhere) |
| `PeopleList` | [`components/people/PeopleList.jsx`](../client/src/components/people/PeopleList.jsx) | `HomePage`, `PeoplePage` | [Home](#home), [Members](#members) |
| `PeoplePage` | [`pages/PeoplePage.jsx`](../client/src/pages/PeoplePage.jsx) | `routes` | [Members](#members) |
| `PostFormPage` | [`pages/PostFormPage.jsx`](../client/src/pages/PostFormPage.jsx) | `routes` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts), [Adding a link to selected text](#adding-a-link-to-selected-text) |
| `PostPage` | [`pages/PostPage.jsx`](../client/src/pages/PostPage.jsx) | `routes` | [A post](#a-post-as-its-author-sees-it), [A post that was taken down](#a-post-that-was-taken-down-as-an-organizer-sees-it) |
| `ProfileFormPage` | [`pages/ProfileFormPage.jsx`](../client/src/pages/ProfileFormPage.jsx) | `routes` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `ProfilePage` | [`pages/ProfilePage.jsx`](../client/src/pages/ProfilePage.jsx) | `routes` | [A member's profile](#a-members-profile), [A member who is blocked](#a-member-who-is-blocked-as-an-organizer-sees-it) |
| `ProjectFormPage` | [`pages/ProjectFormPage.jsx`](../client/src/pages/ProjectFormPage.jsx) | `routes` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `ProjectPage` | [`pages/ProjectPage.jsx`](../client/src/pages/ProjectPage.jsx) | `routes` | [A project](#a-project) |
| `ProjectsPage` | [`pages/ProjectsPage.jsx`](../client/src/pages/ProjectsPage.jsx) | `routes` | [Blog](#blog-projects-look-the-same) |
| `RemovalNotice` | [`components/moderation/RemovalNotice.jsx`](../client/src/components/moderation/RemovalNotice.jsx) | `EventPage`, `PostPage`, `ProjectPage` | [A post that was taken down](#a-post-that-was-taken-down-as-an-organizer-sees-it) |
| `RemovedList` | [`components/moderation/RemovedList.jsx`](../client/src/components/moderation/RemovedList.jsx) | `OrganizerPage` | [Organizer](#organizer) |
| `ReportList` | [`components/moderation/ReportList.jsx`](../client/src/components/moderation/ReportList.jsx) | `OrganizerPage` | [Organizer](#organizer) |
| `ReportPage` | [`pages/ReportPage.jsx`](../client/src/pages/ReportPage.jsx) | `routes` | [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same) |
| `ReportedPage` | [`pages/ReportPage.jsx`](../client/src/pages/ReportPage.jsx) | `routes` | [An address that leads nowhere](#an-address-that-leads-nowhere) |
| `RichTextEditor` | [`components/editor/RichTextEditor.jsx`](../client/src/components/editor/RichTextEditor.jsx) | `PostFormPage` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts), [Adding a link to selected text](#adding-a-link-to-selected-text) |
| `SectionHeading` | [`components/layout/SectionHeading.jsx`](../client/src/components/layout/SectionHeading.jsx) | `OwnWork`, `BlockedList`, `RemovedList`, `ReportList`, `AboutPage`, `AccountPage`, `EventsPage`, `HomePage`, `ProfilePage` | [Home](#home), [Events](#events), [A member's profile](#a-members-profile), [About](#about), [My account](#my-account) |
| `SelectionMenu` | [`components/editor/SelectionMenu.jsx`](../client/src/components/editor/SelectionMenu.jsx) | `RichTextEditor` | [Adding a link to selected text](#adding-a-link-to-selected-text) |
| `SignInPage` | [`pages/SignInPage.jsx`](../client/src/pages/SignInPage.jsx) | `routes` | [Sign in](#sign-in) |
| `SiteLayout` | [`components/layout/SiteLayout.jsx`](../client/src/components/layout/SiteLayout.jsx) | `routes` | [Home](#home), [Blog](#blog-projects-look-the-same), [A post](#a-post-as-its-author-sees-it), [A project](#a-project), [Events](#events), [An event](#an-event-as-its-author-sees-it), [A member's profile](#a-members-profile), [Sign in](#sign-in), [My account](#my-account), [Organizer](#organizer), [An address that leads nowhere](#an-address-that-leads-nowhere) |
| `StoryCard` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | `StoryGrid`, `HomePage` | [Home](#home), [Blog](#blog-projects-look-the-same), [A member's profile](#a-members-profile) |
| `StoryGrid` | [`components/stories/StoryGrid.jsx`](../client/src/components/stories/StoryGrid.jsx) | `BlogPage`, `ProfilePage`, `ProjectsPage` | [Blog](#blog-projects-look-the-same), [A member's profile](#a-members-profile) |
| `StoryList` | [`components/stories/StoryList.jsx`](../client/src/components/stories/StoryList.jsx) | `HomePage` | [Home](#home) |
| `StoryRow` | [`components/stories/Story.jsx`](../client/src/components/stories/Story.jsx) | `StoryList` | [Home](#home) |
| `TakeDownPage` | [`pages/TakeDownPage.jsx`](../client/src/pages/TakeDownPage.jsx) | `routes` | [Giving a reason](#giving-a-reason-reporting-and-blocking-look-the-same) |
| `Timeline` | [`components/people/Timeline.jsx`](../client/src/components/people/Timeline.jsx) | `ProfilePage` | [A member's profile](#a-members-profile) |
| `TimelineFormPage` | [`pages/TimelineFormPage.jsx`](../client/src/pages/TimelineFormPage.jsx) | `routes` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `ToolButton` | [`components/ToolButton.jsx`](../client/src/components/ToolButton.jsx) | `EditorToolbar`, `SelectionMenu`, `ToolButtons`, `LedBoard` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `ToolButtons` | [`components/editor/ToolButtons.jsx`](../client/src/components/editor/ToolButtons.jsx) | `EditorToolbar`, `SelectionMenu` | [Writing a post](#writing-a-post-the-other-forms-use-the-same-parts) |
| `VisibilityButton` | [`components/account/VisibilityButton.jsx`](../client/src/components/account/VisibilityButton.jsx) | `OwnWork`, `ItemActions` | [A post](#a-post-as-its-author-sees-it), [My account](#my-account) |

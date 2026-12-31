// Where each component is on the page. screenshots.js draws the outlines and writes
// docs/component-map.md from this list, so add a page here when you add one to the site.
//
// `components` says how to find each one on the page. A name with something in brackets, such as
// "StoryList (columns)", is another place where the same component is used. `alsoFor` has the pages
// that look the same, and don't get a picture of their own.

const MALI = 'Mali Sample';
const PLOY = 'Ploy Sample'; // the organizer

const setDraft = (page, isDraft) =>
  page.request.put('/api/posts/5a5a5a5a5a5a5a5a5a5a0301/visibility', { data: { isDraft } });

/** What a GitHub account would answer, so that the picture doesn't depend on GitHub. */
async function pretendGithub(page) {
  await page.route('**/api/profiles/mali', async route => {
    const response = await route.fetch();
    await route.fulfill({ json: { ...(await response.json()), githubUsername: 'mali-sample' } });
  });
  const repo = {
    id: 1,
    name: 'plant-screen',
    html_url: 'https://github.com',
    description: 'A thirsty plant',
  };
  await page.route('https://api.github.com/**', route =>
    route.fulfill({ json: [{ ...repo, stargazers_count: 12, forks_count: 3 }] })
  );
}

export const maps = {
  home: {
    title: 'Home',
    address: '/',
    page: 'HomePage',
    loader: 'loadHome',
    components: {
      SiteLayout: '.site-header',
      'SiteLayout (footer)': '.site-footer',
      Hero: '.hero-text',
      LedBoard: '.board',
      LeadStory: '.story-lead',
      EventList: '.events',
      Organizer: '.organizer',
      'StoryList (columns)': '.stories-columns',
      StoryRow: '.stories-columns .story-row',
      SectionHeading: '.section-heading',
      StoryCard: '.story-card',
      StoryList: '.feature .stories',
      'StoryList (older posts)': '.home-side .stories',
      PeopleList: '.people',
      Avatar: '.people .avatar',
      Byline: '.story-lead .byline',
    },
  },
  blog: {
    title: 'Blog. Projects look the same',
    address: '/blog',
    page: 'BlogPage',
    alsoFor: ['ProjectsPage'],
    loader: 'loadPosts',
    isTall: false,
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      StoryGrid: '.story-grid',
      StoryCard: '.story-card',
      Byline: '.story-card .byline',
    },
  },
  post: {
    title: 'A post, as its author sees it',
    address: '/blog/5a5a5a5a5a5a5a5a5a5a0301',
    page: 'PostPage',
    loader: 'loadPost',
    person: MALI,
    before: page => setDraft(page, true),
    after: page => setDraft(page, false),
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      Byline: '.byline',
      ItemActions: '.page-heading .actions',
      VisibilityButton: '.page-heading form[action$=visibility]',
      DeleteButton: '.page-heading form[action$=delete]',
      DraftNotice: 'aside[aria-label=Draft]',
    },
  },
  'taken-down': {
    title: 'A post that was taken down, as an organizer sees it',
    address: '/blog/5a5a5a5a5a5a5a5a5a5a0302',
    page: 'PostPage',
    loader: 'loadPost',
    person: PLOY,
    before: page =>
      page.request.put('/api/posts/5a5a5a5a5a5a5a5a5a5a0302/removal', {
        data: { reason: 'This is about cars, not about something you built.' },
      }),
    after: page => page.request.delete('/api/posts/5a5a5a5a5a5a5a5a5a5a0302/removal'),
    components: { Page: '.page-heading', RemovalNotice: 'aside[aria-label="Taken down"]' },
  },
  project: {
    title: 'A project',
    address: '/projects/5a5a5a5a5a5a5a5a5a5a0401',
    page: 'ProjectPage',
    loader: 'loadProject',
    components: { SiteLayout: '.site-header', Page: '.page-heading', Byline: '.byline' },
  },
  events: {
    title: 'Events',
    address: '/events',
    page: 'EventsPage',
    loader: 'loadEvents',
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      SectionHeading: '.section-heading',
      EventList: '.events',
    },
  },
  event: {
    title: 'An event, as its author sees it',
    address: '/events/5a5a5a5a5a5a5a5a5a5a0603',
    page: 'EventPage',
    loader: 'loadEvent',
    person: MALI,
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      ItemActions: '.page-heading .actions',
    },
  },
  people: {
    title: 'Members',
    address: '/profiles',
    page: 'PeoplePage',
    loader: 'loadProfiles',
    components: { Page: '.page-heading', PeopleList: '.people', Avatar: '.people .avatar' },
  },
  profile: {
    title: "A member's profile",
    address: '/profiles/mali',
    page: 'ProfilePage',
    loader: 'loadProfile',
    before: pretendGithub,
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      Avatar: '.person .avatar',
      SectionHeading: '.section-heading',
      StoryGrid: '.story-grid',
      StoryCard: '.story-card',
      EventList: '.events',
      Timeline: '.columns section',
      GithubRepos: 'section:has(a[href="https://github.com"])',
    },
  },
  blocked: {
    title: 'A member who is blocked, as an organizer sees it',
    address: '/profiles/kenji',
    page: 'ProfilePage',
    loader: 'loadProfile',
    person: PLOY,
    before: async page => {
      const { user } = await (await page.request.get('/api/profiles/kenji')).json();
      await page.request.put(`/api/members/${user.id}/block`, { data: { reason: 'Kept advertising.' } });
    },
    after: async page => {
      const { user } = await (await page.request.get('/api/profiles/kenji')).json();
      await page.request.delete(`/api/members/${user.id}/block`);
    },
    isTall: false,
    components: {
      Page: '.page-heading',
      BlockNotice: 'aside[aria-label=Blocked]',
      Avatar: '.person .avatar',
    },
  },
  about: {
    title: 'About',
    address: '/about',
    page: 'AboutPage',
    components: { Page: '.page-heading', SectionHeading: '.section-heading', Organizer: '.organizer' },
  },
  'sign-in': {
    title: 'Sign in',
    address: '/sign-in',
    page: 'SignInPage',
    components: { SiteLayout: '.site-header', Page: '.page-heading' },
  },
  editor: {
    title: 'Writing a post. The other forms use the same parts',
    address: '/blog/new',
    page: 'PostFormPage',
    alsoFor: ['ProjectFormPage', 'EventFormPage', 'ProfileFormPage', 'TimelineFormPage'],
    person: MALI,
    components: {
      FormPage: '.form',
      Field: '.field:has(> input[name=title])',
      CoverImageField: '.field:has(input[name=coverImageUrl])',
      RichTextEditor: '.editor',
      EditorToolbar: '.editor-toolbar',
      ToolButtons: '.editor-toolbar .tool-group',
      ToolButton: '.editor-toolbar .tool-group + .tool-group .tool-button',
    },
  },
  link: {
    title: 'Adding a link to selected text',
    address: '/blog/new',
    page: 'PostFormPage',
    person: MALI,
    prepare: async page => {
      const text = page.getByRole('textbox', { name: 'Post', exact: true });
      await text.click();
      await page.keyboard.type('Select a word');
      await text.getByText('Select a word').dblclick({ position: { x: 20, y: 10 } });
      await page.locator('.selection-menu').waitFor();
      await page.locator('.selection-menu').getByRole('button', { name: 'Link' }).click();
      await page.getByRole('textbox', { name: 'Link address' }).waitFor();
    },
    isTall: false,
    components: { RichTextEditor: '.editor', SelectionMenu: '.selection-menu', InlineInput: '.inline-input' },
  },
  'take-down': {
    title: 'Giving a reason. Reporting and blocking look the same',
    address: '/blog/5a5a5a5a5a5a5a5a5a5a0302/take-down',
    page: 'TakeDownPage',
    alsoFor: ['ReportPage', 'BlockPage'],
    loader: 'loadPost',
    person: PLOY,
    components: { Page: '.page-heading', FormPage: '.form', Field: '.field' },
  },
  account: {
    title: 'My account',
    address: '/account',
    page: 'AccountPage',
    loader: 'loadAccount',
    person: MALI,
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      OwnWork: 'section:has(> .records form[action$=visibility])',
      SectionHeading: '.section-heading',
      VisibilityButton: '.record-row form[action$=visibility]',
      DeleteButton: '.record-row form[action$=delete]',
    },
  },
  organizer: {
    title: 'Organizer',
    address: '/organizer',
    page: 'OrganizerPage',
    loader: 'loadOrganizer',
    person: PLOY,
    components: {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      ReportList: 'main section:nth-of-type(1)',
      RemovedList: 'main section:nth-of-type(2)',
      BlockedList: 'main section:nth-of-type(3)',
    },
  },
  'not-found': {
    title: 'An address that leads nowhere',
    address: '/nowhere',
    page: 'NotFoundPage',
    alsoFor: ['ErrorPage', 'ReportedPage'],
    components: { SiteLayout: '.site-header', Page: '.page-heading' },
  },
};

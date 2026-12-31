// Takes every picture in docs/images. Run it with `npm run docs:screenshots` after
// changing how the site looks.
import { test } from '@playwright/test';
import { PICTURE, signInAs, waitForPage, waitForPictures } from '../helpers.js';
import { drawColors, drawComponents, drawType, labelComponents } from './drawings.js';

const FOLDER = 'docs/images';

async function takePicture(page, name, options = {}) {
  await waitForPictures(page);
  await page.screenshot({ path: `${FOLDER}/${name}.jpg`, type: 'jpeg', quality: 82, ...options });
}

test('user journey', async ({ page }) => {
  const step = async (name, options) => {
    await waitForPage(page);
    await takePicture(page, `journey/${name}`, options);
  };

  await page.goto('/');
  await step('01-home');
  await page.getByRole('link', { name: /Git jumped/ }).click();
  await page.waitForURL('**/blog/*');
  await step('02-read-a-post');
  await page.getByRole('main').getByRole('link', { name: 'Kenji Sample' }).click();
  await page.waitForURL('**/profiles/*');
  await step('03-author-profile');
  await page.goto('/events');
  await step('04-events');
  await page.getByRole('link', { name: 'Write a post' }).click();
  await page.waitForURL('**/sign-in');
  await step('05-sign-in');
  await page.getByRole('link', { name: 'Continue as Mali Sample' }).click();
  await page.waitForURL('**/account');
  await step('06-my-account', { fullPage: true });

  await page.getByRole('banner').getByRole('link', { name: 'Write a post' }).click();
  await page.getByRole('button', { name: 'Publish post' }).click();
  await page.getByText('Title is required').waitFor();
  await step('07-missing-fields', { fullPage: true });

  await page.goto('/blog/new'); // without the messages
  await waitForPage(page);
  await page.getByLabel('Title').fill('I built a clock that is always late');
  await page.getByLabel('Tag').fill('Gadgets');
  await page.getByLabel('Picture (optional)').setInputFiles(PICTURE);
  await page.getByLabel('What the picture shows').fill('A departure board');
  await page.getByRole('textbox', { name: 'Post', exact: true }).click();
  await page.getByRole('button', { name: 'Heading', exact: true }).click();
  await page.keyboard.type('Why it is late');
  await page.keyboard.press('Enter');
  await page.keyboard.type('It adds two minutes for every bus it has missed. Here is how it works.');
  await page.getByText('It adds two minutes').dblclick({ position: { x: 365, y: 12 } }); // selects a word
  await page.locator('.selection-menu').waitFor();
  await page.locator('.editor').scrollIntoViewIfNeeded();
  await step('08-write-a-post');
  await page.getByRole('button', { name: 'Publish post' }).click();
  await page.getByRole('link', { name: 'Edit post' }).waitFor();
  await step('09-published');

  await page.getByRole('button', { name: 'Make it a draft' }).click();
  await page.getByRole('complementary', { name: 'Draft' }).waitFor();
  await step('19-draft');

  await page.goto('/projects/new');
  await step('10-add-a-project');
  await page.goto('/events/new');
  await step('11-add-an-event');
  await page.goto('/account/profile');
  await step('12-edit-profile');

  // Puts the samples back as they were for the pictures that follow.
  page.on('dialog', dialog => dialog.accept());
  await page.goto('/account');
  await page.getByRole('link', { name: 'I built a clock that is always late' }).click();
  await page.getByRole('button', { name: 'Delete post' }).click();
  await page.waitForURL('**/blog');
});

test('an organizer takes a post down', async ({ page }) => {
  const address = '/blog/5a5a5a5a5a5a5a5a5a5a0302';
  await signInAs(page, 'Ploy Sample');
  await page.goto(address);
  await page.getByRole('link', { name: 'Take down post' }).click();
  await page.getByLabel('Reason').fill('This is about cars, not about something you built.');
  await waitForPage(page);
  await takePicture(page, 'journey/14-take-down');
  await page.getByRole('button', { name: 'Take down' }).click();
  await page.getByRole('button', { name: 'Put back' }).waitFor();
  await waitForPage(page);
  await takePicture(page, 'journey/15-taken-down');
  await page.getByRole('button', { name: 'Put back' }).click();
  await page.getByRole('link', { name: 'Take down post' }).waitFor();
});

test('a member reports a post, and an organizer blocks someone', async ({ page }) => {
  const takeStep = async (name, options) => {
    await waitForPage(page);
    await takePicture(page, `journey/${name}`, options);
  };
  await signInAs(page, 'Leo Sample');
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0302');
  await page.getByRole('link', { name: 'Report post' }).click();
  await page.getByLabel('What is wrong with it?').fill('This is about cars, not about something you built.');
  await takeStep('16-report');
  await page.getByRole('button', { name: 'Send report' }).click();
  await page.getByRole('heading', { name: 'Thank you' }).waitFor();

  await page.context().clearCookies();
  await signInAs(page, 'Ploy Sample');
  await page.goto('/organizer');
  await takeStep('17-reports');
  await page.getByRole('button', { name: /^Dismiss reports/ }).click();
  await page.goto('/profiles/kenji');
  await page.getByRole('link', { name: 'Block member' }).click();
  await page.getByLabel('Reason').fill('Kept posting advertisements after two reminders.');
  await page.getByRole('button', { name: 'Block' }).click();
  await page.getByRole('button', { name: 'Unblock' }).waitFor();
  await takeStep('18-blocked');

  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0302/take-down');
  await page.getByLabel('Reason').fill('This is about cars, not about something you built.');
  await page.getByRole('button', { name: 'Take down' }).click();
  await page.getByRole('button', { name: 'Put back' }).waitFor();
  await page.goto('/organizer');
  await takeStep('20-organizer', { fullPage: true });
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0302');
  await page.getByRole('button', { name: 'Put back' }).click();
  await page.getByRole('link', { name: 'Take down post' }).waitFor();
  await page.goto('/profiles/kenji');
  await page.getByRole('button', { name: 'Unblock' }).click();
  await page.getByRole('link', { name: 'Block member' }).waitFor();
});

// Not for the documentation: what a link to the site shows in a chat or on social media.
test('picture for shared links', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto('/');
  await waitForPage(page);
  await page.addStyleTag({
    content:
      '.site-header nav, .site-tools, .hero .actions, .board button { visibility: hidden } .board canvas { height: 200px }',
  });
  await waitForPictures(page);
  await page.screenshot({ path: 'client/public/share.jpg', type: 'jpeg', quality: 85, scale: 'css' });
});

test('home on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await waitForPage(page);
  await takePicture(page, 'journey/13-home-on-a-phone');
});

// The same pages with an outline and a name around every component.
const maps = {
  home: [
    '/',
    {
      SiteLayout: '.site-header',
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
      'StoryList ': '.home-side .stories',
      PeopleList: '.people',
      Avatar: '.people .avatar',
      Byline: '.story-lead .byline',
    },
  ],
  blog: [
    '/blog',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      StoryGrid: '.story-grid',
      StoryCard: '.story-card',
      Byline: '.story-card .byline',
    },
  ],
  post: [
    '/blog/5a5a5a5a5a5a5a5a5a5a0301',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      Byline: '.byline',
      ItemActions: '.page-heading .actions',
    },
    'Mali Sample',
  ],
  event: [
    '/events/5a5a5a5a5a5a5a5a5a5a0603',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      ItemActions: '.page-heading .actions',
    },
    'Mali Sample',
  ],
  events: [
    '/events',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      SectionHeading: '.section-heading',
      EventList: '.events',
    },
  ],
  profile: [
    '/profiles/mali',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      Avatar: '.person .avatar',
      SectionHeading: '.section-heading',
      StoryGrid: '.story-grid',
      StoryCard: '.story-card',
      Timeline: '.columns section',
    },
  ],
  editor: [
    '/blog/new',
    {
      FormPage: '.form',
      Field: '.field:has(> input[name=title])',
      CoverImageField: '.field:has(input[name=coverImageUrl])',
      RichTextEditor: '.editor',
      EditorToolbar: '.editor-toolbar',
      ToolButton: '.tool-button',
    },
    'Mali Sample',
  ],
  account: [
    '/account',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      OwnWork: 'section:has(> .records form[action$=visibility])',
      SectionHeading: '.section-heading',
      VisibilityButton: '.record-row form[action$=visibility]',
      DeleteButton: '.record-row form[action$=delete]',
    },
    'Mali Sample',
  ],
  organizer: [
    '/organizer',
    {
      SiteLayout: '.site-header',
      Page: '.page-heading',
      ReportList: 'main section:nth-of-type(1)',
      RemovedList: 'main section:nth-of-type(2)',
      BlockedList: 'main section:nth-of-type(3)',
    },
    'Ploy Sample',
  ],
};

for (const [name, [address, components, person]] of Object.entries(maps)) {
  test(`components on ${name}`, async ({ page }) => {
    if (person) await signInAs(page, person);
    await page.goto(address);
    await waitForPage(page);
    await waitForPictures(page);
    await page.evaluate(labelComponents, components);
    await takePicture(page, `components/${name}`, { fullPage: true });
  });
}

const drawings = { colors: drawColors, type: drawType, components: drawComponents };
for (const [name, draw] of Object.entries(drawings)) {
  test(`design system: ${name}`, async ({ page }) => {
    await page.goto('/about'); // any page will do. It brings the site's fonts and styles
    await waitForPage(page);
    await page.evaluate(draw);
    await page.locator('#drawing').waitFor();
    await waitForPictures(page);
    await takePicture(page, `design/${name}`, { clip: await page.locator('#drawing').boundingBox() });
  });
}

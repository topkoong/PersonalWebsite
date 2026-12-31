// What a person does on the site, from reading to deleting their account.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PICTURE, signInAs } from './helpers.js';

test.beforeEach(({ page }) => page.on('dialog', dialog => dialog.accept()));

test('a visitor reads a post, opens its author, and is asked to sign in to write', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Git jumped/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Git jumped/ })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Kenji Sample' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Kenji Sample' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Bus stop board' })).toBeVisible();
  await page.getByRole('link', { name: 'Write a post' }).click();
  await expect(page).toHaveURL('/sign-in');
});

test('a post is written with formatting, a link and pictures, then edited and deleted', async ({ page }) => {
  await signInAs(page, 'Mali Sample');
  await page.getByRole('banner').getByRole('link', { name: 'Write a post' }).click();

  await page.getByRole('button', { name: 'Publish post' }).click();
  await expect(page.getByText('Title is required')).toBeVisible();
  await expect(page.getByText('Write something first')).toBeVisible();

  await page.getByLabel('Title').fill('My first gadget');
  await page.getByLabel('Tag').fill('Gadgets');
  await page.getByLabel('Picture (optional)').setInputFiles(PICTURE);
  await page.getByLabel('What the picture shows').fill('A bus board');

  const text = page.getByRole('textbox', { name: 'Post', exact: true });
  const toolbar = page.getByRole('group', { name: 'Formatting' });
  await text.click();
  await toolbar.getByRole('button', { name: 'Heading', exact: true }).click();
  await page.keyboard.type('Parts');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Read the manual');
  await expect(page.getByText('4 words')).toBeVisible();

  // Selecting text opens the small menu, which can add a link.
  await page.keyboard.press('Shift+ControlOrMeta+ArrowLeft');
  await page.keyboard.press('Shift+Home');
  await page.getByRole('button', { name: 'Link' }).click();
  await page.getByRole('textbox', { name: 'Link address' }).fill('https://example.com/manual');
  await page.keyboard.press('Enter');
  await expect(text.getByRole('link', { name: 'Read the manual' })).toBeVisible();

  await page.getByLabel('Add a picture to the text').setInputFiles(PICTURE);
  await expect(text.locator('img')).toBeVisible();

  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);

  await page.getByRole('button', { name: 'Publish post' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'My first gadget' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Parts' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read the manual' })).toHaveAttribute('href', /example\.com/);
  await expect(page.getByAltText('A bus board')).toBeVisible();

  await page.getByRole('link', { name: 'Edit post' }).click();
  await page.getByLabel('Title').fill('My second gadget');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'My second gadget' })).toBeVisible();

  await page.getByRole('button', { name: 'Delete post' }).click();
  await expect(page).toHaveURL('/blog');
  await expect(page.getByText('My second gadget')).toHaveCount(0);
});

test('a picture can be dropped into the text and described', async ({ page }) => {
  await signInAs(page, 'Mali Sample');
  await page.goto('/blog/new');
  const text = page.getByRole('textbox', { name: 'Post', exact: true });
  await text.click();
  const dropped = await page.evaluateHandle(async () => {
    const data = await (await fetch('/api/images/5a5a5a5a5a5a5a5a5a5a0505')).blob();
    const transfer = new DataTransfer();
    transfer.items.add(new File([data], 'tv.webp', { type: 'image/webp' }));
    return transfer;
  });
  const box = await text.boundingBox();
  const at = { clientX: box.x + 30, clientY: box.y + 30 };
  await text.dispatchEvent('drop', { dataTransfer: dropped, ...at });
  await text.locator('img').click();
  await page.getByRole('textbox', { name: 'What the picture shows' }).fill('A television');
  await page.keyboard.press('Enter');
  await expect(text.getByAltText('A television')).toBeVisible();
});

test("other people's work has no edit buttons, and its edit page is not found", async ({ page }) => {
  await signInAs(page, 'Mali Sample');
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0306');
  await expect(page.getByRole('heading', { level: 1, name: /Shinjuku/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Edit post' })).toHaveCount(0);
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0306/edit');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('a project is added and deleted', async ({ page }) => {
  await signInAs(page, 'Kenji Sample');
  await page.getByRole('link', { name: 'Add a project' }).click();
  await page.getByLabel('Title').fill('Train clock');
  await page.getByLabel('Built with').fill('Python, LEDs');
  await page.getByLabel('Description').fill('Shows the next train');
  await page.getByRole('button', { name: 'Publish project' }).click();
  await expect(page.getByText('Python, LEDs')).toBeVisible();
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect(page).toHaveURL('/projects');
});

test('an event is added, changed and deleted', async ({ page }) => {
  await signInAs(page, 'Mali Sample');
  await page.getByRole('link', { name: 'Add an event' }).click();
  await page.getByLabel('Title').fill('Coffee and code');
  await page.getByLabel('Starts').fill('2099-05-04T18:30');
  await page.getByLabel('Ends').fill('2099-05-04T17:30');
  await page.getByLabel('Time zone').selectOption('Asia/Bangkok');
  await page.getByLabel('Location').fill('A cafe');
  await page.getByLabel('Description').fill('Bring a laptop');
  await page.getByRole('button', { name: 'Publish event' }).click();
  await expect(page.getByText('The end is before the start')).toBeVisible();
  await page.getByLabel('Ends').fill('2099-05-04T20:30');
  await page.getByRole('button', { name: 'Publish event' }).click();
  await expect(page.getByText(/Monday, May 4, 6:30.*8:30.*PM GMT\+7/)).toBeVisible();

  await page.getByRole('link', { name: 'Edit event' }).click();
  await expect(page.getByLabel('Starts')).toHaveValue('2099-05-04T18:30');
  await page.getByLabel('Location').fill('Another cafe');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Another cafe')).toBeVisible();
  await page.getByRole('button', { name: 'Delete event' }).click();
  await expect(page).toHaveURL('/events');
  await expect(page.getByText('Coffee and code')).toHaveCount(0);
});

test('a draft is for its author only, until it is published', async ({ page, browser }) => {
  await signInAs(page, 'Mali Sample');
  await page.getByRole('link', { name: 'Add a project' }).click();
  await page.getByLabel('Title').fill('Secret clock');
  await page.getByLabel('Built with').fill('LEDs');
  await page.getByLabel('Description').fill('Not finished');
  await page.getByRole('button', { name: 'Save as draft' }).click();
  await expect(page.getByRole('complementary', { name: 'Draft' })).toBeVisible();
  const address = page.url();
  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.goto(address)).status()).toBe(404);

  await page.getByRole('link', { name: 'My account' }).click();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  await page.getByRole('button', { name: 'Publish: Secret clock' }).click();
  await expect(page.getByRole('button', { name: 'Make it a draft: Secret clock' })).toBeVisible();
  expect((await visitor.goto(address)).status()).toBe(200);
  await visitor.context().close();
  await page.goto(address);
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect(page).toHaveURL('/projects');
});

test('an organizer takes down a post, its author reads why, and it is put back', async ({
  page,
  browser,
}) => {
  const address = '/blog/5a5a5a5a5a5a5a5a5a5a0302';
  await signInAs(page, 'Ploy Sample');
  await page.goto(address);
  const picture = await page.locator('.article-image').getAttribute('src');
  await page.getByRole('link', { name: 'Take down post' }).click();
  await page.getByRole('button', { name: 'Take down' }).click();
  await expect(page.getByText('Say why, so that the author knows')).toBeVisible();
  await page.getByLabel('Reason').fill('Off topic');
  await page.getByRole('button', { name: 'Take down' }).click();
  await expect(page.getByRole('complementary', { name: 'Taken down' })).toContainText('Reason: Off topic');
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);

  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.goto(address)).status()).toBe(404);
  await expect(visitor.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  expect((await visitor.request.get(picture)).status()).toBe(404);

  await signInAs(visitor, 'Kenji Sample'); // the author
  await visitor
    .getByRole('main')
    .getByRole('link', { name: /Volkswagen/ })
    .click();
  await expect(visitor.getByText('Reason: Off topic')).toBeVisible();
  await expect(visitor.getByRole('button', { name: 'Put back' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Put back' }).click();
  await expect(page.getByRole('link', { name: 'Take down post' })).toBeVisible();
  await visitor.context().clearCookies();
  expect((await visitor.goto(address)).status()).toBe(200);
  await visitor.context().close();
});

test('a member reports a post, and an organizer blocks its author', async ({ page, browser }) => {
  const member = await (await browser.newContext()).newPage();
  await signInAs(member, 'Leo Sample');
  await member.goto('/blog/5a5a5a5a5a5a5a5a5a5a0302');
  await member.getByRole('link', { name: 'Report post' }).click();
  await member.getByLabel('What is wrong with it?').fill('Off topic');
  await member.getByRole('button', { name: 'Send report' }).click();
  await expect(member.getByRole('heading', { name: 'Thank you' })).toBeVisible();
  await member.context().close();

  await signInAs(page, 'Ploy Sample');
  await page.getByRole('link', { name: 'Organizer', exact: true }).click();
  await expect(page.getByText('Leo Sample: Off topic')).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  await page.getByRole('button', { name: /^Dismiss reports/ }).click();
  await expect(page.getByText('Leo Sample: Off topic')).toHaveCount(0);

  await page.goto('/profiles/kenji');
  await page.getByRole('link', { name: 'Block member' }).click();
  await page.getByLabel('Reason').fill('Keeps going off topic');
  await page.getByRole('button', { name: 'Block' }).click();
  await expect(page.getByRole('complementary', { name: 'Blocked' })).toContainText('Keeps going off topic');

  const author = await (await browser.newContext()).newPage();
  await signInAs(author, 'Kenji Sample');
  await expect(author.getByText('Reason: Keeps going off topic')).toBeVisible();
  await author.getByRole('link', { name: 'Write a post' }).click();
  await expect(author).toHaveURL(/account/);

  await page.getByRole('button', { name: 'Unblock' }).click();
  await expect(page.getByRole('link', { name: 'Block member' })).toBeVisible();
  await author.goto('/blog/new');
  await expect(author.getByLabel('Title')).toBeVisible();
  await author.context().close();
});

// Last, because it removes the account.
test('a profile is edited, then the account is deleted', async ({ page }) => {
  await signInAs(page, 'Noah Sample');
  await page.getByRole('link', { name: 'Edit profile' }).click();
  await page.getByLabel('Status').selectOption('Manager');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Manager, Electronics')).toBeVisible();

  await page.getByRole('link', { name: 'Add education' }).click();
  await page.getByLabel('School', { exact: true }).fill('Night School');
  await page.getByLabel('Degree').fill('Certificate');
  await page.getByLabel('Field of study').fill('Radio');
  await page.getByLabel('From').fill('2024-01-01');
  await page.getByRole('button', { name: 'Add education' }).click();
  await page.getByRole('button', { name: 'Delete Certificate, Night School' }).click();
  await expect(page.getByText('Night School')).toHaveCount(0);

  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toBeVisible();
  // The post stays, with a name that no longer leads to a profile.
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0304');
  await expect(page.getByRole('main').getByText('Noah Sample')).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Noah Sample' })).toHaveCount(0);
});

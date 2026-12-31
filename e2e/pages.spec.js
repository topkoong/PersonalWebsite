// Every public page, on a computer and a phone.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { waitForPictures } from './helpers.js';

// Half-faded text would fail the check on contrast. motion.spec.js has the movement.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const pages = [
  ['/', /A place for developers/],
  ['/blog', 'Blog'],
  ['/blog/5a5a5a5a5a5a5a5a5a5a0306', /Shinjuku/],
  ['/projects', 'Projects'],
  ['/projects/5a5a5a5a5a5a5a5a5a5a0401', 'Bus stop board'],
  ['/events', 'Events'],
  ['/events/5a5a5a5a5a5a5a5a5a5a0601', /robot night/],
  ['/profiles', 'Members'],
  ['/profiles/mali', 'Mali Sample'],
  ['/about', 'About the community'],
  ['/sign-in', 'Sign in'],
  ['/nothing-here', 'Page not found'],
];

// The browser reports the 404 itself.
const isExpected = message => message.location().url.endsWith('/nothing-here');

for (const [address, title] of pages) {
  test(`${address} works without an account`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on(
      'console',
      message => message.type() === 'error' && !isExpected(message) && problems.push(message.text())
    );

    const answer = await page.goto(address);
    expect(answer.status()).toBe(address === '/nothing-here' ? 404 : 200);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeAttached();
    await waitForPictures(page); // fails if a picture is broken
    expect(problems).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'nothing sticks out sideways').toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
}

test('the tab, the address to share and the menu follow along between pages', async ({ page }) => {
  await page.goto('/blog');
  await expect(page).toHaveTitle('Blog posts by developers | Theeruttop');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/blog$/);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Events' }).click();
  await expect(page).toHaveTitle('Developer meetups, talks and workshops | Theeruttop');
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
});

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

for (const [address, title] of pages) {
  test(`${address} works without an account`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('console', message => message.type() === 'error' && problems.push(message.text()));

    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeAttached();
    await waitForPictures(page); // fails if a picture is broken
    expect(problems).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'nothing sticks out sideways').toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
}

// The movement on Home, and that it stops for people who don't want it.
import { expect, test } from '@playwright/test';

const board = page => page.locator('.board canvas');
const picture = page => board(page).evaluate(canvas => canvas.toDataURL());

/** Whether the board looks different after a moment. */
async function isMoving(page) {
  const before = await picture(page);
  await page.waitForTimeout(400);
  return (await picture(page)) !== before;
}

test('the board moves until it is paused', async ({ page }) => {
  await page.goto('/');
  await expect(board(page)).toBeVisible();
  expect(await isMoving(page)).toBe(true);
  await page.getByRole('button', { name: 'Pause animation' }).click();
  expect(await isMoving(page)).toBe(false);
  await page.getByRole('button', { name: 'Play animation' }).click();
  expect(await isMoving(page)).toBe(true);
});

test('stories arrive while scrolling, and end up fully visible', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.home .story-card').first();
  const opacity = () => card.evaluate(element => Number(getComputedStyle(element).opacity));
  await card.waitFor();
  expect(await opacity()).toBeLessThan(1);
  await card.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await expect.poll(opacity).toBe(1);
});

test.describe('with less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('nothing moves by itself, and the board still shows a word', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await isMoving(page)).toBe(false);
    const running = await page.evaluate(() => document.getAnimations().length);
    expect(running).toBe(0);
    const isDrawn = await board(page).evaluate(canvas =>
      canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(Boolean)
    );
    expect(isDrawn).toBe(true);
  });
});

import { fileURLToPath } from 'node:url';

/** A real picture to upload. */
export const PICTURE = fileURLToPath(new URL('../server/src/database/samples/board.webp', import.meta.url));

export async function signInAs(page, name) {
  await page.goto('/sign-in');
  await page.getByRole('link', { name: `Continue as ${name}` }).click();
  await page.waitForURL('**/dashboard');
}

/** Waits until React has drawn the page. The post form comes with its editor a little later. */
export async function waitForPage(page) {
  await page.locator('main h1').first().waitFor({ state: 'attached' });
  if (page.url().endsWith('/blog/new')) await page.locator('.editor').waitFor();
}

/** Pictures load late and fonts swap in. Waits for both, so screenshots are complete. */
export async function waitForPictures(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const image of document.images) image.loading = 'eager';
    await Promise.all([...document.images].map(image => image.decode()));
  });
}

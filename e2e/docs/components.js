// Shows where each component is on the page and in the code: a picture of every page in
// docs/images/components, a video of all of them, and docs/component-map.md. Run it with
// `npm run docs:components`. The pages and their components are in componentMaps.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { signInAs, waitForPage, waitForPictures } from '../helpers.js';
import { maps } from './componentMaps.js';
import { labelComponents } from './drawings.js';
import { findComponents } from './findComponents.js';
import { record } from './video.js';

const found = findComponents();
const withoutNote = name => name.split(' (')[0];

/** Opens a page and draws the outlines on it. Returns what puts the sample data back. */
async function showMap(page, map) {
  await page.context().clearCookies();
  if (map.person) await signInAs(page, map.person);
  await map.before?.(page);
  await page.goto(map.address);
  await waitForPage(page);
  await waitForPictures(page);
  await map.prepare?.(page);
  const components = Object.entries(map.components).map(([name, selector]) => ({
    name,
    selector,
    file: found[withoutNote(name)].file,
  }));
  await page.evaluate(labelComponents, components);
  return () => map.after?.(page);
}

for (const [name, map] of Object.entries(maps)) {
  test(`components on ${name}`, async ({ page }) => {
    const putBack = await showMap(page, map);
    await page.screenshot({
      path: `docs/images/components/${name}.jpg`,
      type: 'jpeg',
      quality: 82,
      fullPage: map.isTall !== false,
    });
    await putBack();
  });
}

test('video of the components', async ({ page }) => {
  await page.goto('/');
  const save = await record(page, 'component-tour');
  for (const map of Object.values(maps)) {
    const putBack = await showMap(page, map);
    await page.waitForTimeout(2500);
    // Down the page at a speed that leaves time to read the names.
    await page.evaluate(async () => {
      const bottom = document.documentElement.scrollHeight - innerHeight;
      for (let top = scrollY; top < bottom; top += 7) {
        scrollTo({ top, behavior: 'instant' });
        await new Promise(requestAnimationFrame);
      }
    });
    await page.waitForTimeout(1500);
    await putBack();
  }
  await save();
});

const toLink = file => `[\`${file}\`](../client/src/${file})`;
const toName = file => file.split('/').at(-1).replace('.jsx', '');
const toRow = cells => `| ${cells.join(' | ')} |`;

test('page about the components', () => {
  const shownOn = {};
  const sections = Object.entries(maps).map(([name, map]) => {
    const names = [...new Set(Object.keys(map.components).map(withoutNote))];
    for (const component of [map.page, ...(map.alsoFor ?? []), ...names])
      (shownOn[component] ??= []).push(name);
    const address = map.address.replace(/5a{1}[5a]+\w+/, ':id');
    const loader = map.loader
      ? `, with data from \`${map.loader}\` in [\`data/loaders.js\`](../client/src/data/loaders.js)`
      : '';
    const others = (map.alsoFor ?? []).map(page => toLink(found[page].file)).join(', ');
    const alsoFor = others && ` These pages are built the same way: ${others}.`;
    return `## ${map.title}

\`${address}\` is drawn by ${toLink(found[map.page].file)}${loader}.${alsoFor}

![${map.title}, with the name and file of every component](images/components/${name}.jpg)

| Component | File in \`client/src/\` | What it is |
| --- | --- | --- |
${[map.page, ...names].map(component => toRow([`\`${component}\``, toLink(found[component].file), found[component].about])).join('\n')}
`;
  });

  // Every component has to be in a picture, so that this page can't miss new ones.
  expect(Object.keys(found).filter(name => !shownOn[name])).toEqual([]);

  const index = Object.keys(found)
    .sort()
    .map(name =>
      toRow([
        `\`${name}\``,
        toLink(found[name].file),
        found[name].drawnBy.map(file => `\`${toName(file)}\``).join(', '),
        shownOn[name]
          .map(map => `[${maps[map].title.split(/[.,]/)[0]}](#${toAnchor(maps[map].title)})`)
          .join(', '),
      ])
    );
  const intro = readFileSync(new URL('componentMapIntro.md', import.meta.url), 'utf8');
  writeFileSync(
    'docs/component-map.md',
    `${intro}
${sections.join('\n')}
## Every component, by name

"Drawn by" is the file that uses it. Pages are chosen in [\`routes.jsx\`](../client/src/routes.jsx).

| Component | File in \`client/src/\` | Drawn by | See it on |
| --- | --- | --- | --- |
${index.join('\n')}
`
  );
});

/** The address GitHub gives a heading. */
function toAnchor(heading) {
  return heading
    .toLowerCase()
    .replace(/[^\w\- ]/g, '')
    .replaceAll(' ', '-');
}

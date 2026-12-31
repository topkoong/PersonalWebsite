// Follows every guide in guideSteps.js on the real site: a picture of each step, with what to press
// highlighted, a video of the whole guide, and docs/how-to.md. Run it with `npm run docs:guides`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { signInAs, waitForPage, waitForPictures } from '../helpers.js';
import { guides } from './guideSteps.js';
import { highlight, movePointer, removeHighlight } from './highlight.js';
import { record } from './video.js';

/** How long a text stays in a video: long enough to read it slowly. */
const readingTime = text => 1300 + text.length * 32;
const pictureOf = (guide, index) => `images/how-to/${guide.name}-${index + 1}.jpg`;

const inTheMiddle = element => element.scrollIntoView({ block: 'center', behavior: 'instant' });

/** Draws the step's text, and a frame around each target. */
async function show(page, targets, caption) {
  await page.evaluate(removeHighlight);
  const elements = await Promise.all(targets.map(target => target.elementHandle()));
  await page.evaluate(([where, what]) => globalThis.guideHighlight(where, what), [elements, caption]);
}

/** Whether it is on the screen, and not at the bottom, where the text is. */
const isEasyToSee = target =>
  target.evaluate(element => {
    const { top, bottom } = element.getBoundingClientRect();
    return top > 0 && bottom < innerHeight - 130;
  });

/** Types into one field, or chooses from it. */
async function fillField(page, label, value) {
  const field = page.getByLabel(label, { exact: true }).first();
  if (!(await isEasyToSee(field))) await field.evaluate(inTheMiddle);
  await field.evaluate(movePointer);
  if (value.choose) return field.selectOption(value.choose);
  if (value.set) return field.fill(value.set);
  await field.fill('');
  await field.pressSequentially(value, { delay: 30 });
}

async function follow(page, guide, step, index) {
  const caption = { number: index + 1, text: step.text };
  const takePicture = async () => {
    await waitForPictures(page);
    await page.screenshot({
      path: `docs/${pictureOf(guide, index)}`,
      type: 'jpeg',
      quality: 80,
      scale: 'css',
      style: '.guide-pointer { display: none }',
    });
  };
  await waitForPage(page);
  if (guide.hasMotion) await page.waitForTimeout(900); // until the pages have changed places

  if (step.fields) {
    await show(page, [], caption);
    await page.waitForTimeout(readingTime(step.text));
    for (const [label, value] of Object.entries(step.fields)) await fillField(page, label, value);
    const fields = Object.keys(step.fields).map(label => page.getByLabel(label, { exact: true }).first());
    await fields[Math.floor(fields.length / 2)].evaluate(inTheMiddle);
    await show(page, fields, caption);
    await takePicture();
    await page.waitForTimeout(1500);
    return;
  }

  await step.prepare?.(page);
  const target = step.find?.(page);
  const targets = target ? [target] : [];
  if (target && !(await isEasyToSee(target))) await target.evaluate(inTheMiddle);
  await show(page, targets, caption);
  if (!step.showAfter) await takePicture();
  if (target && step.act) await target.evaluate(movePointer);
  await page.waitForTimeout(readingTime(step.text));
  if (!step.act) return;
  if (!step.showAfter) await page.evaluate(removeHighlight);
  const address = page.url();
  await step.act(target, page);
  if (step.showAfter) {
    await show(page, targets, caption);
    await takePicture();
    await page.waitForTimeout(1500);
  }
  if (step.done) await step.done(page).waitFor();
  // Pressing a link or a form's button leads to another page, which takes a moment.
  else if (step.leadsAway) await page.waitForURL(url => url.href !== address);
}

for (const guide of guides) {
  test(`guide: ${guide.title}`, async ({ page }) => {
    mkdirSync('docs/images/how-to', { recursive: true });
    await page.addInitScript(`globalThis.guideHighlight = ${highlight}`);
    if (guide.hasMotion) await page.emulateMedia({ reducedMotion: 'no-preference' });
    if (guide.person) await signInAs(page, guide.person);
    await guide.before?.(page);
    page.on('dialog', dialog => dialog.accept());
    await page.goto(guide.start);
    await waitForPage(page);
    await waitForPictures(page);
    const save = await record(page, guide.name, true);
    for (const [index, step] of guide.steps.entries()) await follow(page, guide, step, index);
    await page.waitForTimeout(800);
    await save();
    await guide.after?.(page);
  });
}

test('page with the guides', () => {
  const toAnchor = title =>
    title
      .toLowerCase()
      .replace(/[^\w ]/g, '')
      .replaceAll(' ', '-');
  const groups = Object.entries(Object.groupBy(guides, guide => guide.group));
  const toSection = guide => `### ${guide.title}

${guide.intro}

<details>
<summary><b>Watch it</b></summary>

[![${guide.title}, from the first step to the last](videos/${guide.name}.gif)](videos/${guide.name}.mp4)

</details>

${guide.steps
  .map((step, index) => `${index + 1}. ${step.text}\n\n   ![Step ${index + 1}](${pictureOf(guide, index)})`)
  .join('\n\n')}
`;
  const index = groups.map(
    ([group, members]) =>
      `| ${group} | ${members.map(({ title }) => `[${title}](#${toAnchor(title)})`).join('<br>')} |`
  );
  const intro = readFileSync(new URL('howToIntro.md', import.meta.url), 'utf8');
  writeFileSync(
    'docs/how-to.md',
    `${intro}
| | Guides |
| --- | --- |
${index.join('\n')}

${groups.map(([group, members]) => `## ${group}\n\n${members.map(toSection).join('\n')}`).join('\n')}`
  );
});

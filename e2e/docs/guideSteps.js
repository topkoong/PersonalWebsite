// The step-by-step guides. guides.js follows them in a real browser, and makes the pictures, the
// videos and docs/how-to.md from them. A step that no longer works stops the command, so the
// guides can't be out of date.
//
// A step has the text people read, with the names of buttons between **stars**, and what to do:
//   press('Text', ['button', 'Its name'])      highlights a button or link, then presses it
//   fill('Text', { Label: 'what to type' })    fills in the fields with these labels
//   look('Text', page => page.locator(…))      highlights a result, or nothing without the second part

import { PICTURE } from '../helpers.js';

const press = (text, [role, name], options = {}) => ({
  text,
  find: page => page.getByRole(role, { name, exact: typeof name === 'string' }).first(),
  act: target => target.click(),
  leadsAway: !options.done, // `done` finds what appears when pressing it stays on the same page
  ...options,
});
const fill = (text, fields) => ({ text, fields });
const look = (text, find) => ({ text, find });

const MALI = 'Mali Sample';
const LEO = 'Leo Sample';
const PLOY = 'Ploy Sample'; // the organizer
const KENJIS_POST = '5a5a5a5a5a5a5a5a5a5a0302';

const notice = name => page => page.getByRole('complementary', { name });
const pageButtons = page => page.locator('.page-heading .actions');

/** Deletes what the guide made, which is what the page shows at its end. */
const deleteResult = page => {
  const { pathname } = new URL(page.url());
  return page.request.delete(`/api${pathname.replace('/blog/', '/posts/')}`);
};
const blockAddress = async page => {
  const { user } = await (await page.request.get('/api/profiles/kenji')).json();
  return `/api/members/${user.id}/block`;
};

/** Shows the Google button, which the test site doesn't have. It signs in as a sample person. */
const offerGoogle = page =>
  page.route('**/api/session', async route => {
    if (route.request().method() !== 'GET') return route.continue(); // signing out
    const response = await route.fetch();
    const session = await response.json();
    const mali = session.sampleUsers.find(({ displayName }) => displayName === MALI);
    await route.fulfill({
      json: { ...session, googleSignInUrl: mali?.signInUrl, sampleUsers: [] },
    });
  });

export const guides = [
  {
    name: 'look-around',
    group: 'For everyone',
    title: 'Look around',
    intro: 'Reading needs no account.',
    start: '/',
    hasMotion: true,
    steps: [
      press('Press a headline to read it.', ['link', /Git jumped/]),
      press("Press the author's name to see who wrote it.", ['link', 'Kenji Sample']),
      look('This is their profile, with everything they published.'),
      press('Press **Projects** to see what members are building.', ['link', /\bProjects$/]),
      press('Press **Events** to see what is coming up.', ['link', /\bEvents$/]),
      press('Press an event to see where it is and how to join.', ['link', /robot night/]),
      look('The time is on the clock of the place where it happens.', page =>
        page.locator('.page-heading .intro')
      ),
    ],
  },
  {
    name: 'sign-in',
    group: 'For members',
    title: 'Sign in',
    intro:
      "You need a Google account. The first time you sign in, you get an account here too. Google's own pages are not in the pictures. On your own computer you can press **Continue as Mali Sample** or another sample person instead.",
    start: '/',
    before: offerGoogle,
    steps: [
      press('Press **Sign in** at the top.', ['link', 'Sign in']),
      press('Press **Continue with Google**, and choose your account on the page from Google.', [
        'link',
        'Continue with Google',
      ]),
      look('You are signed in, and this is **My account**. It has everything you made.', page =>
        page.getByRole('heading', { level: 1 })
      ),
      press('On a shared computer, press **Sign out** when you are done.', ['button', 'Sign out']),
    ],
  },
  {
    name: 'edit-your-profile',
    group: 'For members',
    title: 'Fill in your profile',
    intro:
      'With a profile you appear on the Members page. If you have none yet, the button is called **Create your profile**.',
    person: MALI,
    start: '/account',
    after: page =>
      page.request.put('/api/profile', {
        data: {
          handle: 'mali',
          status: 'Developer',
          skills: 'JavaScript, Arduino, CSS',
          company: 'Sample Studio',
          location: 'Bangkok',
          bio: 'Sample profile. Builds small gadgets and writes about screens and cameras.',
        },
      }),
    steps: [
      press('Press **Edit profile**.', ['link', 'Edit profile']),
      fill('Fill in the fields. Only the handle, status and skills are required.', {
        Status: { choose: 'Senior Developer' },
        Skills: 'JavaScript, Arduino, CSS, Canvas',
      }),
      press('Press **Save profile**.', ['button', 'Save profile']),
      press('Press **View profile** to see what others see.', ['link', 'View profile']),
      look('This is your page.', page => page.locator('.page-heading .intro')),
    ],
  },
  {
    name: 'write-a-post',
    group: 'For members',
    title: 'Write a post',
    intro: 'Say what you learned or built. You can add pictures, links, lists and code.',
    person: MALI,
    start: '/',
    hasPreview: true, // for the README
    after: deleteResult,
    steps: [
      press('Press **Write a post** at the top.', ['link', 'Write a post']),
      fill('Give it a title and a tag.', {
        Title: 'I built a clock that is always late',
        Tag: 'Gadgets',
      }),
      {
        text: 'Press **Choose File** and pick a picture. You can leave this out.',
        find: page => page.getByLabel('Picture (optional)'),
        act: async (target, page) => {
          await target.setInputFiles(PICTURE);
          await page.getByLabel('What the picture shows').fill('A departure board');
        },
      },
      {
        text: 'Write your post.',
        find: page => page.getByRole('textbox', { name: 'Post', exact: true }),
        act: async (target, page) => {
          await target.click();
          await page.keyboard.type('It adds two minutes for every bus it has missed.', { delay: 35 });
        },
        showAfter: true,
      },
      {
        text: 'Select some words to make them **bold**, or to turn them into a link.',
        find: page => page.locator('.selection-menu'),
        prepare: async page => {
          await page.getByText('It adds two').dblclick({ position: { x: 40, y: 12 } });
          await page.locator('.selection-menu').waitFor();
        },
        act: target => target.getByRole('button', { name: 'Bold' }).click(),
      },
      press('Press **Publish post**. If something is missing, a message appears at that field.', [
        'button',
        'Publish post',
      ]),
      look('Everyone can read it now. With these buttons you change, hide or delete it.', pageButtons),
    ],
  },
  {
    name: 'keep-a-draft',
    group: 'For members',
    title: 'Save a draft, and publish it later',
    intro: 'Nobody else can see a draft. This works the same way for projects and events.',
    person: MALI,
    start: '/blog/new',
    after: deleteResult,
    steps: [
      fill('Write as much as you want. A post needs a title, a tag and some text to be saved.', {
        Title: 'Things I learned about batteries',
        Tag: 'Power',
        Post: 'To be continued.',
      }),
      press('Press **Save as draft**.', ['button', 'Save as draft']),
      look('The page says that it is a draft.', notice('Draft')),
      press('Later, find it under **My account**.', ['link', 'My account']),
      press('Press its title to open it.', ['link', 'Things I learned about batteries']),
      press('When it is ready, press **Publish**.', ['button', 'Publish'], {
        done: page => page.getByRole('button', { name: 'Make it a draft' }),
      }),
      look('The message is gone, and everyone can read it.', page => page.locator('.page-heading')),
    ],
  },
  {
    name: 'hide-something',
    group: 'For members',
    title: 'Hide something you published',
    intro: 'Hiding is safer than deleting, because you can publish it again.',
    person: MALI,
    start: '/',
    steps: [
      press('Press **My account** at the top.', ['link', 'My account']),
      press(
        'Find it in the list, and press **Make it a draft**.',
        ['button', /^Make it a draft: How the wall/],
        {
          done: page => page.getByRole('button', { name: /^Publish: How the wall/ }),
        }
      ),
      look('It says **draft, only you can see it**.', page => page.locator('.record-row').first()),
      press('Press **Publish** to show it again.', ['button', /^Publish: How the wall/], {
        done: page => page.getByRole('button', { name: /^Make it a draft: How the wall/ }),
      }),
      look('Everyone can see it again.', page => page.locator('.record-row').first()),
    ],
  },
  {
    name: 'change-or-delete',
    group: 'For members',
    title: 'Change or delete something of yours',
    intro: 'Only you have these buttons on your posts, projects and events.',
    person: MALI,
    start: '/account',
    before: async page => {
      await page.request.post('/api/posts', {
        data: { title: 'A post with a mistake', tag: 'Test', body: '<p>Hello</p>' },
      });
    },
    steps: [
      press('Under **My account**, press its title.', ['link', 'A post with a mistake']),
      press('Press **Edit post**.', ['link', 'Edit post']),
      fill('Change what you want.', { Title: 'A post without a mistake' }),
      press('Press **Save changes**.', ['button', 'Save changes']),
      press('To delete it, press **Delete post**. The browser asks if you are sure.', [
        'button',
        'Delete post',
      ]),
      look("It is gone. This can't be undone.", page => page.locator('.page-heading')),
    ],
  },
  {
    name: 'add-a-project',
    group: 'For members',
    title: 'Add a project',
    intro: 'Something you built, with a description and what you built it with.',
    person: LEO,
    start: '/account',
    after: deleteResult,
    steps: [
      press('Under **My account**, press **Add a project**.', ['link', 'Add a project']),
      fill('Say what it is and what you used. Separate the technologies with commas.', {
        Title: 'Tide clock',
        'Built with': 'Python, LEDs',
        Description: 'Shows when the harbor has enough water for a small boat.',
      }),
      press('Press **Publish project**, or **Save as draft** to finish it later.', [
        'button',
        'Publish project',
      ]),
      look('Your project has its own page, and appears under Projects.', page =>
        page.locator('.page-heading')
      ),
    ],
  },
  {
    name: 'add-an-event',
    group: 'For members',
    title: 'Add an event',
    intro: 'A meetup, talk or workshop, in a place or online.',
    person: MALI,
    start: '/account',
    after: deleteResult,
    steps: [
      press('Under **My account**, press **Add an event**.', ['link', 'Add an event']),
      fill('Give it a title, and say when it starts and ends.', {
        Title: 'Coffee and code',
        Starts: { set: '2099-05-04T18:30' },
        Ends: { set: '2099-05-04T20:30' },
      }),
      fill('Choose the time zone of the place, say where it is, and describe it.', {
        'Time zone': { choose: 'Asia/Bangkok' },
        Location: 'A cafe in Bangkok',
        Description: 'Bring a laptop and something you are stuck on.',
      }),
      press('Press **Publish event**.', ['button', 'Publish event']),
      look('Everyone sees the time on the clock of that place.', page =>
        page.locator('.page-heading .intro')
      ),
    ],
  },
  {
    name: 'report-something',
    group: 'For members',
    title: 'Report something',
    intro:
      "For something that breaks the guidelines on the About page. The author doesn't see who reported it.",
    person: LEO,
    start: `/blog/${KENJIS_POST}`,
    after: async page => {
      await page.context().clearCookies();
      await page.goto('/sign-in');
      await page.getByRole('link', { name: `Continue as ${PLOY}` }).click();
      await page.waitForURL('**/account');
      await page.request.delete(`/api/posts/${KENJIS_POST}/reports`);
    },
    steps: [
      press('On its page, press **Report post**.', ['link', 'Report post']),
      fill('Say what is wrong.', {
        'What is wrong with it?': 'This is about cars, not about something you built.',
      }),
      press('Press **Send report**.', ['button', 'Send report']),
      look('The organizers have it now.', page => page.locator('.page-heading')),
    ],
  },
  {
    name: 'delete-your-account',
    group: 'For members',
    title: 'Delete your account',
    intro:
      'This removes your profile and your drafts. What you published stays, so delete those first if you want them gone.',
    person: LEO,
    start: '/',
    steps: [
      press('Press **My account** at the top.', ['link', 'My account']),
      look(
        "At the bottom, press **Delete my account**. The browser asks if you are sure. This can't be undone, so the guide stops here.",
        page => page.getByRole('button', { name: 'Delete my account' })
      ),
    ],
  },
  {
    name: 'handle-a-report',
    group: 'For organizers',
    title: 'Handle a report',
    intro:
      'Look at what was reported, then dismiss the report or [take it down](#take-something-down-and-put-it-back).',
    person: PLOY,
    start: '/',
    before: async page => {
      await page.context().clearCookies();
      await page.goto('/sign-in');
      await page.getByRole('link', { name: `Continue as ${LEO}` }).click();
      await page.waitForURL('**/account');
      await page.request.post(`/api/posts/${KENJIS_POST}/reports`, {
        data: { reason: 'This is about cars, not about something you built.' },
      });
      await page.context().clearCookies();
      await page.goto('/sign-in');
      await page.getByRole('link', { name: `Continue as ${PLOY}` }).click();
      await page.waitForURL('**/account');
    },
    steps: [
      press('Press **Organizer** at the top. Only organizers have this button.', ['link', 'Organizer']),
      press('Under Reports you see who reported what, and why. Press the title to look at it.', [
        'link',
        /^Volkswagen/,
      ]),
      look('If it breaks the guidelines, press **Take down post** here. That also closes the report.', page =>
        page.getByRole('link', { name: 'Take down post' })
      ),
      press('If it is fine, go back to **Organizer**.', ['link', 'Organizer']),
      press('Press **Dismiss**.', ['button', /^Dismiss/], {
        done: page => page.getByText('Nothing to look at.'),
      }),
      look('The report is closed.', page => page.getByText('Nothing to look at.')),
    ],
  },
  {
    name: 'take-something-down',
    group: 'For organizers',
    title: 'Take something down, and put it back',
    intro: 'Nothing is deleted. Only the author and the organizers can still see it.',
    person: PLOY,
    start: `/blog/${KENJIS_POST}`,
    steps: [
      press('On its page, press **Take down post**.', ['link', 'Take down post']),
      fill('Give a reason. The author reads it.', {
        Reason: 'This is about cars, not about something you built.',
      }),
      press('Press **Take down**.', ['button', 'Take down']),
      look('The page now says that it was taken down, when and why.', notice('Taken down')),
      press('If it was a mistake, press **Put back**.', ['button', 'Put back'], {
        done: page => page.getByRole('link', { name: 'Take down post' }),
      }),
      look('Everyone can see it again.', page => page.locator('.page-heading')),
    ],
  },
  {
    name: 'block-a-member',
    group: 'For organizers',
    title: 'Block a member, and unblock them',
    intro:
      'For someone who keeps breaking the guidelines. They can still read, and delete their own work, but not publish, edit or report.',
    person: PLOY,
    start: '/profiles/kenji',
    after: async page => page.request.delete(await blockAddress(page)),
    steps: [
      press('On their profile, press **Block member**.', ['link', 'Block member']),
      fill('Give a reason. They read it.', {
        Reason: 'Kept posting advertisements after two reminders.',
      }),
      press('Press **Block**.', ['button', 'Block']),
      look('Their profile says so. Only they and the organizers see this message.', notice('Blocked')),
      press('To give them another chance, press **Unblock**.', ['button', 'Unblock'], {
        done: page => page.getByRole('link', { name: 'Block member' }),
      }),
      look('They can publish again.', page => page.locator('.page-heading')),
    ],
  },
];

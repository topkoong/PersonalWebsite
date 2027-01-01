# Testing

```bash
npm run lint            # mistakes, formatting, and the code shown in the guides
npm test                # server and front end, about 5 seconds
npm run test:coverage   # the same, and measures how much code they run
npm run test:e2e        # the built site in a real browser
```

All but `lint` need MongoDB running on your computer. The tests use databases of their own,
`personal-website-test` and `personal-website-e2e`, and empty them. They never touch your data.

Before the first `test:e2e`, download the browser once with `npx playwright install chromium`.

## What is tested, and where

| Tests | Tool | How they work | Number |
| --- | --- | --- | ---: |
| `server/test/` | Vitest, Supertest | Send real requests to the app, with a real database | 104 |
| `client/test/` | Vitest, Testing Library | Open the real routes in a simulated browser, with a stand-in for the server (`fakeServer`) | 82 |
| `e2e/pages.spec.js` | Playwright | Open every public page on a computer and a phone. Check for errors, broken pictures, things that stick out, accessibility, and the title of the tab | 26 |
| `e2e/journey.spec.js` | Playwright | Do what people do: read, sign in, write, add an event, edit, delete, keep a draft, take down, report, block | 10 |
| `e2e/motion.spec.js` | Playwright | Check that Home moves, can be paused, and stands still for people who ask for less motion | 6 |

Choose the lowest row that can catch the problem. A rule about who may do what belongs in
`server/test`. How a form reacts belongs in `client/test`. Use `e2e` for what needs a real browser,
such as selecting text or dropping a file.

## Coverage

Measured on December 31, 2026 with `npm run test:coverage`. It covers `server/test` and `client/test`,
not the browser tests.

| | Lines | Branches | Functions |
| --- | ---: | ---: | ---: |
| **Everything** | **96%** | **90%** | **95%** |
| Server | 96% | 89% | 99% |
| Front end | 96% | 91% | 91% |

A line is covered when a test runs it, and a branch when a test takes that side of a choice. Coverage
shows what is *not* tested. It doesn't prove that the rest is right.

The largest gaps:

| Not covered | Why |
| --- | --- |
| `editor/SelectionMenu.jsx` | Selecting text needs a real browser, so `e2e/journey.spec.js` tests it instead |
| The command part of `seed.js`, `demo.js`, `migrate.js` and `organizer.js` | The tests call the functions, not the commands |
| `index.js` and `main.jsx` | Left out of the numbers. They only start the programs |
| `home/ledBoard.js` | Left out of the numbers. It draws on a canvas, which needs a real browser, so `e2e/motion.spec.js` tests it |

For every line, open `coverage/index.html` after measuring. The command fails if coverage drops below
90% of lines, functions and statements, or 85% of branches. The limits are in
[`vitest.config.js`](../vitest.config.js).

**Not tested automatically:** signing in with a real Google account. It was tried by hand on December 31, 2026,
and worked. The code that runs after Google answers has tests.

## Writing a test

For the server, `useTestDatabase()` gives an empty database before each test. Copy the closest test in
[`content.test.js`](../server/test/content.test.js).

For a page:

```jsx
test('a visitor sees the post', async () => {
  fakeServer({ 'GET /posts/p1': { ...post, title: 'Hello' } });
  openPage('/blog/p1');
  expect(await screen.findByRole('heading', { name: 'Hello' })).toBeVisible();
});
```

Find things the way a person would, by their label or text, not by class name.

When a browser test fails, run `npx playwright test --ui` to watch it step by step.

## Pictures and videos

The pictures, videos and two of the guides are made by Playwright too, on the same test site. They aren't tests, but a
guide that no longer works stops its command. Run them after changing how the site looks or what a button says:

| Command | Makes | Takes about |
| --- | --- | --- |
| `npm run docs:screenshots` | The [user journey](user-journey.md) and [design system](design-system.md) pictures | 1 minute |
| `npm run docs:components` | The [component map](component-map.md) and its video | 2 minutes |
| `npm run docs:guides` | The [step-by-step guides](how-to.md) and their videos | 6 minutes |

The last two need [ffmpeg](https://ffmpeg.org), for example from `brew install ffmpeg`.

## On GitHub

[`ci.yml`](../.github/workflows/ci.yml) runs all of the above on every pull request and on `master`.
The coverage report and the browser report are attached to each run.

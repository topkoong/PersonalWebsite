# The code, explained with snippets

The important parts of the code, each with the real lines and what they do. Read it from top to bottom to
follow a request, or jump to the part you are changing. The [code tour](code-tour.md) lists every file, and the
[developer guide](developer-guide.md) has the rules and the common changes.

| The server | The front end | Around it |
| --- | --- | --- |
| [Starting up](#starting-up) | [Addresses](#addresses) | [Sample data and commands](#sample-data-and-commands) |
| [The path of a request](#the-path-of-a-request) | [Getting data](#getting-data) | [Testing the server](#testing-the-server) |
| [Routes](#routes) | [Sending a form](#sending-a-form) | [Testing a page](#testing-a-page) |
| [Models](#models) | [Talking to the server](#talking-to-the-server) | [Testing in a browser](#testing-in-a-browser) |
| [Checking input](#checking-input) | [A page](#a-page) | |
| [Controllers](#controllers) | [A form field](#a-form-field) | |
| [Errors](#errors) | [Who is signed in](#who-is-signed-in) | |
| [Signing in](#signing-in) | [A button without a new page](#a-button-without-a-new-page) | |
| [Published, draft or taken down](#published-draft-or-taken-down) | [The text editor](#the-text-editor) | |
| [Reports and blocking](#reports-and-blocking) | [Colors and movement](#colors-and-movement) | |
| [Pictures](#pictures) | [The board of lights](#the-board-of-lights) | |
| [Search engines](#search-engines) | | |

`// …` means that some lines are left out. `npm run lint` checks that every snippet is still the same as the code. If
you change code that is shown here, it tells you which snippet to update.

# The server

## Starting up

From [`server/src/index.js`](../server/src/index.js):

```js
const config = loadConfig();

await mongoose.connect(config.mongoUri);
// …
const app = createApp(config, {
  sessionStore: MongoStore.create({ mongoUrl: config.mongoUri }),
});
// …
app.listen(config.port, config.host, error => {
  if (error) throw error;
  console.log(`Website running at http://localhost:${config.port}`);
});
```

- `loadConfig` reads the settings from `.env`. It is the only function that does.
- `createApp` builds the site but doesn't start it. That is why tests can use the same app without a port.
- Sessions are stored in MongoDB, so restarting the server signs nobody out.

## The path of a request

From [`server/src/app.js`](../server/src/app.js):

```js
app.use(passport.initialize());
app.use(passport.session());
// …
app.use(sessionRoutes(passport, config));
app.use('/api/posts', contentRoutes(Post, postSchema));
app.use('/api/projects', contentRoutes(Project, projectSchema));
app.use('/api/events', contentRoutes(Event, eventSchema));
app.use('/api/images', imageRoutes());
app.use('/api', organizerRoutes());
app.use('/api', profileRoutes());
app.use('/api', notFound);

// Every other address is a page.
app.use(pageRoutes(config, CLIENT_BUILD));

app.use(errorHandler);
```

- Express runs these from top to bottom until one of them answers. **The order matters.**
- `passport.session()` turns the cookie into `req.user`, so everything below it knows who is asking.
- Posts, projects and events use the same `contentRoutes`, each with its own model and rules.
- `notFound` answers for `/api` addresses that don't exist. All other addresses are pages.
- `errorHandler` is last, because it catches what goes wrong in everything above it.

## Routes

From [`server/src/routes/contentRoutes.js`](../server/src/routes/contentRoutes.js):

```js
router.get('/', content.list);
router.get('/mine', requireSignIn, content.listOwn);
router.get('/removed', requireSignIn, requireOrganizer, content.listRemoved);
router.get('/:id', content.show);
router.post('/', requireSignIn, requireNotBlocked, content.create);
router.put('/:id', requireSignIn, requireNotBlocked, content.update);
// Someone who is blocked may still hide their work, so the controller checks that.
router.put('/:id/visibility', requireSignIn, content.changeVisibility);
router.delete('/:id', requireSignIn, content.remove);
```

- Each line reads like a sentence: this method and address needs these checks, then runs this function.
- `requireSignIn` and `requireNotBlocked` run first, and stop the request if they don't agree.
- `/mine` and `/removed` are above `/:id`. Below it, Express would take the word "mine" for an id.

A check is a small function. It answers, or calls `next()` to let the request through:

From [`server/src/middleware/requireSignIn.js`](../server/src/middleware/requireSignIn.js):

```js
export function requireSignIn(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please sign in first' });
  next();
}
```

## Models

From [`server/src/models/Post.js`](../server/src/models/Post.js):

```js
const postSchema = new Schema(
  {
    ...contentFields,
    ...coverImageFields,
    tag: { type: String, required: true },
    body: { type: String, required: true }, // HTML from the editor. The client cleans it before showing it.
  },
  schemaOptions
);
// …
export const Post = mongoose.model('Post', postSchema);
```

- A model describes one collection in the database. Mongoose refuses records that don't fit.
- `contentFields` are the fields that posts, projects and events share, such as the title and the author.
- `schemaOptions` adds `createdAt` and `updatedAt`, and turns MongoDB's `_id` into `id` in answers.

The [database guide](database.md) has every field.

## Checking input

From [`server/src/validation/contentSchemas.js`](../server/src/validation/contentSchemas.js):

```js
export const postSchema = z.object({
  title: requiredText('Title'),
  tag: requiredText('Tag'),
  body: z.string('Write something first').min(1, 'Write something first'),
  ...coverImage,
  isDraft: isDraft.optional(),
});
```

- Zod checks what the browser sent before anything is saved. The texts are the messages people see.
- **Fields that are not listed are dropped.** Someone can send `author` or `removal`, and nothing happens. If a new
  field doesn't get saved, it is usually missing here.

A building block can also change the value. This one turns `React, Express` into a list:

From [`server/src/validation/fields.js`](../server/src/validation/fields.js):

```js
export const commaSeparatedList = message =>
  z
    .string(message)
    .transform(text =>
      text
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    )
    .refine(items => items.length > 0, message);
```

## Controllers

`createContentController(Model, schema)` returns the functions for one kind of content. Adding something:

From [`server/src/controllers/contentController.js`](../server/src/controllers/contentController.js):

```js
async create(req, res) {
  const { isDraft = false, ...fields } = schema.parse(req.body);
  const item = new Model({ ...fields, author: req.user._id, authorName: req.user.displayName });
  setVisibility(item, isDraft);
  await item.save();
  await updateImageVisibility(item);
  res.status(201).json(item);
},
```

- `schema.parse` throws an error if a field is wrong. There is no `if` for it, because `errorHandler` answers.
- The author comes from `req.user`, never from the form.

Changing or deleting something starts by finding it with this:

From [`server/src/controllers/contentController.js`](../server/src/controllers/contentController.js):

```js
// Finding by id and author together is what stops people changing each other's work.
const ownedBy = req => ({ _id: req.params.id, author: req.user._id });
```

It asks for the item with this id **and** this author. For someone else's post it finds nothing, and the answer is
"Not found". This one line protects everybody's work.

## Errors

From [`server/src/middleware/errorHandler.js`](../server/src/middleware/errorHandler.js):

```js
if (error instanceof ZodError) {
  const fields = {};
  for (const issue of error.issues) fields[issue.path.join('.')] ??= issue.message;
  return res.status(400).json({ message: INVALID_FIELDS, fields });
}
```

- Any error thrown in a route ends up here, so controllers don't need `try` and `catch`.
- For a wrong form, the answer has one message for each field, such as `{ "title": "Title is required" }`. The front end
  shows it [under that field](#a-form-field).

## Signing in

Google sends people back with their name and picture. This finds their account, or creates it:

From [`server/src/services/accountService.js`](../server/src/services/accountService.js):

```js
export function findOrCreateGoogleUser({ id, displayName, photos }) {
  return User.findOneAndUpdate(
    { googleId: id },
    { displayName, avatarUrl: photos?.[0]?.value ?? '' },
    { upsert: true, returnDocument: 'after' }
  );
}
```

`upsert: true` means "update it, or insert it if it isn't there". Then Passport keeps only the id in the session:

From [`server/src/config/passport.js`](../server/src/config/passport.js):

```js
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => {
  User.findById(id).then(user => done(null, user ?? false), done);
});
```

The user is loaded again on every request. If you make someone an organizer or block them, it works at once.

## Published, draft or taken down

Two fields decide who sees something: `isDraft`, which the author controls, and `removal`, which organizers control.

| | Visitors and members | Its author | Organizers |
| --- | :-: | :-: | :-: |
| Published | ✓ | ✓ | ✓ |
| Taken down | | ✓ | ✓ |
| Draft | | ✓ | |

Lists use this filter, and so do the pages for search engines and the sitemap:

From [`server/src/models/contentFields.js`](../server/src/models/contentFields.js):

```js
/** Finds only what everyone may see. Every public list and page must use this. */
export const PUBLIC_ONLY = { removal: null, isDraft: { $ne: true } };
```

**Use it in every new public list.** It says "not true" instead of "false", because records from before there were drafts
don't have the field. Those stay public.

For one item, the controller asks:

From [`server/src/controllers/contentController.js`](../server/src/controllers/contentController.js):

```js
/** Authors see all of their own work. Organizers also see what was taken down, but no drafts. */
function canSee(user, item) {
  if (user && item.author?._id.equals(user._id)) return true;
  if (item.isDraft) return false;
  return !item.removal || Boolean(user?.isOrganizer);
}
```

And this happens when an author changes it:

From [`server/src/controllers/contentController.js`](../server/src/controllers/contentController.js):

```js
function setVisibility(item, isDraft) {
  item.isDraft = isDraft;
  // Making it a draft and publishing it again keeps the first date.
  if (!isDraft) item.publishedAt ??= new Date();
}
```

`??=` fills in the date only if there is none. A post that was a draft for a month shows the day it was published, not the
day it was started.

## Reports and blocking

From [`server/src/services/reportService.js`](../server/src/services/reportService.js):

```js
/** Saves what a member says about an item. Reporting it again only changes their reason. */
export function saveReport(item, reporter, reason) {
  return Report.findOneAndUpdate(
    { item: item._id, reporter: reporter._id, closedAt: null },
    { kind: item.constructor.modelName, reporterName: reporter.displayName, reason },
    { upsert: true, returnDocument: 'after' }
  );
}
```

- It looks for an open report by this person about this item, and changes it. If there is none, it adds one. Nobody can
  fill the list by reporting the same thing many times.
- `kind` is the name of the model, so one collection can hold reports about posts, projects and events.

A block is a field on the user. This check reads it:

From [`server/src/middleware/requireNotBlocked.js`](../server/src/middleware/requireNotBlocked.js):

```js
export function requireNotBlocked(req, res, next) {
  if (req.user.block) return res.status(403).json({ message: 'An organizer blocked this account' });
  next();
}
```

**Every new route that saves something needs it.**

## Pictures

A picture is uploaded before the form is saved, and the form then holds only its address. After each change, this deletes
the pictures that are no longer used:

From [`server/src/services/imageService.js`](../server/src/services/imageService.js):

```js
export async function deleteUnusedImages(before, after = {}) {
  const stillUsed = new Set(findImageIds(after));
  const unused = findImageIds(before).filter(id => !stillUsed.has(id));
  if (unused.length > 0) await Image.deleteMany({ _id: { $in: unused }, owner: before.author });
}
```

- `findImageIds` looks for picture addresses in the cover and in the text.
- `owner: before.author` makes sure that nobody can delete someone else's picture by using its address in a post.

`updateImageVisibility`, in the same file, hides the pictures of drafts and of things that are taken down.

## Search engines

Many search engines and all link previews read only the first HTML. The server looks up the page and puts its title and
description in:

From [`server/src/routes/pageRoutes.js`](../server/src/routes/pageRoutes.js):

```js
const page = await describePage(req.path.replace(/(.)\/+$/, '$1'), siteUrl);
res.status(page.status).type('html').send(renderPage(template, page));
```

- `describePage` finds out what is at the address. For a post that doesn't exist, `status` is 404.
- `renderPage` writes it into `index.html`. Everything people wrote goes through `escapeHtml` first, so a title can't
  contain code:

From [`server/src/seo/text.js`](../server/src/seo/text.js):

```js
export const escapeHtml = text =>
  String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);
```

# The front end

## Addresses

From [`client/src/routes.jsx`](../client/src/routes.jsx):

```jsx
{
  path: 'blog/:id/edit',
  lazy: lazyPostForm,
  loader: authorOnly(loadPost),
  action: submitForm('put', '/posts/:id', toPost),
},
```

Every page is described like this in `routes.jsx`:

- `path` is the address. `:id` can be anything, and is passed on.
- `loader` gets the data before the page shows. `authorOnly` first checks that it is your own post.
- `action` runs when the form on the page is sent.
- `lazy` downloads the page only when someone opens it, because the editor is large. Other pages have `Component`.

## Getting data

From [`client/src/data/loaders.js`](../client/src/data/loaders.js):

```js
const loadFrom =
  path =>
  ({ params }) =>
    api.get(fillPath(path, params));
// …
export const loadPost = loadFrom('/posts/:id');
```

`loadFrom('/posts/:id')` makes a loader. On `/blog/7`, it asks the server for `/api/posts/7`.

Loaders can be wrapped to guard a page:

From [`client/src/data/loaders.js`](../client/src/data/loaders.js):

```js
export const signedInOnly =
  (loader = () => null) =>
  async args => {
    const { user } = await api.get('/session');
    if (!user) throw redirect('/sign-in');
    return loader(args, user);
  };
```

It asks who is signed in, sends visitors to the sign-in page, and otherwise runs the real loader. The guards make the site
pleasant to use. The protection is on the server.

## Sending a form

From [`client/src/data/actions.js`](../client/src/data/actions.js):

```js
export const submitForm =
  (method, path, goTo) =>
  async ({ request, params }) => {
    const values = readForm(await request.formData());
    try {
      const saved = await api[method](fillPath(path, params), values);
      return redirect(typeof goTo === 'function' ? goTo(saved) : fillPath(goTo, params));
    } catch (error) {
      if (error instanceof ApiError) return { message: error.message, fields: error.fields ?? {} };
      throw error;
    }
  };
```

- `readForm` turns the fields into an object. The names of the inputs are the names in the API.
- When it is saved, `redirect` opens the next page. `goTo` can be an address, or a function that makes one from what was saved.
- When the server refuses, the messages are returned instead. The page stays open, and what was written stays in it.

## Talking to the server

From [`client/src/api/client.js`](../client/src/api/client.js):

```js
async function send(method, path, { body, contentType } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: contentType && { 'Content-Type': contentType },
    body,
  });
  const isJson = response.headers.get('content-type')?.includes('json');
  const result = isJson ? await response.json() : undefined;
  if (!response.ok) throw new ApiError(response.status, result);
  return result;
}
```

- This is the only place that calls `fetch` for this site's server. The browser adds the session cookie by itself.
- Any answer other than success becomes an `ApiError`, with the server's messages in it.

## A page

From [`client/src/pages/PostPage.jsx`](../client/src/pages/PostPage.jsx):

```jsx
export function PostPage() {
  const post = useLoaderData();
  return (
    <Page
      article
      title={post.title}
      intro={<Byline author={authorOf(post)} date={post.publishedAt} label={post.tag} />}
      actions={<ItemActions item={post} kind="post" />}
    >
      <DraftNotice item={post} kind="post" />
      <RemovalNotice item={post} kind="post" />
      {post.coverImageUrl && (
        <img className="article-image" src={post.coverImageUrl} alt={post.coverImageAlt} />
      )}
      {/* Posts are HTML that people wrote, so remove anything that could run code. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.body) }} />
      <Link to="/blog" viewTransition>
        Back to the blog
      </Link>
    </Page>
  );
}
```

- `useLoaderData()` gives what the loader fetched. A page never fetches anything itself.
- `Page` draws the frame: the title, the line below it, and the buttons.
- `ItemActions` decides which buttons this person gets. The two notices show nothing for a post that is simply public.
- **`DOMPurify.sanitize` removes anything that could run code.** Never show the HTML of a post without it.

## A form field

From [`client/src/components/forms/Field.jsx`](../client/src/components/forms/Field.jsx):

```jsx
const error = useActionData()?.fields?.[name];
const message = error || hint;
const messageId = `${name}-message`;
// …
    {message && (
      <p id={messageId} className={error ? 'field-error' : 'field-hint'}>
        {message}
      </p>
    )}
```

- `useActionData()` is what `submitForm` returned, so the message of the server for this field.
- The hint and the error use the same place, so the form doesn't jump.

The buttons are in `FormPage`. The second one sends `isDraft` together with the fields:

From [`client/src/components/forms/FormPage.jsx`](../client/src/components/forms/FormPage.jsx):

```jsx
{canSaveDraft && (
  <button className="button" name="isDraft" value="true" disabled={isSaving}>
    Save as draft
  </button>
)}
```

## Who is signed in

From [`client/src/hooks/useSession.js`](../client/src/hooks/useSession.js):

```js
export const useSession = () => useRouteLoaderData('session') ?? NOBODY;
// …
export function useIsAuthor(item) {
  const { user } = useSession();
  return Boolean(user) && item.author?.id === user.id;
}
```

The outermost route loads the session once, with the id `session`. Any component can read it from there. That is why the
site needs no store such as Redux.

## A button without a new page

Most forms end by opening another page. **Publish** and **Make it a draft** stay where they are, so they use a fetcher:

From [`client/src/components/account/VisibilityButton.jsx`](../client/src/components/account/VisibilityButton.jsx):

```jsx
<fetcher.Form method="post" action={address ? `${address}/visibility` : 'visibility'}>
  <input type="hidden" name="isDraft" value={String(!item.isDraft)} />
  <button
    className="button"
    disabled={fetcher.state !== 'idle'}
    aria-label={address && `${label}: ${item.title}`}
  >
    {label}
  </button>
</fetcher.Form>
```

React Router sends it to the action, then runs the loaders of the page again. The label changes by itself, because the
item is new.

## The text editor

From [`client/src/components/editor/RichTextEditor.jsx`](../client/src/components/editor/RichTextEditor.jsx):

```jsx
onUpdate: ({ editor: updated }) => setHtml(updated.isEmpty ? '' : updated.getHTML()),
// …
  <input type="hidden" name={name} value={html} />
```

The editor isn't a normal input. On every change, its text is copied as HTML into a hidden one, which is sent with the
form.

Each button is one entry in a list. To add a button, add an entry:

From [`client/src/components/editor/tools.js`](../client/src/components/editor/tools.js):

```js
{ id: 'bold', name: 'bold', label: 'Bold', Icon: Bold, run: chain => chain.toggleBold() },
```

## Colors and movement

Colors, fonts and spaces have names, and all other styles use the names:

From [`client/src/styles/tokens.css`](../client/src/styles/tokens.css):

```css
--color-text-muted: #a3a3a3; /* dates, hints, empty lists */
--color-accent: #3df5c4; /* links, main buttons, author names */
--color-band: #dd3f4b; /* behind page headings. From the 2018 site's header */
```

All movement is inside a check, so it doesn't run for people whose device asks for less:

From [`client/src/styles/motion.css`](../client/src/styles/motion.css):

```css
@media (prefers-reduced-motion: no-preference) {
  /* The headline on Home arrives word by word. */
  .hero h1 span {
    display: inline-block;
    animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    animation-delay: calc(var(--index) * 60ms);
  }
```

`--index` is the number of the word, set in `Hero.jsx`. Each word starts 60 milliseconds after the one before it. The
[design system](design-system.md) explains the rest.

## The board of lights

From [`client/src/components/home/ledBoard.js`](../client/src/components/home/ledBoard.js):

```js
function nextFrame(now) {
  // After a pause, continue where it was instead of jumping ahead.
  const elapsed = Math.min(now - lastFrame, 50);
  lastFrame = now;
  clock += elapsed;
  draw(elapsed);
  request = requestAnimationFrame(nextFrame);
}
```

- The browser calls this before each picture it draws, usually 60 times a second.
- `elapsed` is the time since the last one. Using it makes the speed the same on every screen.
- `ledBoard.js` only draws. `LedBoard.jsx` starts it, and pauses it when it is scrolled out of view.

# Around it

## Sample data and commands

From [`server/src/database/seed.js`](../server/src/database/seed.js):

```js
export async function removeSamples() {
  for (const [Model, records] of [...samples, [Image, sampleImages]]) {
    await Model.deleteMany({ _id: { $in: records.map(record => record._id) } });
  }
}
```

The samples have fixed ids, so the command removes exactly those and leaves other records alone. **It also resets
samples that you changed.** At the end of the file:

From [`server/src/database/seed.js`](../server/src/database/seed.js):

```js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
```

This is true only when the file is started as a command. Tests can then import its functions without running it.

## Testing the server

From [`server/test/content.test.js`](../server/test/content.test.js):

```js
test('technologies are stored as a list', async () => {
  const agent = await signInAs(mali);
  const { body } = await agent.post('/api/projects').send(project).expect(201);
  expect(body.technologies).toEqual(['Python', 'Raspberry Pi']);
});
```

- `signInAs` returns a browser that is signed in as a sample person.
- The request goes through the whole app, to a real database that is only for tests and is emptied before each one.

## Testing a page

From [`client/test/drafts.test.jsx`](../client/test/drafts.test.jsx):

```jsx
test('publishing a new project sends no draft', async () => {
  const changes = fakeServer({ user: mali, 'POST /projects': project });
  const { user } = openPage('/projects/new');
  await user.click(await screen.findByRole('button', { name: 'Publish project' }));
  await waitFor(() => expect(changes).toHaveLength(1));
  expect(changes[0].body).not.toHaveProperty('isDraft');
});
```

- `fakeServer` stands in for the server. It answers with samples, and remembers what was sent.
- `openPage` opens the real app at an address. The test then looks for things by their name, as a person would.

## Testing in a browser

From [`e2e/journey.spec.js`](../e2e/journey.spec.js):

```js
test("other people's work has no edit buttons, and its edit page is not found", async ({ page }) => {
  await signInAs(page, 'Mali Sample');
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0306');
  await expect(page.getByRole('heading', { level: 1, name: /Shinjuku/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Edit post' })).toHaveCount(0);
  await page.goto('/blog/5a5a5a5a5a5a5a5a5a5a0306/edit');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
```

Playwright opens the built site in a real browser, with a server and database of its own. [Testing](testing.md) says which
kind of test to choose.

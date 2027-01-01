# Set up the admin

The admin of this site is called an **organizer**. This page goes from a fresh copy of the code to an organizer account that works.
What an organizer does afterwards is in the [organizer's guide](organizer-guide.md).

**How it works:** there is no admin password and no separate admin page to sign in to. An organizer is a normal account with one extra right.
Someone with access to the database gives it with a command. The site has no button for it, so nobody can make themselves an organizer.

| You want | Do |
| --- | --- |
| To try it, or show it to someone | [The demo](#the-quick-way-the-demo), one command |
| An organizer on your own computer | [Steps 1 to 4](#on-your-own-computer) |
| An organizer on the site that is online | [Online](#online) |

## The quick way: the demo

```bash
./start-demo.sh
```

Open <http://localhost:5070/sign-in> and choose **Continue as Ploy Sample**. Ploy is an organizer already.

The demo has a database of its own, so nothing you do there changes your real one. `./start-demo.sh --reset` deletes what you did in the
demo, and starts again from the samples. Stop it with Ctrl+C.

## On your own computer

### 1. Start the site

Follow [part 1 of the runbook](runbook.md#part-1-on-your-own-computer), steps 1 to 5. If that was done before, this is enough:

```bash
./start-local.sh
```

**Check:** <http://localhost:5050> shows the home page.

### 2. Sign in once

The account must exist before it can become an organizer. Open <http://localhost:5050/sign-in>, and sign in with Google or as a sample person.

**Check:** you see **My account**, with your name.

### 3. Give the account the right

Leave the site running, and open a second terminal in the folder of the project. List the accounts:

```bash
npm run organizer
```

Each line is an id and a name. Copy the id of the right person, and put it in place of `<id>`:

```bash
npm run organizer -- <id>
```

**Check:** it answers "… is now an organizer".

### 4. See that it works

Reload the site. Nobody has to sign in again.

- [ ] The menu has **Organizer**.
- [ ] That page opens, with Reports, Taken down and Blocked members.
- [ ] Someone else's post has the button **Take down post**.
- [ ] In a private window, without signing in, the menu has no **Organizer**, and <http://localhost:5050/organizer> only asks you to sign in.

## Online

The same, with two differences: the person signs in on the online site, and the command must reach the online database.
Follow [Choose the first organizer](runbook.md#choose-the-first-organizer) in the runbook.

## Before you hand the site to someone else

- [ ] Their own account is an organizer. Everyone uses their own, and nobody shares one.
- [ ] There are at least two organizers, for when one is away.
- [ ] They have read the [organizer's guide](organizer-guide.md).
- [ ] Whoever shouldn't be an organizer any more isn't: `npm run organizer -- <id> --stop`.

## When it doesn't work

| What you see | Why, and what to do |
| --- | --- |
| The list is empty, or a name is missing | That person hasn't signed in yet, or the command uses another database than the site. Look at `MONGO_URI` in `.env` |
| "There is no account with the id …" | The id isn't complete. Copy it again from the list |
| No **Organizer** in the menu | Reload. Then look under **My account** whether you are signed in with the account you chose: a Google account and a sample person are two accounts |
| `command not found: npm` | Install Node.js, [step 1 of the runbook](runbook.md#1-install-the-tools) |
| `ECONNREFUSED` | The database isn't running: `brew services start mongodb-community` |

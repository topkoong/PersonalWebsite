# Runbook: set it up, and put it online

From an empty computer to a site that people can visit, one step at a time. No knowledge of this project is needed.
After each step, **Check** says how to know that it worked. Don't go on until it does.

- [Part 1. On your own computer](#part-1-on-your-own-computer)
- [Part 2. Before you go online](#part-2-before-you-go-online)
- [Part 3. Put it online, on any host](#part-3-put-it-online-on-any-host)
- [Part 4. Examples](#part-4-examples): [a server of your own](#example-a-server-of-your-own-vps) ·
  [AWS](#example-aws) · [Azure](#example-azure) · [Vercel](#example-vercel)
- [Part 5. Right after the first start](#part-5-right-after-the-first-start)
- [Part 6. Looking after it](#part-6-looking-after-it): [updates](#update-the-site) · [going back](#go-back-to-the-version-before) ·
  [backups](#back-up) · [restoring](#restore-a-backup) · [secrets](#change-a-secret)
- [When something goes wrong](#when-something-goes-wrong)

**What has been tried.** The site isn't online yet. On December 31, 2026 these steps were rehearsed: a production start
from a fresh copy of the code, choosing an organizer, a backup and a restore. The steps for
[a server of your own](#example-a-server-of-your-own-vps) ran in an empty Ubuntu 24.04, except the parts that need a real
server and domain. The AWS, Azure and Vercel examples follow each company's documentation from that day, but have
**not** been tried.

## What you are setting up

```mermaid
flowchart LR
  visitor["Someone's browser"] -- "HTTPS" --> proxy["The host's front door<br>handles HTTPS"]
  proxy -- "HTTP" --> node["One Node.js program<br>npm start"]
  node --> db[("MongoDB<br>everything is stored here,<br>pictures too")]
  node -- "sign-in" --> google["Google"]
```

There is **one program and one database**. The program sends the pages and answers their requests. It keeps nothing on its own
disk, so you can replace it at any time. Everything that matters is in the database, so that is what you
[back up](#back-up).

# Part 1. On your own computer

This gives you the full site with sample people. You need no accounts anywhere.

### 1. Install the tools

The commands are for a Mac. On Windows, install [WSL](https://learn.microsoft.com/windows/wsl/install) first, and follow the
Linux instructions inside it.

| Tool | What for | How |
| --- | --- | --- |
| [Homebrew](https://brew.sh) | Installs the others | The command on its home page |
| Git | Gets the code | `brew install git` |
| [nvm](https://github.com/nvm-sh/nvm#installing-and-updating) | Installs the right version of Node.js | The command on its page, then open a new terminal |
| [MongoDB](https://www.mongodb.com/docs/manual/installation/) | The database | `brew tap mongodb/brew`, then `brew install mongodb-community` |

Start the database. It then also starts whenever the computer does:

```bash
brew services start mongodb-community
```

**Check:** `mongosh --eval "db.version()"` prints a version number.

### 2. Get the code

```bash
git clone https://github.com/topkoong/PersonalWebsite.git
cd PersonalWebsite
nvm install
npm ci
```

`nvm install` reads the Node version from `.nvmrc`. `npm ci` downloads the libraries.

**Check:** `node --version` starts with `v26`.

### 3. Make the settings file

```bash
cp .env.example .env
```

It works as it is. `.env` will hold your secrets, so it is never sent to GitHub.

### 4. Add sample people and posts

```bash
npm run seed
```

**Only do this in an empty or practice database.** Running it again puts the samples back as they were, and undoes what you
changed in them. It never touches anything else.

### 5. Start it

```bash
npm run build
npm start
```

**Check:** <http://localhost:5050> shows the home page with posts. Choose **Sign in**, then one of the sample people.

Stop it with Ctrl+C. When you want to change the code, use `npm run dev` instead and open <http://localhost:3000>, which
updates while you type.

### 6. Make yourself the organizer

Sign in once, so that you have an account. Then:

```bash
npm run organizer            # lists the accounts with their ids
npm run organizer -- <id>    # makes that person an organizer
```

**Check:** reload the site. The menu now has **Organizer**. If not, see [Set up the admin](admin-setup.md#when-it-doesnt-work). The [organizer's guide](organizer-guide.md) explains that page.

### 7. Sign in with Google (optional here, required online)

1. Open the [Google Auth Platform](https://console.cloud.google.com/auth/overview) and create a project.
2. Fill in the name of the site and your email address. As audience, choose **External**.
3. Under **Clients**, create a client of the type **Web application**. Add this as an authorized redirect address:
   `http://localhost:5050/auth/google/callback`
4. Copy the client id and client secret into `.env`, as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. Restart the site.

**Check:** the sign-in page shows **Continue with Google**, and it brings you to **My account**.

# Part 2. Before you go online

### Decide

| Question | Advice |
| --- | --- |
| What is the community called? | Change `site.name` in [`content.js`](../client/src/content.js). Read the other words there too |
| Which address? | Buy a domain name at any registrar. Most hosts also give you a free address to start with |
| Which host? | See the table below |
| Who is the organizer? | At least two people is better, for when one is away |
| What is still missing? | Read [What is missing](developer-guide.md#what-is-missing). There are no limits on how much a member can publish |

| Host | Choose it when | Mind |
| --- | --- | --- |
| [A server of your own (VPS)](#example-a-server-of-your-own-vps) | You want a fixed price and no surprises. **These steps are rehearsed** | You install updates of the system yourself |
| [AWS](#example-aws) | Your other systems are there | The most parts to set up. HTTPS needs a load balancer, which costs extra |
| [Azure](#example-azure) | Your other systems are there | Your own domain needs a paid plan |
| [Vercel](#example-vercel) | You already use it, and can change the code | **The site doesn't run there as it is** |

Any other host works too if it can run Node.js 26 all the time, set environment variables, and give the site HTTPS.

### Get a database online

[MongoDB Atlas](https://www.mongodb.com/atlas) runs MongoDB for you, and works with every host here.

1. Create an account, a project and a cluster. The free one is enough to begin with: it holds 0.5 GB. Choose a region
   near your host.
2. Create a database user with a **long, generated password**. Give it only "read and write to any database".
3. Under network access, add the addresses that may connect:
   - Your own computer, for backups and for choosing organizers.
   - Your host's outgoing addresses, if they are fixed. If they aren't, add `0.0.0.0/0`, which means anywhere. The password is then
     the only lock, so it must be a long one.
4. Choose **Connect**, then **Drivers**, and copy the address. Put in the password, and the name of the database before the `?`:

   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/personal-website?retryWrites=true
   ```

   Without a name, everything ends up in a database called `test`.

This address is `MONGO_URI`. **It is a secret**, because it contains the password.

> The free cluster [pauses after 30 days](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) in which nothing
> connects. Don't count on it for backups: [make your own](#back-up).

### Prepare Google

In the same place as in [step 7](#7-sign-in-with-google-optional-here-required-online), create a **second** client for the online
site, so that your computer and the site don't share a secret. Its redirect address is
`https://your-domain/auth/google/callback`.

Then open **Audience** and choose **Publish app**, so that it is for everyone and not only for testing. The site asks only for a
name and a picture.

### Collect the settings

| Setting | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `SITE_URL` | The public address, such as `https://your-domain`, without a slash at the end |
| `MONGO_URI` | The address of the database |
| `SESSION_SECRET` | A long random text. Make one with `node -p "crypto.randomBytes(32).toString('hex')"` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From the client for the online site |
| `NPM_CONFIG_INCLUDE` | `dev`, only if the host builds the site. [Why](#1-install-build-start) |
| `PORT` | Leave it out if the host sets it. Otherwise any free port |

Keep them in a password manager. Never put them in the code, in a chat or in a screenshot. Leave out `DEV_LOGIN`: the sample
sign-in is always off when `NODE_ENV` is `production`.

# Part 3. Put it online, on any host

Every host does the same six things. Only the buttons differ, and [Part 4](#part-4-examples) shows some.

### 1. Install, build, start

| Step | Command |
| --- | --- |
| Install | `npm ci --include=dev` |
| Build | `npm run build` |
| Start | `npm start` |

**`--include=dev` matters.** When `NODE_ENV` is `production`, npm leaves out the tools that build the site, and the build
stops with `vite: not found`. If you can't change the host's install command, set `NPM_CONFIG_INCLUDE=dev`, which does the same.

### 2. Use Node.js 26

Many hosts read it from `.nvmrc`. An older version doesn't work, because the site uses `Temporal` for the times of events.

### 3. Enter the settings

Enter those [you collected](#collect-the-settings) where the host keeps environment variables or secrets.

### 4. Provide HTTPS

The host must accept HTTPS and pass requests on with the header `X-Forwarded-Proto: https`. Nearly all do. **Without it, nobody
can sign in**, because the sign-in cookie is only sent over HTTPS.

### 5. Set the health check

If the host asks for an address to check whether the site is alive, use `/robots.txt`. It answers 200 without using the database.

### 6. Connect the domain

The host tells you which DNS record to add at your registrar. It can take from minutes to a day before it works everywhere.
Afterwards, `SITE_URL` and the redirect address at Google must both have exactly this domain.

Then go on with [Part 5](#part-5-right-after-the-first-start).

# Part 4. Examples

Replace `your-domain` and everything between `<` and `>`.

## Example: a server of your own (VPS)

For Ubuntu 24.04 at any provider, such as DigitalOcean, Hetzner, Linode, or a virtual machine at AWS or Azure. Choose one with at
least 1 GB of memory. **Rehearsed**, except the firewall, the service in step 5 and a real domain.

First add a DNS record of the type A for `your-domain`, with the server's address. Then connect with `ssh`.

**1. Close all doors except SSH and the web**

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

**2. Install Node.js 26**

```bash
curl -fsSL https://deb.nodesource.com/setup_26.x -o nodesource_setup.sh
sudo -E bash nodesource_setup.sh
sudo apt-get install -y nodejs git
```

**Check:** `node -v` starts with `v26`.

**3. Get the code and build it**, as a user that can do nothing else:

```bash
sudo adduser --system --group --home /srv/site site
sudo -u site -H git clone https://github.com/topkoong/PersonalWebsite.git /srv/site/app
cd /srv/site/app
sudo -u site -H npm ci
sudo -u site -H npm run build
```

**4. Enter the settings.** Open the file with `sudo nano /etc/site.env`:

```text
NODE_ENV=production
HOST=127.0.0.1
PORT=5050
SITE_URL=https://your-domain
MONGO_URI=<the address of the database>
SESSION_SECRET=<a long random text>
GOOGLE_CLIENT_ID=<id>
GOOGLE_CLIENT_SECRET=<secret>
```

`HOST=127.0.0.1` means that only programs on this server reach the site directly. Then let only the administrator read the file:

```bash
sudo chmod 600 /etc/site.env
```

**5. Let the system start it**, also after a crash or a restart. Open `sudo nano /etc/systemd/system/site.service`:

```ini
[Unit]
Description=Community site
After=network-online.target
Wants=network-online.target

[Service]
User=site
WorkingDirectory=/srv/site/app/server
EnvironmentFile=/etc/site.env
ExecStart=/usr/bin/node src/index.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now site
```

**Check:** `curl -I http://127.0.0.1:5050/robots.txt` answers `200`. If not, `sudo journalctl -u site -n 50` says why.

**6. Add HTTPS with [Caddy](https://caddyserver.com/docs/install)**, which gets the certificate and renews it by itself:

```bash
sudo apt install --yes debian-keyring debian-archive-keyring apt-transport-https curl gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install caddy
```

Replace everything in `/etc/caddy/Caddyfile` with:

```text
your-domain {
	reverse_proxy 127.0.0.1:5050
}
```

```bash
sudo systemctl reload caddy
```

**Check:** `https://your-domain` shows the site.

**To update:**

```bash
cd /srv/site/app
sudo -u site -H git pull
sudo -u site -H npm ci
sudo -u site -H npm run build
sudo systemctl restart site
```

**To go back:** `sudo -u site -H git log --oneline` shows the versions. Run `sudo -u site -H git checkout <version>`, and then
the last three lines above. `git checkout master` brings you back to the newest.

**The system itself** needs `sudo apt update && sudo apt upgrade` now and then.

## Example: AWS

**Not tried.** This uses [Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_nodejs.html), which
has [Node.js 26](https://docs.aws.amazon.com/elasticbeanstalk/latest/platforms/platforms-supported.html). App Runner looks simpler, but is
[closed to new customers](https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html).

Beanstalk installs only what the site needs to run, so build it on your own computer first.

1. **Make the package.** `git archive` takes only what is in Git, so your `.env` can't end up in it:

   ```bash
   npm ci
   npm run build
   git archive --format=zip -o site.zip HEAD
   zip -r site.zip client/dist
   ```

2. **Request a certificate** for `your-domain` in AWS Certificate Manager, in the region where the site will run.
3. **Create the application** in the Elastic Beanstalk console: a web server environment, the platform **Node.js 26**, and
   `site.zip` as the code. Choose a **load balanced** environment, because
   [a single instance has no HTTPS](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/configuring-https.html) without extra work. One
   instance behind the load balancer is enough.
4. **Enter the settings** as environment properties. Add `PORT` with `8080`, so that Beanstalk and the site use the same one.
5. **Set the health check path** of the load balancer to `/robots.txt`.
6. **Add HTTPS:** Configuration, Load balancer, Add listener, with port 443, protocol HTTPS and your certificate.
7. **Send http to https:** in the EC2 console, change the listener on port 80 of this load balancer to redirect to HTTPS.
8. **Connect the domain** with a CNAME record to the environment's address, or an alias record in Route 53.

**Check:** `https://your-domain` shows the site. The address that Beanstalk gives you has no HTTPS, so you can read there but not
sign in.

**To update,** make a new `site.zip` and choose **Upload and deploy**. **To go back,** open the application versions, and deploy the one before.

**Addresses for Atlas:** instances get new addresses when they are replaced. Allow `0.0.0.0/0`, or give them a fixed one with a NAT
gateway, which costs extra.

## Example: Azure

**Not tried.** This uses [App Service](https://learn.microsoft.com/azure/app-service/quickstart-nodejs) on Linux, with the
[Azure command line](https://learn.microsoft.com/cli/azure/install-azure-cli). `<app>` becomes part of the address, so nobody else may
have it. Choose at least the Basic plan (`B1`): your own domain [isn't possible](https://learn.microsoft.com/azure/app-service/app-service-web-tutorial-custom-domain)
on the free one.

1. **Create it:**

   ```bash
   az login
   az webapp list-runtimes --os linux | grep NODE    # NODE:26 must be there
   az group create --name site --location southeastasia
   az appservice plan create --name site-plan --resource-group site --sku B1 --is-linux
   az webapp create --name <app> --resource-group site --plan site-plan --runtime "NODE:26"
   az webapp config set --name <app> --resource-group site --startup-file "npm start"
   ```

2. **Enter the settings** in the portal, under Settings, Environment variables. Next to
   [the usual ones](#collect-the-settings), add `SCM_DO_BUILD_DURING_DEPLOYMENT` with `true` and `NPM_CONFIG_INCLUDE` with `dev`. Azure then
   installs and builds the site. It sets `PORT` itself.

3. **Send the code:**

   ```bash
   git archive --format=zip -o site.zip HEAD
   az webapp deploy --name <app> --resource-group site --src-path site.zip --type zip
   ```

4. **Turn on the health check** under Monitoring, Health check, with the path `/robots.txt`.
5. **Connect the domain** under Settings, Custom domains, and choose an App Service managed certificate.

**Check:** `https://your-domain` shows the site. If not, `az webapp log tail --name <app> --resource-group site` shows what it says.

**To update,** repeat step 3. **To go back,** run `git archive` with the version before in place of `HEAD`, and send that. From the Standard
plan on, [deployment slots](https://learn.microsoft.com/azure/app-service/deploy-staging-slots) can swap back at once.

**Addresses for Atlas:**

```bash
az webapp show --name <app> --resource-group site --query possibleOutboundIpAddresses --output tsv
```

## Example: Vercel

**Not tried, and it needs changes to the code first.** Vercel doesn't keep a program running. It starts one for a request and stops
it again. It [can run Express](https://vercel.com/docs/frameworks/backend/express) and has Node.js 26, but this site differs in four ways:

| What | Why it matters | What to change |
| --- | --- | --- |
| The start | Vercel looks for a file such as `server.js` at the top that imports Express | Add `server.js` with `import 'express';` and `import './server/src/index.js';` |
| The front end | Vercel ignores `express.static` and sends files from `public/` itself | After the build, copy `client/dist` to `public/`, **without** `index.html`. Otherwise Home skips the server, and search engines get no description |
| The page template | The server reads `client/dist/index.html`, which Vercel may leave out | List it under `includeFiles` in `vercel.json` |
| Large requests | Vercel [refuses more than 4.5 MB](https://vercel.com/docs/functions/limitations). The site allows 5 MB, for old posts with pictures inside the text | New posts are fine. Lower the limit in `app.js`, so that both say the same |

A starting point for `vercel.json`:

```json
{
  "buildCommand": "npm run build && cp -R client/dist public && rm public/index.html",
  "functions": { "server.js": { "includeFiles": "client/dist/index.html" } }
}
```

Try it in a preview deployment with a practice database. Then check above all: Home, signing in, uploading a picture, and the title of a
post in "View source". Enter the settings under Environment Variables, and deploy again after every change to them.

**To go back,** open the project and choose [Instant Rollback](https://vercel.com/docs/instant-rollback). **Addresses for Atlas** aren't fixed, so allow
`0.0.0.0/0`. A slow first visit after a quiet time is normal there.

If you only want something easy, choose a host that keeps the program running. Then nothing has to change.

# Part 5. Right after the first start

Go through this list once, on the real address:

| Do | You should see |
| --- | --- |
| Open `https://your-domain` | Home, with a lock in the address bar and "No posts yet" |
| Open `http://your-domain`, without the s | It leads to `https://` |
| Open `/sitemap.xml` | Addresses that start with your domain. If not, `SITE_URL` is wrong |
| Sign in with Google | **My account**, with your name |
| Reload the page | You are still signed in |
| Open `/auth/dev` | "Page not found". The sample sign-in must not exist online |
| Write a post with a picture, and save it as a draft | It says that only you can see it |
| Open its address in a private window | "Page not found" |
| Publish it, and open it there again | The post and its picture |
| Open a post, and choose "View source" | The title of the post near the top |

### Choose the first organizer

This runs on **your computer**, connected to the **online** database. Your computer's address must be
[allowed there](#get-a-database-online).

```bash
read -rs MONGO_URI && export MONGO_URI
```

Paste the online address and press Enter. Nothing shows while you paste, and it isn't kept in the history of the terminal. Then:

```bash
npm run organizer            # check that you see the online accounts
npm run organizer -- <id>
```

**Close this terminal window afterwards.** Until you do, every command in it uses the online database, and `npm run seed` would add
the sample people to it.

**Check:** reload the site. The menu has **Organizer**.

### Tell search engines

Add the site to [Google Search Console](https://search.google.com/search-console), and hand in `https://your-domain/sitemap.xml`.

### Get told when it is down

The site can't tell you itself. Let any uptime service open `https://your-domain/api/posts` every few minutes. That address also needs the
database, so it notices when either of them fails.

# Part 6. Looking after it

| How often | What |
| --- | --- |
| Every day or two | Look at the [Organizer page](organizer-guide.md) |
| Every week | [Back up](#back-up). Look at Dependabot's pull requests on GitHub |
| Every month | Check how full the database is. The pictures are in it |
| Every few months | [Restore a backup](#restore-a-backup) for practice. A backup that was never tried is only a hope |

### Update the site

1. Make sure that the checks on GitHub are green for the version you want.
2. [Back up](#back-up).
3. Install, build and start again, as [your host](#part-4-examples) does it.
4. Open Home and one post, and sign in.

Restarting signs nobody out, because the sessions are in the database.

### Go back to the version before

Do this first when an update breaks something, and look for the cause after. Deploy the previous version as described for
[your host](#part-4-examples). The database stays as it is.

One thing to know: a version from before drafts existed doesn't know about them, and **would show drafts to everyone**. If you
have to go back that far, take the site offline or restore a database from then.

### Back up

You need MongoDB's command line tools, which came with MongoDB in Part 1. For the online database, first set `MONGO_URI`
[as above](#choose-the-first-organizer). For the one on your computer, use `mongodb://127.0.0.1:27017/personal-website`.

```bash
mkdir -p backup
mongodump --uri "$MONGO_URI" --gzip --archive="backup/site-$(date +%F).gz"
```

**Check:** it ends with "done dumping", and the file isn't empty. It contains everything, including drafts and who is signed in, so keep it
somewhere safe and never in Git. The folder `backup/` is already left out of Git.

### Restore a backup

**Practice first**, into a separate database on your own computer:

```bash
mongorestore --uri "mongodb://127.0.0.1:27017" --gzip --archive="backup/site-2027-01-31.gz" \
  --nsFrom "personal-website.*" --nsTo "restore-practice.*"
```

**Check:** it ends with "0 document(s) failed to restore". To look at the result, start the site with
`MONGO_URI=mongodb://127.0.0.1:27017/restore-practice npm start`.

**For real**, only when the data is lost or damaged. This **replaces** everything in the backup's collections, so whatever people wrote since
the backup is gone:

1. Stop the site, so that nobody writes in the meantime.
2. Back up what is there now, even if it is damaged.
3. Set `MONGO_URI`, read it once more, and run:

   ```bash
   mongorestore --uri "$MONGO_URI" --gzip --archive="backup/site-2027-01-31.gz" --drop
   ```

4. Start the site, and go through a few pages.

### Change a secret

Do it at once when one was shown to somebody or ended up in Git. Removing it from the code is not enough, because Git remembers.

| Secret | How | What people notice |
| --- | --- | --- |
| `SESSION_SECRET` | Make a new one, set it at the host, restart | Everyone has to sign in again |
| `GOOGLE_CLIENT_SECRET` | In the Google Auth Platform, add a new secret to the client. Set it, restart, then remove the old one | Nothing |
| The database password | In Atlas, change it for the user. Change `MONGO_URI`, restart | The site is down until it restarts |

# When something goes wrong

Look at the program's messages first. Every setting that is missing is named there.

| What you see | Why, and what to do |
| --- | --- |
| `vite: not found` while building | The build tools were left out. Use `npm ci --include=dev` or set `NPM_CONFIG_INCLUDE=dev` |
| `SESSION_SECRET is required in production` | That setting is missing at the host. The same for `MONGO_URI` and `SITE_URL` |
| "The front end is not built yet" | `npm run build` didn't run, or its result `client/dist` wasn't sent along |
| It starts, then stops after 30 seconds with a server selection error | It can't reach the database. Allow the host's address in Atlas, and check the password in `MONGO_URI` |
| Special characters in the database password don't work | Write them [percent-encoded](https://www.mongodb.com/docs/manual/reference/connection-string/), such as `%40` for `@`, or use only letters and numbers |
| `Temporal is not defined`, or odd syntax errors | An old Node.js. It must be 26 |
| 502 or 503 from the host | The program isn't running, or listens on another port than the host expects. Compare `PORT` |
| Google says `redirect_uri_mismatch` | The redirect address at Google must be `SITE_URL` with `/auth/google/callback`, letter for letter |
| Google says that only test users have access | Choose **Publish app** under Audience |
| Signing in returns to the site, but you aren't signed in | No HTTPS, or the front door doesn't send `X-Forwarded-Proto: https` |
| The site is empty after an update | It uses another database. Look at the name in `MONGO_URI`, before the `?` |
| No **Organizer** in the menu | The command ran on another database, or on an account you made with another way of signing in |

For problems on your own computer, see the [developer guide](developer-guide.md#when-something-goes-wrong).

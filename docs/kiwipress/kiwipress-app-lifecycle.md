# KiwiPress User Manual

## About KiwiPress

KiwiPress is a content management system (CMS) and a toolkit for working with WordPress. You can start a new content store in KiwiPress, edit posts and pages that live in WordPress, or bring existing WordPress content into KiwiPress when you're ready to move.

The **dashboard** is the browser app you use to manage content. The **server** handles requests from the dashboard and reads or saves your content. The **Node package**, `@citrusworx/kiwipress`, gives developers the same WordPress and content storage tools to use in their own apps. This manual follows the dashboard. [Install the Node package](./kiwipress-getting-started.md) · [Build with the package](./kiwipress-tutorial.md)

### Who it is for

| If you are | Start here |
| --- | --- |
| An editor with a dashboard address | [Using the dashboard](#using-the-dashboard) |
| Setting up a new app or trying KiwiPress on your computer | [Installing KiwiPress](#installing-kiwipress) |
| Managing an existing WordPress site | [Connecting to WordPress](#connecting-to-wordpress) |
| Responsible for a shared installation | [Deploying KiwiPress](#deploying-kiwipress) and [Backing up and restoring content](#backing-up-and-restoring-content) |

### Where your content lives

In **WordPress** mode, the dashboard reads and saves posts and pages on the connected WordPress site. In **Nectarine** mode, posts and pages live in KiwiPress's own store. A fresh local dashboard uses Nectarine and saves to a JSON file. The **Mode** field on the dashboard's **Content** screen tells you which store you're using for posts and pages. Custom types you create in **Types** always live in KiwiPress.

### Contents

- [Installing KiwiPress](#installing-kiwipress)
- [Using the dashboard](#using-the-dashboard)
- [Connecting to WordPress](#connecting-to-wordpress)
- [Importing from WordPress](#importing-from-wordpress)
- [Deploying KiwiPress](#deploying-kiwipress)
- [Backing up and restoring content](#backing-up-and-restoring-content)
- [Updating and rolling back](#updating-and-rolling-back)
- [Taking KiwiPress offline](#taking-kiwipress-offline)
- [Troubleshooting](#troubleshooting)

## Installing KiwiPress

Use Docker Compose to run the dashboard, WordPress, and MinIO together. To work on the dashboard with automatic reloads as you edit code, use the [terminal setup](#what-you-need).

### Run the local Docker stack

1. Start Docker Desktop in Linux container mode, or start Docker Engine with the Compose plugin. The stack uses Compose 2.24.4 or later.
2. If you want to open WordPress or MinIO, use Bridge preview, or use the named dashboard address, add this line to your computer's hosts file. On Windows, open `C:\Windows\System32\drivers\etc\hosts` as an administrator. On macOS or Linux, edit `/etc/hosts`. For the dashboard alone, you can skip this step and use `localhost`.

   ```text
   127.0.0.1 kiwipress.test wp.kiwipress.test minio.kiwipress.test minio-console.kiwipress.test
   ```

3. From the repository root, open the stack folder.

   ```sh
   cd libraries/grapevine/examples/blueprints/kiwipress-compose/stack
   ```

4. Copy `.env.local.example` to `.env.local` if you haven't already. Replace the four credential placeholders with separate values. Use a random 64-character hexadecimal value for `KIWIPRESS_GATEWAY_TOKEN`. You can generate one with `openssl rand -hex 32` if OpenSSL is installed. Keep `KIWIPRESS_WP_URL` empty to start in Nectarine mode. Compose reads the blueprint defaults from `.env.example` first, then your settings from `.env.local`.
5. Start the stack. The first run downloads images, builds the app, sets up WordPress, and creates the private MinIO bucket.

   ```sh
   docker compose --env-file .env.example --env-file .env.local -f compose.local.yml up --build -d --wait --wait-timeout 120
   ```

| Open | Address |
| --- | --- |
| KiwiPress dashboard | [localhost:8080/app/posts](http://localhost:8080/app/posts) or [kiwipress.test:8080/app/posts](http://kiwipress.test:8080/app/posts) |
| KiwiPress API health | [Check local API health](http://localhost:8080/__kiwipress/health) |
| WordPress admin | [wp.kiwipress.test:8080/wp-admin](http://wp.kiwipress.test:8080/wp-admin/) |
| MinIO console | [minio-console.kiwipress.test:8080](http://minio-console.kiwipress.test:8080/) |
| MinIO endpoint for S3 clients | `http://minio.kiwipress.test:8080` |

Use the `WP_ADMIN_*` credentials for WordPress and the `MINIO_ROOT_*` credentials for MinIO. WordPress stores its uploads in the WordPress volume. MinIO is available for apps that send objects to it separately.

For WordPress Bridge preview, open the dashboard at `http://kiwipress.test:8080` before pairing and use that address as the frontend URL. The backend can reach that hostname from inside Docker.

To **connect the dashboard to WordPress**, sign in to WordPress and save **Settings → Permalinks → Post name** so the REST API works at `/wp-json/`. Create an application password in your WordPress profile. In `.env.local`, set `KIWIPRESS_WP_URL=http://wp.kiwipress.test:8080`, `WP_USER` to your WordPress username, and `WP_APP_PASSWORD` to the new application password. Quote the password in the env file if it contains spaces. Apply the change with the command below, then reload **Posts**. To return to the KiwiPress store, clear the three settings and run the command again.

```sh
docker compose --env-file .env.example --env-file .env.local -f compose.local.yml up -d --wait backend
```

To **stop the stack and keep your data**, run `down` without `-v`. The named volumes hold KiwiPress content and Bridge pairings, WordPress files and database records, and MinIO objects. Start the same Compose project again to reuse them.

```sh
docker compose --env-file .env.example --env-file .env.local -f compose.local.yml down
```

If startup fails, run the same Compose command with `ps -a` or `logs` in place of `down`. Check `wp-bootstrap` and `minio-init` for setup failures. Both should exit successfully after startup.

### What you need

- Access to a local copy of the CitrusWorx repository.
- Node.js 24 and the Yarn version listed in the repository's `package.json`.
- Two terminal windows and a browser. The default local ports are `5173` for the dashboard and `8787` for the server.

### Install and build

Run these commands from the top-level `CitrusWorx` folder. The first installs the repository's dependencies. The rest build the libraries that the dashboard and server load when they start.

```sh
yarn install
yarn workspace @citrusworx/dns build
yarn exec tsc -b libraries/types
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/seltzer build
yarn workspace @citrusworx/kiwipress build
yarn workspace @citrusworx/grapevine build
yarn workspace @citrusworx/sigjs build
yarn workspace @citrusworx/juiceui build
```

### Start the dashboard and server

For a first local run, use the defaults. On an existing checkout, check the settings first so the draft exercise uses a local store instead of a connected site. Keep the development ports private to your computer. [App settings](../../apps/kiwipress/README.md#env)

From the top-level folder, run one command in each terminal. Leave both running while you work.

```sh
# Terminal 1
yarn workspace @citrusworx/kiwipressapp-back dev

# Terminal 2
yarn workspace @citrusworx/kiwipressapp-front dev
```

Open [Posts](http://localhost:5173/app/posts) in your browser. Open **Content** and check for **Mode** `nectarine` and **Persistence** `file`. To stop the local app, press **Ctrl+C** in both terminals. Saved content stays in the store.

## Using the dashboard

Open the dashboard address you were given. If you're running it yourself, use [http://localhost:5173](http://localhost:5173/app/posts). Use the sidebar to move between these screens.

| Screen | What you can do there |
| --- | --- |
| **Posts** | Create, find, edit, and delete posts. |
| **Pages** | Manage pages such as About and Contact. |
| **Content** | See where posts and pages are stored and start a WordPress transfer. |
| **Types** | Create a collection for a kind of content such as recipes or events. |
| **Projects** | Connect a WordPress site for draft preview through KiwiPress Bridge. |

### Create and edit a post

1. In **Posts**, choose **New Post**, enter **First field note**, and write a sentence. If you see a **Slug** field, use `first-field-note`. A slug is the short name used in links.
2. Choose **Draft**, then **Create Post**. Find the draft in **Posts**, open it, edit the sentence, and choose **Save changes**.
3. If you started the app yourself, stop and restart the server in the first terminal. Reload **Posts** and check that **First field note** still has your edited sentence.

### Manage pages, publishing, and deletion

Use **Pages** for the same create and edit workflow on pages. When an item is ready, choose the publish status in its editor and save. This updates the item's status in the selected store. If the app has a separate public site, open the public URL to see how that site displays the item. To remove an item, find it in its list, choose **Delete**, and confirm the item name.

### Create a custom content type

Open **Types** to set up a collection for content that has its own name, such as **Recipes**. Enter a label and a slug, such as `recipes`, and choose **Create type**. Open the new collection from the sidebar to add an item. Deleting a type also deletes its items. [Custom content types](./kiwipress-native-cms.md#native-custom-content-types)

## Connecting to WordPress

Choose this path when you want posts and pages to stay in WordPress. Start with a test copy of your site so you can try editing freely.

1. Give the KiwiPress server your site's address in `WP_URL` and its WordPress login details in `WP_USER` and `WP_APP_PASSWORD`. An application password is a separate password you create for KiwiPress in your WordPress profile. Restart the server and open **Posts**. If you see your site's posts, KiwiPress is reading from WordPress. Saving edits to those posts writes to WordPress. [WordPress sign-in setup](./kiwipress-auth.md)
2. To preview a draft, install the KiwiPress Bridge plugin on WordPress. Set up `KIWIPRESS_SECRET_KEY` on the server so it can protect the password, then connect the site from **Projects**. Your `WP_URL` and WordPress login settings still control where the editor reads and saves posts. [Bridge setup](../../apps/kiwipress/README.md#connect-wordpress) · [Bridge plugin](../../plugins/kiwipress-bridge/README.md)
3. Open an existing test post, make an edit, and choose **Preview**. You should see the draft in the preview tab. Check the published page separately to confirm it still shows the published version. If **Preview** is disabled, the editor shows what to check.

## Importing from WordPress

Choose this path when you want to edit your content in KiwiPress's own store. The dashboard calls this store **Nectarine**.

1. Connect the test WordPress site as described above. Back up WordPress and use a separate KiwiPress store for the trial. If you want counts before importing, the package's migration preview can read and count the records ahead of time. [Preview a migration](./kiwipress-transfer.md#preview-a-migration)
2. In **Content**, choose **Transfer from WordPress**. KiwiPress copies the standard collections from WordPress and switches the running dashboard to **Nectarine**. Open **Posts** and **Pages** and compare a few titles, drafts, and links with the originals. Open pages with images and check where those images are hosted. [Transfer options for media and custom content](./kiwipress-transfer.md)
3. Before the real move, ask editors to pause their WordPress changes. Copy and verify the content one last time. A repeat transfer can overwrite KiwiPress edits to items that came from WordPress. If the transfer fails, check **Content** and the imported items before trying again. Some items may already have arrived. [What happens when a transfer fails](./kiwipress-transfer.md#when-a-transfer-fails)
4. To keep editing in KiwiPress after a restart, keep the same storage settings and remove `WP_URL` from the server settings. Restart and check that **Content** shows **nectarine** as the mode and that you can still open a copied post. With `WP_URL` configured, a restart opens WordPress mode again. If you go back to WordPress later, carry over any KiwiPress edits you need to keep.

## Deploying KiwiPress

This section is for whoever runs the server. Try it first on a private test deployment. The browser needs the built dashboard files, a running KiwiPress server, and a way to reach both through the dashboard's HTTPS address.

After [installing the workspace dependencies](../../apps/kiwipress/README.md#install), run these commands from the repository root.

```sh
yarn workspace @citrusworx/kiwipressapp-back test
yarn workspace @citrusworx/kiwipressapp-front test
yarn workspace @citrusworx/kiwipressapp-back build
yarn workspace @citrusworx/kiwipressapp-front build
```

1. **Serve the dashboard.** Publish the files in `apps/kiwipress/front/dist`. Configure the host to serve `index.html` for dashboard pages like `/app/posts` and `/preview` so that opening or reloading a link works.
2. **Start and route to the server.** Run `yarn workspace @citrusworx/kiwipressapp-back start` with a service manager that restarts it and saves its logs. Keep the server port private. Before the dashboard page fallback, forward `/__kiwipress/*`, `/projects/*`, and `/provision/*` if you use the provisioning wizard. The development server handles this forwarding locally. Your deployed host needs its own routing.
3. **Control who can edit.** Require sign-in and check permissions at your app or proxy. Have that server attach `KIWIPRESS_GATEWAY_TOKEN` only for authorized requests. Keep that token, WordPress passwords, the Bridge key, and any cloud credentials on the server. Leave `VITE_KIWIPRESS_GATEWAY_TOKEN` unset when building for deployment because it becomes part of the files sent to browsers. If you're building a separate public site, filter out drafts and private content. [Gateway authentication](./kiwipress-gateway.md#gateway-auth)
4. **Give the server somewhere permanent to save.** For file storage, set `KIWIPRESS_CMS_FILE` to the full path on a disk that stays attached through upgrades. Give one KiwiPress server process write access to that file. For Postgres, follow the driver and connection setup. If you use Bridge, also keep `data/kiwipress-bridges.json` under the server's working folder. [File and Postgres settings](./kiwipress-native-cms.md#env-helper)
5. **Try what your editors will do.** Open `/app/posts` directly and reload it. Sign in, check the expected mode in **Content**, and open a known post. Confirm a signed-out request can't read or change content. On the test deployment, save a draft, restart the server, and check that the draft is still there. If you use WordPress and Bridge, try editing and previewing a test draft.

If you use the provisioning wizard, try the plan first with `DO_TOKEN` unset. With a token, **Apply** can create billable resources and **Destroy** can remove them. [Hosting wizard walkthrough](../../apps/kiwipress/README.md#test-paths) · [Current app features](./kiwipress-status.md)

## Backing up and restoring content

Use **First field note** to practice before you need a real restore.

1. Stop the local server. From the top-level repository folder, find `apps/kiwipress/back/data/kiwipress-cms.json`. If you set a custom file path, use that file.
2. Copy the file somewhere else. In the server's settings, set `KIWIPRESS_CMS_FILE` to the full path of the **copy**. Start the server, open **Posts**, and check that **First field note** includes your last edit.
3. Stop the server, return `KIWIPRESS_CMS_FILE` to its previous setting, and restart to get back to your original data.

For a deployed app, back up the pieces you use and restore to a separate test copy before pointing users at it.

| If you use | Save a copy of | Check after restoring |
| --- | --- | --- |
| KiwiPress file storage | The whole content file, including custom types | A known post, item counts, and custom types |
| KiwiPress with Postgres | The database tables that hold KiwiPress items and types | Your posts and types in a separate test database |
| WordPress | The database, uploads, plugins, themes, and settings needed to bring the site back | A post with an image and access from KiwiPress |
| KiwiPress Bridge | `data/kiwipress-bridges.json` and its matching `KIWIPRESS_SECRET_KEY` in protected storage | **Check again** in **Projects** and a working preview |

Write down which app version and storage location go with each backup. If a save fails, check whether the item already changed before saving again. KiwiPress can have the edit in memory even when the disk or database save failed. [Recover after a save failure](./kiwipress-patterns.md#retry-a-failed-save-after-a-native-write) · [Postgres recovery](./kiwipress-native-cms.md#recover-after-a-postgresql-failure)

## Updating and rolling back

1. Read the release notes for what you're updating. For the dashboard, build the browser app and server from the same repository revision. If you maintain your own Node app, keep its package version recorded in the lockfile. [Dashboard release notes](../../apps/kiwipress/front/CHANGELOG.md) · [Server release notes](../../apps/kiwipress/back/CHANGELOG.md) · [Package release notes](../../packages/kiwipress/CHANGELOG.md)
2. Try the update on a test copy of your data. Open a saved post, create a draft, and check the WordPress or Bridge features you rely on. Before updating the live app, take a fresh backup and keep the previous build and settings.
3. After the update, open **Posts** and check that you can see and save the expected content.
4. If you need to go back, pause editing and save a copy of the current data. Restart with the previous build and settings. If that version can't open the current data, restore the earlier backup to a separate location. Work out how to keep any edits made since the backup before reopening the dashboard.

## Taking KiwiPress offline

1. Ask editors to stop making changes. Take a final backup, open it on a test copy, and make sure any public site can still reach the content and images it needs.
2. If you connected Bridge, choose **Disconnect** in **Projects** while WordPress is still reachable. Check what a logged-out visitor sees at the old WordPress address. Then revoke the application password you created for the pairing.
3. Take down the dashboard address and stop the server. Remove credentials when their last consumer has stopped. If you used the wizard to create cloud resources, use **Destroy** with the original settings and check your cloud account for any resources left behind. Keep the backups and the keys they need for as long as you need access to them. [Hosting teardown](../../apps/kiwipress/README.md#real-apply-optional-costs-money)

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The local dashboard opens but **Posts** shows an error | Open the [local health check](http://localhost:5173/__kiwipress/health). If it fails, check the server terminal and the dashboard's server URL. If it returns `{"ok":true}`, check the token settings and the selected content store. |
| The dashboard shows a different set of posts after restarting | Check **Mode** in **Content**. The server starts in WordPress mode when `WP_URL` is set. For local content, also check that the server is pointing at the same storage file or database as before. |
| **Preview** is disabled | Read the message in the editor, then open **Projects** and choose **Check again**. Preview requires a compatible Bridge plugin and a dashboard connected to the same WordPress site. |
| A draft won't save | Read the editor's error and check the server logs before retrying. In WordPress mode, check the account's write permissions. In Nectarine mode, check whether the store is writable and whether the item already changed in memory. |

[Troubleshooting reference](./kiwipress-troubleshooting.md) · [Server and dashboard settings](../../apps/kiwipress/README.md#env)

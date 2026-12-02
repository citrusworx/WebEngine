# Lessons 11–13 · Operate, deploy, and recover

## 11 · Choose storage and restore it

| Storage | Use it for | Evidence to collect |
| --- | --- | --- |
| Memory | Short experiments and automated exercises | A fresh instance starts clean |
| JSON file | A local or single-writer host | Restart preserves items and custom types. A backup copy opens independently |
| Postgres | A host that already operates Postgres | A second process can reload the stored snapshot. Record the behavior your installed adapter provides on save failure |
| Custom adapter | A host with another storage requirement | Verify your adapter’s `load` and `save` contract, failure behavior, and restore procedure |

Re-run [native.mjs](labs/native.mjs) to see a restore of the JSON file and a simulated adapter failure. For the dashboard, stop the writer, copy its content file, point a practice backend at the copy, and reopen About and Trails. Give the copy its own file path before you start editing. Record the application and package versions with the backup.

**Postgres exercise.** In a throwaway Node project, add `pg@8` and create a disposable database. Configure the host, user, password, and database as described in the [Postgres adapter guide](../kiwipress-native-cms.md#postgres). Use a dedicated table name and one writer. Replace your file adapter with:

```js
import { KiwiPress, createPostgresPersistence } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({
    mode: "nectarine",
    persistence: createPostgresPersistence({
        database: "kiwipress_course",
        table: "field_notes_snapshot"
    })
});
await kiwi.ready();
```

Create a trail, stop the writer, and read it in a separate process. Back up and restore to a separate database, then rerun the read there. Postgres stores a snapshot, including type definitions. Check the installed adapter and changelog for transaction support, especially with a custom executor. The host should coordinate writers. For environment setup, `persistenceFromEnv()` checks file configuration before Postgres. [Persistence source](../../../packages/kiwipress/src/cms/postgres-persistence.ts) · [Persistence guide](../kiwipress-native-cms.md)

## 12 · Deploy to staging and rehearse recovery

Build the dashboard front and server from the checkout using the workspace scripts in the [deployment manual](../kiwipress-app-lifecycle.md#deploying-kiwipress). Serve the built frontend through an HTTPS host, run the backend with a process manager, and route gateway and pairing requests before the SPA fallback. If you use provisioning, route its backend paths as well.

Complete this acceptance exercise on private staging:

1. Open a dashboard deep link and refresh it. Confirm the API reports the expected mode and storage.
2. Verify that a signed-out editor cannot read or change protected content. Verify that an authorized editor can save a test draft and find it after restart.
3. Open the public frontend and confirm it shows published content only. If you use Bridge, preview a WordPress change and check the published page separately.
4. Record where the state lives. For native storage, preserve the snapshot or database. For WordPress, preserve the database and uploaded media. Preserve the Bridge pairing data and the key needed to read it where applicable.
5. Back up state, record deployed build versions, and practice restoring the previous build against a separate restored copy. Verify a known draft, its publication status, and any required image URLs before accepting the rollback.

When retiring an installation, pause editing, verify the final backup and replacement frontend, and retire endpoints and credentials after their last consumer. [Backups, upgrades, rollback, teardown, and troubleshooting](../kiwipress-app-lifecycle.md)

## 13 · Read a KiwiPress Cloud provisioning plan

The wizard maps a project snapshot into a GrapeVine blueprint. The backend plans infrastructure and can also run apply and destroy when configured for them. For this lab use the documented **plan-only** path with no DigitalOcean token.

1. Start the app backend with `DO_TOKEN` unset. Follow the [no-spend test path](../../../apps/kiwipress/README.md#safe--no-digitalocean-spend).
2. Open the wizard and inspect its plan. In browser network tools, find `POST /provision/plan` and compare the response with the timeline on screen.
3. Write down which host will serve the frontend and which service carries the content state. Use the plan and blueprint to support your answer.
4. Trace `plan`, `apply`, job polling, and `destroy` through [the backend routes](../../../apps/kiwipress/back/src/provision/register.ts). Explain which operations change cloud resources and which credentials would be needed for a supervised deployment.

A plan is the output of this lesson. Commercial hosting and per-site deployment have their own maturity and verification requirements. Use the [status matrix](../kiwipress-status.md) and [deployment source](../../../apps/kiwipress/README.md) when deciding what to demonstrate.

[Continue to the capstone](05-capstone.md)

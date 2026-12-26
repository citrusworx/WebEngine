# Examples

Standalone apps that depend only on `@citrusworx/sigjs`. The [counter](./counter) example pins `@citrusworx/sigjs@^2.0.0` from npm so a fresh consumer does not need this monorepo. The lock records **2.0.0** (published 2026-12-12). The workspace `package.json` is **2.0.0**, matching npm `latest`. 2.0.0 tracks Juice 2.0, keeps the 32-name adapter from **1.1.2**, and widens the optional Juice peer to `>=0.9.1 <3`. **1.1.0** was never published.

| Example | What it shows |
|---------|----------------|
| [counter](./counter) | Vite + JSX, `Signal`, reactive props/children, `SigRouter` (`/`, `/about`, `/user/:id`, `*`) |

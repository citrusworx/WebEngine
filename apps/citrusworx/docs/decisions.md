# Decisions

The Phase 0–6.1 decision register (D1–D10, publication classification) is in git
history at `a52a3621`, deleted in the Seltzer-first rebuild. This file carries the
decisions that still bind the application.

| ID | Decision | Disposition | Record |
| --- | --- | --- | --- |
| D1 | Static multi-page HTML, Juice, two Sig islands | **Approved; still true.** The site remains build-time HTML and renders without JavaScript. A server was added beside it, not underneath it | `seltzer-first.md` |
| D10 | Read-only content API: `/api/health`, `/api/products`, `/api/journal`, projecting the canonical register; no persistence, no writes, no personal data | **Approved by the owner 2026-12-16** | `seltzer-first.md` §2 |
| D11 | The application is served by Seltzer, not nginx: static files, headers and API in one process, one container | **Approved by the owner 2026-12-16** ("the flagship should be served by WebEngine"). Supersedes the nginx runtime of the first Docker attempt | `seltzer-first.md` |
| D8 | Hosting | **Deferred.** No provider, DNS, TLS, rollback or runbook | `seltzer-first.md` §5 |
| D4 | Contact channel | **Deferred.** No form, no address; `/contact/` points at GitHub | site copy |
| D7 | Korolev entitlement | **Deferred.** Kit loaded at runtime; no font files redistributed | CSP `style-src` |
| — | Brand mark | **Deferred.** Proposal A is not an approved official mark | git history |
| — | Visual approval of the current pages | **Outstanding** | — |

## Standing constraints

- No deployment, DNS change, provisioning or cost without explicit approval.
- No modification of shared libraries, Juice generators or global configuration.
- No commits or pushes without explicit approval.
- No fabricated capabilities, versions, contact details or publications.
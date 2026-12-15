# Human decisions

Decisions taken by the human operator, with their current disposition. Deferred items are tracked
release conditions, not authorisation to invent alternatives.

Last updated: 2026-12-15 (Phase 6.1).

| ID | Decision | Disposition | Record |
| --- | --- | --- | --- |
| D1 | Rendering architecture: static multi-page HTML + Juice, Sig islands only | **Approved** | `phase-1-architecture-proposal.md` §4 |
| D2 | Greenfield site; nothing previously served at citrusworx.com | **Approved** | Phase 0 §1 |
| D3 | Unverified technology names: research/planned regions only | **Approved** | `phase-1-architecture-proposal.md` §9; enforced by `check-content.mjs` |
| D4 | Contact mechanism | **Deferred** — no email, phone, address or form; `/contact/` presents GitHub as the working channel and publishes no placeholder | `phase-5-supporting-pages.md` §6; `contact/index.html` |
| D5 | Theme packaging: app-owned generated theme | **Approved** | `design/README.md` |
| D6 | `/design/` publication | **Approved: public** — included in the route inventory and sitemap; contains no internal records, paths or unpublished research | `site.config.mjs`; `phase-6-visual-responsive.md` |
| D7 | Korolev entitlement | **Deferred** — the Adobe kit is used at runtime; no font files are self-hosted or redistributed; entitlement evidence not recorded | `design/README.md`; `phase-6-performance.md` |
| D8 | Hosting | **Deferred** — no provider, no infrastructure, no DNS change, no deployment | `phase-6-closure.md` |
| D9 | Repository tracking of `apps/citrusworx` | **Approved** — `.gitignore` exception, review images excluded | `.gitignore` |
| — | Brand mark | **Deferred** — Proposal A may remain in the development application; it is not an approved official mark; proposals A, B and C are preserved | `design/brand/proposals/README.md` |
| — | Journal empty state | **Pending, separate decision** — an empty journal is not automatically a publication blocker if the owner accepts an honest empty state. Content is an optional improvement, not a mandatory release gate | `phase-6.1-closure.md` §5 |
| — | Visual approval of Phases 5–6.1 | **Outstanding** — only Phase 4 has recorded visual acceptance | `phase-6.1-visual-review-package.md` |

## Standing constraints

- No deployment, DNS change, infrastructure provisioning or cost without explicit approval.
- No modification of shared WebEngine libraries, Juice generators, installed skills or global
  configuration.
- No commits, pushes or history changes without explicit approval.
- No fabricated product capabilities, release information, contact details or publications.

## Publication classification

| Item | Class | Consequence |
| --- | --- | --- |
| Brand mark approval | **Mandatory blocker** | The public site would ship a provisional identity |
| D4 contact channel | **Mandatory blocker** | No verified way to contact the company |
| D7 Korolev entitlement | **Mandatory blocker** while Korolev is deployed, unless an approved alternative replaces it | A webfont is served without recorded rights |
| D8 hosting | **Mandatory for deployment**, not for engineering | Nothing can ship without a host |
| Visual approval of Phases 5–6.1 | **Mandatory blocker** | The current pages have not been accepted by a human |
| Journal content | **Optional** | An empty journal is honest and small; the owner may accept it or wait for articles |
| Structured data | **Optional** | Absent by decision until verified company details exist |
| Track C / Track D | **Not release items** | Research proposals; the site ships without them |

## Open publication decisions

| Decision | Why it blocks |
| --- | --- |
| Brand mark approval | Public identity would ship a provisional mark |
| D4 contact | The contact route cannot offer a verified channel |
| D7 Korolev | Webfont use rests on an unrecorded entitlement |
| Visual approval | No human acceptance of the current pages is recorded |

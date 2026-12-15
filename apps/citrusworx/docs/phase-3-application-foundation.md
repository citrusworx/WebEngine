# Phase 3 — Application Foundation

Status: **scaffold built and verified.** The homepage's remaining sections, the other routes and the
showcase are Phase 4/5.

---

## 1. What exists now

```text
apps/citrusworx/front/
  index.html                      / (nav, hero, principles, CTA, footer)
  partials/
    head-common.html              pre-paint mode script, meta, fonts, stylesheet link
    nav.html                      desktop links, mobile toggle, sidebar, actions
    footer.html                   four groups, verified destinations only
  src/
    main.ts                       Juice runtimes + mode island
    islands/mode.ts               theme switch with persistence and system follow
    site.config.mjs               routes, nav, footer groups, site metadata
    site.css                      Juice → light theme → dark theme → extension
    theme-ext.css                 identity layer (10 documented sections)
    generated/*                   both themes, drift-checked
  vite-plugin-citrusworx-site.mjs partial expansion, per-page SEO tags, sitemap, robots
  vite.config.ts                  MPA, port 5173, assetsInlineLimit: 0
  public/favicon.svg
```

## 2. Architecture as built

- **Static MPA.** `index.html` is the whole document. No client router, no hydration.
- **Partials at build time.** `<!-- include: nav.html -->` is expanded by the site plugin in
  `transformIndexHtml`. A missing partial fails the build rather than shipping an empty region.
  Dev and build share the same path, so a preview cannot differ from the deploy.
- **Per-page metadata.** Each page owns `<title>` and `<meta name="description">`; the plugin derives
  canonical, Open Graph, Twitter card and image URLs from `SITE_URL` (falls back to
  `https://citrusworx.com`). `robots` with `noindex` disables injection for internal pages.
- **Sitemap from the route table.** Only pages with `built: true` are listed. Phase 5 flips the flags.
- **Mode resolution.** An inline script in `head-common.html` sets `theme` on `<html>` before first
  paint (stored choice → system preference). `islands/mode.ts` reveals the toggle only after it can
  work, sets `aria-pressed`, persists the choice, and follows system changes when no choice is stored.
- **Progressive enhancement.** The toggle ships `hidden`. Without JavaScript the page still renders,
  the theme follows the system, and the footer carries every top-level route. The mobile sidebar is a
  Juice runtime feature, so on a no-JS phone the footer is the navigation path — recorded in the
  accessibility notes, not hidden.

## 3. Verified

```text
npx tsc --noEmit    → clean
npx vite build      → built in 3.1s
```

Built output:

| Asset | Raw | gzip |
| --- | --- | --- |
| CSS (Juice + both themes + extension) | 2,408.9 kB | 261.4 kB |
| JS (Juice runtimes + mode island) | 205.6 kB | 46.1 kB |
| HTML | 9.7 kB | 2.8 kB |

HTML checks on the built `dist/index.html`: one canonical, one `og:url`, partials expanded, no
`include:` markers left, hashed stylesheet linked, sitemap contains only `/`.

Screenshots: `home-{light,dark}-{390,768,1440}.png` (regenerate with
`node design/shoot-site.mjs http://127.0.0.1:4173/ home` while `vite preview` runs).

## 4. What the visual pass changed in this phase

Five defects, all fixed and re-shot:

1. Skip link visible on every page — Juice has no `[skip-link]` rule (F-16).
2. The mode toggle rendered as a citrus primary button — `btn="text"` loses the cascade (F-15).
3. The dark CTA's primary link was white on citrus — wrong token for that band.
4. The principles' label column wrapped ("01 /" over "STRUCTURE") — fixed width added.
5. The CSS bundle was 6.9 MB because Vite inlined ~2,000 icon SVGs (F-14).

## 5. Deliberate omissions

- No active state on nav links yet. A shared partial cannot know the current page; Phase 5 adds it
  through the same plugin (mark the current path's link with `aria-current="page"` and
  `nav-link="active"`).
- No OG image. `/og.png` is referenced by the SEO tags and does not exist yet; Phase 6 generates it
  from the brand composition.
- No `404.html`. Vite preview serves its own; Phase 5 adds a real page.
- The homepage has no architecture illustration, ecosystem index, WebEngine lifecycle, Juice
  demonstration, research band or journal teaser. Those are Phase 4.
- `[hero]` is still the juice centred composition. Phase 4 replaces it with the approved asymmetric
  layout and puts the illustration in the right column.

## 6. Known risks carried forward

1. 261 kB gzip of CSS and 46 kB of JS before any page-specific asset. LCP must be measured in Phase 6
   on a throttled profile; the brief's 2.5 s target is not yet demonstrated.
2. Navigation links to unbuilt routes are live in this intermediate build. Not deployable yet.
3. Fonts are external (Google + Adobe). If either is slow or blocked, Korolev falls back to Inter and
   Inter to the system stack; layout must hold. Verify in Phase 6 with fonts blocked.

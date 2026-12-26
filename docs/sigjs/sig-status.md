# Sig.js Status

Honest snapshot of `@citrusworx/sigjs` against `libraries/sig/src`. **Stable.**

Workspace `libraries/sig/package.json` is **2.0.0**. npm `latest` is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). **2.0.0** tracks Juice 2.0 and keeps the thirty-two-name adapter from **1.1.2**; the JSX property filter no longer special-cases `data-`/`aria-` prefixes. **1.1.2** (published 2026-11-03, `gitHead` `e4c4a0fc`) introduced the thirty-two names, including sheet. Sheet binds on juiceui **0.9.6** or newer and throws on **0.9.5**. `juice:change` for sheet comes from `[sheet-overlay]`. **1.1.1** (published 2026-11-03, `gitHead` `850e91bb`) names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** (published 2026-10-29, `gitHead` `4ef7b2e7`) matches the **0.7.2** surface it freezes. **1.1.0** was never published. `CHANGELOG.md` records **2.0.0**, **1.1.2**, **1.1.1**, **1.1.0**, **1.0.0**, **0.7.2**, **0.7.1**, and **0.7.0**.

The goal is the same as Juice’s maturity writing: make it easy to answer what is ready today, what is usable but still evolving, and what is still early.

**Stable.** The reactivity core, JSX factory, and client router are implemented and covered by Playwright tests. **1.0.0** freezes that API, and **2.0.0** keeps it while tracking Juice 2.0. `Signal.set` always notifies, including when the value is unchanged. SSR, a virtual DOM, `<For>`, and `<Show>` are non-goals.

Workspace index calls this **Stable**.

Related: [Roadmap](./sig-roadmap.md) for direction. [API](./sig-api.md) for the surface as it exists. [API surface](./api-surface.md) for the v1 classification (stable, experimental, internal).

## Maturity levels

### `Stable`

The feature is usable today, central to the Sig.js experience, and part of the 1.0 contract. A breaking change to it is a major release.

### `Emerging`

The feature is useful and present, but the API, conventions, or implementation details are still likely to evolve.

### `Early`

The feature exists, but it is still exploratory, incomplete, or not yet something Sig.js should strongly promise as a finished public surface.

### `Draft`

The feature is more of a direction than a hardened part of the runtime.

## Matrix

| Area | Maturity | Notes |
|---|---|---|
| `Signal(value)` factory | Stable | `get` / `set` only. No equality check, no `peek`. This is the core identity of the library. |
| `effect` + cleanup + dispose | Stable | Runs immediately, re-tracks every run, returns a disposer. Tested. |
| Cleanup scopes on function components | Stable | `captureCleanupScope` + `disposeTree`. This is how the router stops timers. |
| Function-child **text** | Stable | `String(child())` on a text node. Easy to misuse; behavior is consistent. |
| JSX → real DOM | Stable | `createElement`, `on*`, `ref`, known properties vs attributes. No VDOM. |
| Function-valued host props | Emerging | Getters via `effect` (not `ref` / `on*`). `className` / `value` / booleans / attributes. |
| `mount` / `disposeTree` | Stable | Replace a target’s children; walk cleanups. |
| `Fragment` | Stable | `DocumentFragment`. Same child model as host elements. |
| `batch` | Stable | Depth counter, `try` / `finally`. Nested calls and throws are covered by tests. |
| `memo` | Stable | Lazy `{ get }` cache. Recomputes when signal (or memo) dependencies change; notifies subscribed effects. No public `dispose`, no equality check, no `set`. |
| `SigRouter` exact + param paths | Emerging | Named routes, `:id` params, click + popstate, view dispose, `navigate` normalizes. Optional `"*"` fallback. |
| Docs and onboarding | Emerging to Stable | Tutorial, topic pages, patterns, anti-patterns now exist next to the API. |
| Juice composition | Emerging | Attributes work because `setProp` uses `setAttribute` for unknown keys (covered by `jsx.test.ts`). Not a typed Juice plugin. |
| Juice `bind` | Emerging | Optional `@citrusworx/sigjs/juice`. npm 2.0.0 keeps the thirty-two names from 1.1.2, through sheet. npm 1.1.1 names thirty-one and does not bind sheet. npm 1.0.0 names twenty-eight. Write-back is switch, checkbox, disclosure, modal, and icon-button. Pressable, touchable-row, keyboard-avoider, sheet, avatar, and table are read-only. Sheet binds on juiceui 0.9.6 and throws on 0.9.5. Juice 0.9.1 cannot load the module. Juice 0.9.2 loads and refuses the seven newer names. Icon-button, avatar, and table shipped in juiceui 0.9.3. The workspace optional peer is `>=0.9.1 <3`. Published `@citrusworx/sigjs@2.0.0` declares `>=0.9.1 <3`; **1.1.2** declared `>=0.9.1 <1`. See [Runtime binding](./sig-juice-integration.md#runtime-binding). |
| `bindList` | Emerging | Keyed array or `Map` list. Per-row getter, node reuse, dispose with the row. `replaceChildren` remains the non-keyed rewrite. No `<For>` / `<Show>`. |
| SSR / hydration | Draft | Client DOM only. |
| Error boundaries | Draft | Uncaught. |
| DevTools | Draft | None. |

## What is shipped

| Area | In source | Notes |
|---|---|---|
| `Signal(value)` factory | `signal.ts` | `get` / `set` only |
| `effect` + cleanup + dispose | `signal.ts` | Returns disposer |
| `batch` | `signal.ts` | Nested-safe depth counter |
| `memo` | `signal.ts` | `{ get }` cache. Public surface is `get` only; internal invalidator `dispose` is not exported. |
| `untrack` | `signal.ts` | Read without subscribing the current effect or memo. |
| `bindList` | `list.ts` | Keyed reconcile for `T[]` (key function) or `Map<K, T>` (map key, iteration order). |
| `captureCleanupScope` | `cleanup-scope.ts` | Internal. Not a package export. Used by JSX components, `bindList`, and Juice `bind` |
| JSX → real DOM | `jsx-runtime.ts` | No VDOM |
| Function-child **text** | `jsx-runtime.ts` | `String(child())` |
| Function-valued host props | `jsx-runtime.ts` | `effect` + `disposeTree` cleanup |
| `ref`, `on*` events | `jsx-runtime.ts` | Assign-once callbacks / listeners |
| `mount` / `disposeTree` | `jsx-runtime.ts` | |
| `Fragment` | `jsx-runtime.ts` | `DocumentFragment` |
| `SigRouter` paths | `sig-router.ts` | Exact, `:param` segments, named routes, click + popstate, normalized `navigate` |
| `"*"` unknown-route fallback | `sig-router.ts` | Optional; without it `navigate` no-ops and `popstate` empties |
| View dispose on navigate | `sig-router.ts` | `disposeTree` |
| Package exports | `package.json` | root, jsx-runtime, jsx-dev-runtime, sig-router, juice |
| Juice `bind` | `juice.ts` | Optional subpath. `bind(host, runtime?)` → `{ state, dispose }` for thirty-two `JuiceRuntimeName` values, through sheet. Write-back adds icon-button. Pressable, touchable-row, keyboard-avoider, sheet, avatar, and table are read-only. The seven newer start functions are feature-detected. Sheet throws on juiceui 0.9.5 and binds on 0.9.6. Main entry does not import Juice. |

## What is not shipped

| Claim you may have seen | Reality |
|---|---|
| `new Signal(0)` | Not a constructor |
| `useEffect` / hooks | Not present |
| Function children that return elements or mapped lists | Become `String(…)` text |
| Live `style={{ color }}` object binder | Not implemented; write `el.style` from an effect |
| SSR / hydration | Client DOM only |
| Error boundaries | Uncaught |
| DevTools | None |
| Built-in fetch / forms / persistence | Use the platform |
| `<For>` / `<Show>` / JSX `.map()` reconciler | Not present. Keyed rows are `bindList`. A rewrite is `replaceChildren`. |

`memo` **is** implemented and tested (`lazy` cache + effect notification). It is **Stable** as a derivation primitive: `{ get }` only, no public dispose. Older roadmap text that listed “derived signals” as a future version was stale.

## Strongest areas

These are the parts of Sig.js that are already carrying real value:

- signals as `{ get, set }` boxes
- effects with cleanup
- `batch` and `memo` as the other two core primitives
- function-child live text
- function-valued live attributes
- JSX that is actual DOM
- disposing a view when the router leaves it
- exact and parametric client routes

These form the strongest case for Sig.js as a small behavior layer on Juice pages.

## Most promising emerging areas

These are already useful, but still need refinement before they feel fully settled:

- `SigRouter` (first-registered param matches; no splat segments)
- documentation as a product surface
- Juice composition conventions (typed plugin vs today’s attribute convention)

**1.0.0** ships without waiting on these. A later change follows the 1.x rules in the [release checklist](./release-checklist.md#semver).

## Early or draft areas

These should be treated more carefully in positioning:

- `<Show>`-style conditional components (`hidden` and `replaceChildren` are the patterns)
- live `style` object bindings
- splat routes (`/files/*`)
- SSR
- error boundaries
- DevTools

These can absolutely be valuable later. They should not yet be the center of the Sig.js promise.

## What “surgical updates” actually means

Sig.js does not re-render a component function when a signal changes.

- A function child updates **one text node**.
- A function-valued prop updates **one property or attribute**.
- An `effect` runs your callback; you decide which properties to write.
- `replaceChildren` rebuilds those children. That is your code.
- `bindList` reuses the node for a key that stays, and updates it through the per-row getter. It does not re-run the component that contains the list.

If you put `{count.get()}` in JSX without a function wrapper, you get a static text node from the first render.

## Tests

- `libraries/sig/src/signal.test.ts` — init, set, effect run/re-run, cleanup, dispose, `batch` (including throw + nest), `memo` (lazy cache + effect notify), `untrack`, cleanup when `captureCleanupScope` throws
- `libraries/sig/src/list.test.ts` — `bindList` add/remove/reorder with node identity, item updates, minimal moves, focus, `Map` and array sources, `memo` of `Map` + order, duplicate keys (throw), per-row dispose, list dispose, `disposeTree` / `mount`
- `libraries/sig/src/jsx.test.ts` — function-child text, stringify-on-element, reactive `className` / `value` / booleans, Juice-style unknown attributes via `setAttribute`, `ref` + effect, `mount` / `disposeTree`
- `libraries/sig/src/router.test.ts` — registration, named routes, factory re-render, `navigate` normalize, `"*"` fallback, popstate, param match, exact-over-param
- `libraries/sig/src/juice.test.ts` — `bind` seed, `juice:change`, native input/change, write-back (switch, checkbox, disclosure, modal, icon-button), pressable (opt-in `juice:longpress` stays off the state channel), touchable-row, keyboard-avoider (`juice:change` with `{ open, inset }`; a sub-threshold inset step does not move the signal), sheet (`juice:change` from `[sheet-overlay]` with `{ open, detent, dragging, modal }`; the first observation is silent; the inner `[sheet]` is not the host), avatar and table read-only, dispose, unmount
- `libraries/sig/src/juice-legacy.test.ts` — a mock Juice with the 25 named start functions (the 0.9.2 shape, not 0.9.1) still imports the adapter, binds switch, and refuses icon-button, avatar, table, pressable, touchable-row, keyboard-avoider, and sheet
- `libraries/sig/src/juice-boundary.test.ts` — the main entry does not import Juice

DOM tests install a jsdom document from `libraries/sig/jsdom-register.ts` (not published).

```bash
yarn workspace @citrusworx/sigjs test
```

Coverage is real and still narrow. Docs examples were checked against source, not executed as a separate browser suite from this package.

## Integration (what is real)

**Juice.** Complementary: Juice attributes are HTML attributes; Sig writes them at create time. Import `@citrusworx/juiceui/styles` plus a theme. There is no `Button` export from Juice for Sig to mount. Juice’s accordion is a working in-tree example of `Signal` + `effect` writing `hidden` / `aria-expanded`.

Juice works without Sig. Observable widget state is `juice:change` and `getState()` on the host.

The optional adapter is `bind` from `@citrusworx/sigjs/juice`. npm **2.0.0** keeps the 32-name adapter from **1.1.2**, through sheet. **1.1.1** returns it for 31 and does not name sheet. npm **1.0.0** returns it for 28. Write-back is switch, checkbox, disclosure, modal, and icon-button (`pressed`, and only when the host has `[toggle]`). Pressable, touchable-row, keyboard-avoider, sheet, avatar, and table are read-only. Keyboard-avoider does dispatch `juice:change` with `{ open, inset }`. Sheet does dispatch `juice:change` from `[sheet-overlay]` with `{ open, detent, dragging, modal }`. The first observation is silent. Sheet binds on juiceui **0.9.6** and throws on **0.9.5**. npm `@citrusworx/juiceui` latest is **2.0.0**. Workspace `libraries/juice/package.json` matches **2.0.0**. On **2.0.0**, `bind` covers the same 32 names as **0.9.6**. Start functions, state shapes, and `juice:change` detail are unchanged.

| Juice | Published Sig 2.0.0 |
|---|---|
| 0.9.1 | Does not load. Named import `startDisclosureRuntime` is missing |
| 0.9.2 | Loads. Binding any of the seven newer names throws |
| 0.9.3 | 28 names bind. Pressable, touchable-row, keyboard-avoider, and sheet throw. Icon-button, avatar, and table shipped in this cut |
| 0.9.4 | 30 names bind. Keyboard-avoider and sheet throw. Pressable and touchable row shipped in this cut |
| 0.9.5 | 31 names bind. Sheet throws. Keyboard avoider shipped in this cut |
| 0.9.6 | All 32 names bind. Sheet shipped in this cut |
| 0.9.7 | All 32 names bind. The shared overlay stack shipped in this cut |
| 1.0.0 | All 32 names bind. Start functions, state shapes, and `juice:change` detail match 0.9.6 |
| 2.0.0 | All 32 names bind. Same start functions, state shapes, and `juice:change` detail as 1.0.0 |

Published Sig 1.0.0 stops at the 28 names through table on Juice 0.9.3–1.0.0. Published Sig **1.1.1** stops at 31 names, through keyboard-avoider. `"sheet"` is not a name on that cut. The workspace optional peer is `>=0.9.1 <3`. Published `@citrusworx/sigjs@2.0.0` declares `>=0.9.1 <3`; **1.1.2** declared `>=0.9.1 <1`. A bind during render disposes on unmount. The guide is [Sig.js + Juice](./sig-juice-integration.md#runtime-binding).

The subpath shipped in 0.4.0. Icon button, avatar, and table shipped in Sig 0.7.2 and are in 1.0.0. `juice-legacy.test.ts` mocks a Juice that has the 25 named start functions and lacks the seven. That is the 0.9.2 shape, not 0.9.1.

**Nectarine / Grapevine / Seltzer.** No typed client bindings. Fetch Nectarine-backed HTTP yourself; do not expect `BlogSchema` or `GrapevineClient` exports. The [Seltzer integration note](../seltzer/seltzer-integration.md) shows `Signal` + `client.get` as app code, not a Sig plugin.

## Recommended positioning right now

If Sig.js is being described externally or internally, the most honest current positioning is:

> Sig.js 1.0 is a small signals runtime plus a JSX factory that creates real DOM nodes. It is built for static-first Juice (or HTML) pages that need surgical updates: live text, live attributes, effects, and a small client router (exact + `:param` paths). SSR, a virtual DOM, `<For>`, and `<Show>` are non-goals for 1.0. It is not React, and it is not a component library.

That framing matches the strongest current reality.

Less accurate positioning right now would be:

- fine-grained JSX that swaps elements from function children (`bindList` is an explicit function, not a JSX `.map()`)
- a production-hardened SPA framework
- a meta-framework with SSR
- a form / fetch / data library

## Practical interpretation

If you are building with Sig.js today:

- confidently use `Signal`, function-child text, function-valued props, `effect` + cleanup, `mount`
- use `batch` (including nested) and `memo` (lazy `{ get }` derivations)
- use `SigRouter` for exact pages and `/user/:id`-style params; register `"*"` if you want a missing-path view
- use `bindList` when a row's node should survive updates; use `replaceChildren` when rebuilding is fine
- treat live `style` objects as something you write yourself (`el.style` from an effect)

That is the cleanest adoption model for the current state of the system.

## Suggested reading

- [README](./README.md) — model and showcase
- [Page tutorial](./sig-page-tutorial.md) — guided build
- [Getting Started](./sig-getting-started.md)
- [Roadmap](./sig-roadmap.md)
- [Troubleshooting](./sig-troubleshooting.md)

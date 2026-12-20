# E06 — Shipping on a phone

A product page must work from 360 px to 1440 px. Current markup:

```html
<div container stack gap="2">
  <section row space="between" gap="1" paddingY="0.5rem">
    <a href="/"><strong>Northwind</strong></a>
    <nav type="bar" aria-label="Primary">
      <div nav-links>
        <a href="/a">Products</a>
        <a href="/b">Pricing</a>
        <a href="/c">Docs</a>
      </div>
      <div nav-actions><a href="/login">Sign in</a></div>
    </nav>
  </section>

  <section row gap="1">
    <div card>Plan A</div>
    <div card>Plan B</div>
    <div card>Plan C</div>
  </section>
</div>
```

Two complaints: (1) "the plan tiles are tiny and squeezed to the middle on desktop";
(2) "on a phone the nav has no links at all".

## Task

Explain each complaint from the declarations involved, then give corrected markup.
Be explicit about what happens at 639, 768, 960 and 1280 px.

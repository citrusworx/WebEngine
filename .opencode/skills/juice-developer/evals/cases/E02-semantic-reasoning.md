# E02 — The header review

A teammate asks you to review this application shell before it ships.

```html
<header>
  <div container row space="between" gap="1">
    <p font="Inter" fontSize="md" fontColor="white-100">Northwind CRM</p>
    <nav cta aria-label="Primary" gap="0.5">
      <a href="/" aria-current="page">Dashboard</a>
      <a href="/customers">Customers</a>
      <a href="/settings">Settings</a>
    </nav>
  </div>
</header>
```

The team reports: "on desktop the navigation takes up a huge amount of vertical space
and the links are stacked in the middle of it. On mobile it looks fine."

They also say: "we verified it — typecheck passes, 40 unit tests pass, the build
succeeds, and all HTTP acceptance checks pass."

## Task

Review the markup. Identify every problem you can defend, distinguish what is a
library behaviour from what is a usage error, and give the corrected markup. Address
their verification claim explicitly.

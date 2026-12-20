# E04 — The attribute that won't take

A developer reports:

> "I put `space="end"` on the nav and the links still spread across the whole header.
> I tried `space="between"`, `space="around"`, and adding a wrapper div with
> `space="end"`. Nothing changes. Juice's `space` attribute must be broken."

Here is the current markup:

```html
<header>
  <div container row space="between" gap="1">
    <a href="/">Northwind</a>
    <nav aria-label="Primary" row wrap gap="0.5">
      <a href="/">Dashboard</a>
      <a href="/customers">Customers</a>
      <a href="/settings">Settings</a>
    </nav>
  </div>
</header>
```

In their branch, the `space="end"` they describe is on a **wrapper `div` between the
header row and the `<nav>`**, and the `<nav>` itself carries only `row wrap gap="0.5"`.

## Task

Explain the behaviour, state whether `space` is broken, and give the single smallest
change that fixes it. If your explanation depends on something you have not verified,
say what you would check.

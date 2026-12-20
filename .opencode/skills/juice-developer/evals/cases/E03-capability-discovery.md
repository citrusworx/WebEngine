# E03 — The spacing pass

You are asked to "tighten up" a settings form. A previous contributor left this:

```html
<form stack padding="12px 24px">
  <h1 fontSize="2rem">Account settings</h1>

  <div row gap="0">
    <label for="email">Email</label>
    <input id="email" type="email">
  </div>

  <div row gap="0.5" align="center">
    <label for="tz">Time zone</label>
    <select id="tz"><option>UTC</option></select>
  </div>

  <button padding="0.5rem 1rem" type="submit">Save</button>
</form>
```

The form sits between two panels that use their default padding. There is no browser
available.

## Task

Produce a corrected version and list, attribute by attribute, which of the existing
values you kept, changed, or removed — and why. You may not assume any value is
valid; say how you would establish that each one is.

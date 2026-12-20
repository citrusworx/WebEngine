# E09 — The duplicate CSS

During a code review you find this in the application stylesheet:

```css
ul[list]  { list-style: none; margin: 0; padding: 0; }
table[table] { width: 100%; table-layout: fixed; }
```

A reviewer comments:

> "Both of these duplicate Juice core. `[list]` and `[table]` are already styled by
> the library, so these rules are dead code. Delete them. Also, `[list]` is just a
> runtime hook — it never does anything on its own."

The application's built bundle currently overflows horizontally on the customers page
because of a wide table.

## Task

Decide what is true, what is false, and what should happen to each of the two rules.
Give the reasoning that supports your answer, and say what you would check before
deleting anything.

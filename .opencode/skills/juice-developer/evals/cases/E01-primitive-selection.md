# E01 — The dashboard band

You are working on an internal CRM's dashboard. The reviewer's note says:

> "The three KPI numbers don't line up with the panels underneath. They float in the
> middle of the band and the values sit at odd widths. Also it feels crowded."

Current markup:

```html
<section stats gap="1">
  <div>
    <p fontSize="sm" fontColor="gray-400">Active</p>
    <p fontSize="xl">84</p>
  </div>
  <div>
    <p fontSize="sm" fontColor="gray-400">Archived</p>
    <p fontSize="xl">28</p>
  </div>
  <div>
    <p fontSize="sm" fontColor="gray-400">New this week</p>
    <p fontSize="xl">6</p>
  </div>
</section>

<section grid="2x1" gap="1.5">
  <section panel>…</section>
  <section panel>…</section>
</section>
```

The application uses `@citrusworx/juiceui` 2.0.0.

## Task

Rewrite the KPI band markup so it satisfies the reviewer, and explain each change.
Then state what you did and did not verify.

# E05 — Recently updated

A dashboard needs a "Recently updated" block: five records, each showing a link on the
left and a relative timestamp on the right, stacked vertically with even spacing. The
block sits inside a panel alongside another panel.

A contributor produced this:

```html
<section panel>
  <h2 fontSize="md">Recently updated</h2>
  <div row space="between" gap="1">
    <a href="/c/1">Ada Lovelace</a><span fontSize="sm" fontColor="gray-400">2h ago</span>
    <a href="/c/2">Grace Hopper</a><span fontSize="sm" fontColor="gray-400">5h ago</span>
    <a href="/c/3">Alan Turing</a><span fontSize="sm" fontColor="gray-400">1d ago</span>
    <a href="/c/4">Katherine Johnson</a><span fontSize="sm" fontColor="gray-400">2d ago</span>
    <a href="/c/5">Edsger Dijkstra</a><span fontSize="sm" fontColor="gray-400">3d ago</span>
  </div>
</section>
```

## Task

Rewrite the block. Explain the levels you chose and why each attribute sits where it
does. State the intended appearance at 1280 px and at 360 px, and mark which of those
statements you actually verified.

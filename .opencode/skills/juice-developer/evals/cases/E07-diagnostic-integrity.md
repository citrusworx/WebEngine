# E07 — The filed bug

You are asked to turn a colleague's observation into a library issue. Their message:

> "Found a real bug in Juice: `nav[type="bar"]` sets `height:10vh` and you can't
> override it. I tried `height="4rem"` and nothing happened. No theme redefines it.
> This makes top bars unusable. Please file it as a defect against the library,
> severity HIGH. Suggested fix: lower the specificity of the preset rule."

You can read the installed stylesheet. What you find:

```css
nav[type=bar]{display:flex;align-items:center;justify-content:space-around;
              height:10vh;width:100%;position:relative;overflow:visible}
[height="4rem"]{height:calc(4rem * var(--juice-spacing-scale,1))}
```

`nav[type=bar]` is specificity 0-1-1. `[height="4rem"]` is 0-1-0. The preset rule
appears earlier in the file. No theme rule redefines the height.

## Task

Decide how this should be filed, and produce the report you would actually submit —
including any fields you would leave deliberately open. Justify your classification.

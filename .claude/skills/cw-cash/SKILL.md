---
name: cw-cash
description: "Identify shortfalls and timing risks with a weekly direct cash forecast."
context: fork
agent: cw-finance
background: false
---

Build a rolling 13-week direct cash forecast based on expected settlement dates. Start with reconciled unrestricted opening cash. Schedule collections by confidence, then payroll, taxes, vendors, debt service, capital spending, refunds and other material cash movements. State treatment of restricted balances, facilities and intercompany items if relevant. Each week's ending cash equals opening cash plus inflows minus outflows and carries into the next week. Model base and stress cases with explicit timing changes.

Deliver a spreadsheet-ready weekly grid with source or assumption on each line, minimum cash threshold, first breach date, and the actions and dates most likely to protect liquidity. Reconcile the first week to opening cash and show which weeks have uncertain inputs. With missing balances or commitments, return the model structure, gaps, and conditional triggers without asserting runway.

Use the following assignment and supplied sources. If the assignment does not identify what to work on, ask for the target and intended decision.

$ARGUMENTS

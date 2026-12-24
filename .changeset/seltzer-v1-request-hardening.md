---
"@citrusworx/seltzer": minor
---

Harden required-field presence checks, query and route parameter records, and JSON media type recognition. Fix mutable typed-array replay snapshots and ensure bounded idempotency cleanup reaches expired entries behind live entries. The parser now recognizes case-insensitive `application/json` and `+json` media types and no longer treats merely prefixed types as JSON. Review applications that previously expected `+json` bodies as raw text.

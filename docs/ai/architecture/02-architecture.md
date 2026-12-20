# Architecture
```mermaid
flowchart TD
 A[Local or cloud AI / human engineer] --> B[Skills, MCP, docs, schemas, contracts]
 B --> C[Version-controlled application definitions]
 C --> D[Juice / Sig.js / Nectarine / Seltzer / GrapeVine / Stenzil / Sugar / Pulse / Pulp]
 D --> E[Validation, compilation, testing, security]
 E --> F[Human-owned production application]
```
AI is an optional engineering interface, not a runtime dependency. OpenCode, Claude Code, Codex and future KiwiAI tooling should work against identical contracts.

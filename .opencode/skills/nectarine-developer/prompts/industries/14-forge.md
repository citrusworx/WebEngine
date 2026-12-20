# Nectarine Industry Starter: Forge — Construction & General Contractors

Act as the local Nectarine Developer for CitrusWorx. Build a reusable industry data-model starter for SMBs and mid-market companies, not an entire application.
Inspect the actual repository, YAML schema grammar, generators, adapters, migrations, query APIs, tests and examples before editing. Use native Nectarine definitions and supported TypeScript/SQL generation. Do not invent syntax, introduce another ORM, or change core to force support. Document gaps separately.
Model identifiers, relationships, cardinality, nullability, constraints, indexes and lifecycle states. Use exact decimal or integer minor-unit representations for money where supported; define timezone and deletion policies. Distinguish database-enforced invariants from application-layer checks. Design transaction boundaries and concurrency tests for conflicting writes. Support single-business use and document a safe multi-location or tenant strategy without assuming tenancy support. Use fictional seed data only; never include real personal records.
Deliver native schema files, generated artifacts where required, migration examples, seed fixtures, representative typed queries, tests and README with ER relationships and integration boundaries. Test clean migration, supported upgrade/rollback paths, constraint failures, query correctness and repeatable generation against a disposable database. Do not run destructive migrations against existing data. Report unsupported operations and unrun tests.

## Industry brief

Core entities: projects, subcontractors, estimates, change orders.
Priority invariants and query scenarios: budget revisions, project milestones, change approval.
Provide representative queries supporting estimate builder, project dashboard, change-order review.

Implement the starter in the repository-approved location. Preserve existing packages and examples. For sensitive or safety-critical workflows, use simulation only and document production review requirements. Do not publish, commit, or deploy without approval. Finish with changed files, test results, limitations and decisions requiring human review.

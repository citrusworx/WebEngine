# Proposed repository structure
```text
restaurant-manager/
  webengine.yaml
  AGENTS.md
  README.md
  design/{theme.yaml,tokens.yaml}
  data/{schema.yaml,migrations/,seeds/}
  services/{customers/,orders/,reservations/}
  frontend/{components/,pages/,state/}
  templates/
  infrastructure/{development.yaml,staging.yaml,production.yaml}
  events/
  workflows/
  contracts/{application.schema.json,permissions.yaml,architecture.yaml}
  tests/
  docs/
  generated/
```
Separate declarative definitions, custom business logic, generated artifacts, contracts, tests and documentation. Generated code should be reproducible and not become a divergent source of truth.

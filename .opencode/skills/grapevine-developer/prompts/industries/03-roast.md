# GrapeVine Industry Starter: Roast — Coffee Shops & Bakeries

Act as the local GrapeVine Developer for CitrusWorx. Build reusable infrastructure blueprints for SMB and mid-market deployments, not a live deployment.
Inspect the actual repository, YAML grammar, DigitalOcean provider implementation, resource dependency handling, validation and CLI commands. Use only supported resources and configuration; do not invent managed services, autoscaling, load balancers, secret APIs or provider capabilities. Document unsupported requirements as external dependencies. Do not introduce Terraform or another IaC engine.
Design a cost-conscious single-business baseline and a growth topology, with explicit availability limitations. Where supported, configure VPC, SSH keys, droplets, volumes, firewalls, floating IPs and DNS using existing dependency conventions. Separate public ingress from private application/data access. Use placeholders for secrets, domains, regions and sizing; never commit credentials. Specify backup/restore, monitoring, TLS, least privilege, data retention and recovery responsibilities, distinguishing implemented resources from operational procedures. Avoid compliance guarantees.
Deliver native YAML blueprints, parameter examples, topology diagrams, dependency ordering, README, cost drivers and validation evidence. Run local parsing, schema checks and mocked tests; use a plan or dry-run only if supported and demonstrably non-mutating. Never provision, destroy, change DNS or contact a live cloud account without separate explicit approval.

## Industry brief

Workload context: products, recipes, ingredients, stock movements.
Infrastructure priorities: morning traffic peaks, point-of-sale integration boundaries.
Map public and private services supporting product availability, pickup selector, inventory dashboard; identify storage, traffic, recovery and isolation needs. Do not assume every workload requires a separate server.

Implement the starter in the repository-approved location. Preserve existing packages and examples. For sensitive or safety-critical workflows, use simulation only and document production review requirements. Do not publish, commit, or deploy without approval. Finish with changed files, test results, limitations and decisions requiring human review.

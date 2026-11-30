# Recorded contract fixtures

These JSON files are representative DigitalOcean v2 response bodies used by
`digitalocean.contract.test.ts`. They are hand-maintained from the documented
API shapes, not captured from a specific account.

The recorder is strict: each test declares the requests it expects, and an
unexpected provider call fails the test. That catches payload drift in CI
without creating billable resources.

This does not replace the opt-in live smoke test. It verifies request/response
shape, not DigitalOcean's live acceptance or eventual consistency.

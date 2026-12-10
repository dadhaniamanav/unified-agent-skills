# Java Spring Boot field guide

## Implementation patterns
Use existing module conventions and project wrappers. Controller receives validated DTO and delegates to service. Service obtains authenticated tenant context, checks action plus object ownership and applies domain invariants. Repository reads by tenant and ID; unique constraint handles concurrent registration. Avoid entities as REST DTOs. Use transactional boundary around local durable state only; external call via adapter with timeouts and result reconciliation. Use existing error mapper and audit service; return safe correlation ID. Inspect JPA proxy/self-invocation limitations and transaction rollback policy rather than assuming annotations cover every call.
## Pilot example
For AWS connector validation, derive tenant from principal, load authorized connector, check explicit capability and execute bounded adapter call. Persist capability result, timestamp and provider source; never persist raw STS credentials. A duplicate create is handled by approved unique constraint/idempotency design. Test mock adapter failure, real PostgreSQL uniqueness and cross-tenant deny; live AWS sandbox validation separate. See examples/TenantScopedService.java for pseudocode-shaped reference, not drop-in source.
## Review checklist
DTO validation, object authorization and tenant-scoped queries, error mapping, no secret leakage, transaction and idempotency, actual build and tests, backwards compatibility. Never treat a mocked security test as complete authorization assurance.

## Specialty template
Use `templates/implementation-plan.md` relative to the plugin root when the corresponding output is required.

// Illustrative pattern only: integrate with existing Nuvoros domain types and dependencies.
// Not a compiled reference application. External calls must not hold a DB transaction.
final class TenantScopedService {
    private final ConnectorRepository repository;
    private final AccessPolicy policy;
    private final CapabilityAdapter adapter;
    private final ValidationResults results;
    TenantScopedService(ConnectorRepository repository, AccessPolicy policy,
                        CapabilityAdapter adapter, ValidationResults results) {
        this.repository = repository;
        this.policy = policy;
        this.adapter = adapter;
        this.results = results;
    }
    CapabilityResult validate(AuthenticatedActor actor, java.util.UUID connectorId) {
        // Actor supplied by trusted server authentication, not JSON request body.
        var tenant = actor.authorizedTenant();
        policy.require(actor, tenant, "connector:validate");
        var connector = repository.findByTenantIdAndId(tenant, connectorId)
                .orElseThrow(SafeNotFound::new);
        policy.requireResource(actor, connector, "connector:validate");
        // Adapter uses temporary scoped credentials, bounded timeout and sanitized errors.
        var result = adapter.checkReadOnlyCapabilities(connector.secretReference());
        // Dedicated transactional service checks current revision/authorization and saves result/audit.
        return results.record(actor, tenant, connectorId, connector.revision(), result);
    }
}
// Tests: own tenant allow; different tenant deny; permission denial; invalid trust redaction;
// read-only capability cannot grant mutate; timeout/unknown result; audit without credentials.

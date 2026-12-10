-- DRAFT DDL for isolated development review ONLY; not an approved migration.
-- Assumption: account uniqueness per tenant (confirm BA decision before applying).
CREATE TABLE connector_example (
    tenant_id uuid NOT NULL,
    connector_id uuid NOT NULL,
    account_ref text NOT NULL CHECK (length(account_ref) > 0),
    secret_ref text NOT NULL,
    revision bigint NOT NULL DEFAULT 0 CHECK (revision >= 0),
    PRIMARY KEY (tenant_id, connector_id),
    UNIQUE (tenant_id, account_ref)
);
CREATE TABLE connector_validation_example (
    tenant_id uuid NOT NULL,
    connector_id uuid NOT NULL,
    validation_id uuid NOT NULL,
    outcome text NOT NULL CHECK (outcome IN ('verified','failed','unknown')),
    checked_at timestamptz NOT NULL,
    discovery_available boolean,
    mutation_available boolean,
    PRIMARY KEY (tenant_id, validation_id),
    FOREIGN KEY (tenant_id, connector_id) REFERENCES connector_example (tenant_id, connector_id),
    CHECK (outcome <> 'verified' OR (discovery_available IS NOT NULL AND mutation_available IS NOT NULL))
);
-- The composite FK protects referential scope, not query authorization. Test actual app role.
-- Add approved tenant FK, retention, audit and migration conventions before integrating.
-- No raw AWS credentials. No production execution. No DROP statements or implicit rollback.

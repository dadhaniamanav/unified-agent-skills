---
name: go-agent
description: Rules for the CloudOps customer-side agent written in Go - outbound-only connection with mTLS, signed job envelopes (ed25519, expiry, nonce, scope), heartbeats and leases, idempotent execution, running the terraform runner locally, log masking, signed self-update, least privilege on the host, and Go conventions (context, errors, slog, golangci-lint, go test -race, govulncheck, reproducible signed builds). Load before writing or changing agent code, its protocol, packaging or release.
---

# The customer agent (Go)

Customers who won't let a SaaS hold even a role session for provisioning run the agent inside
their network. It pulls jobs, runs them with credentials that never leave their account, and
reports results. It is security-critical software installed on customer machines.

## 1. Connection

- **Outbound only.** The agent opens HTTPS/gRPC to the platform; it listens on no port.
- Mutual TLS: the agent has a client certificate issued at registration (one-time registration
  token, short expiry), rotated automatically before expiry. Pin the platform CA.
- Long-poll or a server stream for job offers; exponential backoff with jitter on reconnect.

## 2. Job envelopes

- Every job is an envelope signed by the platform (ed25519): job id, type, scope (org, customer,
  account, region, stack), plan checksum (for apply), module version and checksum, issued-at,
  **expiry**, nonce.
- The agent verifies signature, expiry, nonce not seen before (persisted replay cache), that the
  scope is one it is registered for, and the plan/module checksums against the downloaded files.
  Any failure → reject and report, never run.
- The agent never accepts arbitrary commands. Job types are a fixed list (`plan`, `apply`,
  `discover`, `ansible-run`) mapped to code paths.

## 3. Execution

- Lease + heartbeat: the agent heartbeats while running; the platform treats a lost lease during
  apply as `unknown` (`cloudops-architecture` §3). The agent never retries an apply by itself.
- Idempotency: a job id already completed locally returns the stored result instead of running
  again.
- Run terraform/tofu as a child process in a fresh temp workspace, with a minimal environment
  (explicit allow-list of env vars), the customer-side credentials (instance role / profile the
  customer configured), and a timeout. Same flags and rules as `terraform-runner`.
- Mask logs before upload (sensitive values, credential formats). Upload in ordered chunks.
- Clean the workspace after upload; keep nothing but the replay cache and the local result index.

## 4. Host

- Runs as an unprivileged user/systemd service (or a non-root container), with a read-only
  binary location and a dedicated data dir (0700).
- Self-update downloads a signed release, verifies the signature (cosign/minisign key pinned in the
  binary) and checksum, then swaps atomically. Never update from an unsigned URL.

## 5. Go conventions

- Go modules, `go 1.2x` pinned in `go.mod`; standard layout `cmd/agent`, `internal/...`.
- `context.Context` first parameter for anything that blocks; respect cancellation; no goroutine
  without an owner that stops it.
- Errors wrapped with `%w`, checked with `errors.Is/As`; no `panic` for expected failures.
- Structured logs with `log/slog` (JSON), no secrets.
- Crypto from the standard library (`crypto/ed25519`, `crypto/tls` with TLS 1.2+ minimum).
- Checks: `gofmt`, `go vet`, `golangci-lint run`, `go test -race ./...`, `govulncheck ./...`.
- Builds: `CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X main.version=..."`, reproducible,
  SBOM (syft), signed (cosign), published with checksums.

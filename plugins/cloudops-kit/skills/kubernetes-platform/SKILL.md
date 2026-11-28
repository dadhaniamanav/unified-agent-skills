---
name: kubernetes-platform
description: Rules for running CloudOps on Kubernetes/EKS - Helm chart conventions, image pinning, pod security (restricted), workload identity (EKS Pod Identity / IRSA) and blocking IMDS, runner pods as isolated Jobs, NetworkPolicies, probes, resources, PodDisruptionBudgets, secrets via External Secrets, and CI/CD with lint, schema validation and image scanning. Load before writing or changing Kubernetes manifests, Helm charts, Dockerfiles, cluster add-ons or deployment pipelines.
---

# Kubernetes / EKS platform

## 1. Images

- Minimal base (distroless or `-alpine`/`-slim` with a reason), non-root `USER`, no shell in the
  runner image unless Terraform providers need it.
- Pin images by digest (`repo/image@sha256:...`) in releases; never `:latest` (the guard blocks
  it in manifests and charts).
- Scan in CI (trivy/grype); no unaccepted Critical/High. Sign images (cosign) and verify at
  admission where the cluster supports it.

## 2. Pod security (every workload)

```yaml
securityContext:            # pod
  runAsNonRoot: true
  seccompProfile: { type: RuntimeDefault }
containers:
  - securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities: { drop: ["ALL"] }
```

- Namespaces enforce Pod Security Standards `restricted`. No `privileged: true`, `hostNetwork`,
  `hostPath`, or `hostPID` (the guard blocks `privileged: true`).
- `automountServiceAccountToken: false` unless the pod calls the Kubernetes API.

## 3. Identity

- AWS access for platform pods through EKS Pod Identity (or IRSA), one role per service account.
- **Runner pods get no platform role.** They receive only the job's STS session. Block the
  instance metadata service for them (NetworkPolicy deny to 169.254.169.254, and IMDSv2 hop limit
  1 on nodes) so they can't fall back to the node role.

## 4. Runner Jobs

- One Kubernetes `Job` per Terraform job in a dedicated namespace and node pool (taints), ideally a
  sandboxed runtime (gVisor/Kata/Firecracker) for stronger isolation.
- `backoffLimit: 0` (Temporal decides retries), `activeDeadlineSeconds` per job type,
  `ttlSecondsAfterFinished` for cleanup, `restartPolicy: Never`.
- Workspace on an `emptyDir` (`medium: Memory` for credentials), nothing persistent.
- Egress NetworkPolicy: AWS endpoints, the registry/mirror and the platform API only.

## 5. Services

- Liveness (`/actuator/health/liveness`) and readiness (`/actuator/health/readiness`) probes; a
  startup probe for slow JVM starts.
- Requests and limits set (memory limit = request for JVMs; size the heap with
  `-XX:MaxRAMPercentage`). HPA on CPU or a custom metric; PDB `minAvailable` ≥ 1 for anything with
  replicas > 1.
- Default-deny NetworkPolicy per namespace, then allow what each service needs.
- Graceful shutdown: `terminationGracePeriodSeconds` longer than in-flight work; Temporal workers
  stop polling first.

## 6. Configuration and secrets

- Config via ConfigMaps / chart values; secrets via External Secrets Operator from AWS Secrets
  Manager or Vault. No secrets in `values.yaml`, manifests or images.
- Chart `values.schema.json` validates values.

## 7. Pipeline checks

`helm lint`, `helm template ... | kubeconform -strict` (with CRD schemas), `kube-linter` or
`checkov` on rendered manifests, image scan, then deploy to a non-production cluster first.
Progressive rollout (blue-green or canary) for services that run jobs.

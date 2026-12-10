// Illustrative state pattern on the UATOP design system (uatop-design-system:components).
// Not compiled; adapt the import path, API and project versions to the app.
import { Button, Callout, FreshnessStamp, ItemList, StatusPill } from '@/shared/ui';

type State =
  | { kind: 'idle' | 'loading' | 'denied' | 'unknown' }
  | { kind: 'error'; safeMessage: string; reference: string }
  | { kind: 'result'; discovery: boolean; mutation: boolean; checkedAt: string; stale: boolean };

export function CapabilityPanel({ state, validate, canValidate }: {
  state: State; validate: () => void; canValidate: boolean;
}) {
  return <section aria-label="Connection capability check">
    {state.kind === 'loading' && <StatusPill state="running" label="Checking the connection" />}
    {state.kind === 'denied' && <Callout tone="warn" title="You can't check this connection">Ask an organization admin for access.</Callout>}
    {/* Unknown is a real state with its own tone, never folded into error or success. */}
    {state.kind === 'unknown' && <Callout tone="unknown" title="Result unknown">Check the connection status before trying again.</Callout>}
    {state.kind === 'error' && <Callout tone="danger" title="Check failed">{state.safeMessage} (reference {state.reference})</Callout>}
    {state.kind === 'result' && <>
      <ItemList label="Capabilities" items={[
        { id: 'discovery', title: 'Discovery', meta: [state.discovery ? 'Available' : 'Unavailable'] },
        { id: 'mutation', title: 'Changes', meta: [state.mutation ? 'Available' : 'Unavailable'] },
      ]} />
      <FreshnessStamp observedAt={state.checkedAt} stale={state.stale} />
    </>}
    <Button onClick={validate} disabled={!canValidate || state.kind === 'loading' || state.kind === 'unknown'}>
      Check connection
    </Button>
  </section>;
}
// Parent owns tenant-scoped query keys, cancels/discards stale responses, and never sends credentials.
// Server owns all authorization. Test keyboard, denied/unknown/loading/stale and tenant switching.

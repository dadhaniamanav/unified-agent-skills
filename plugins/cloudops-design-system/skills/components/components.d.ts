// Nuvoros CloudOps component props: the contract for the shared UI components.
// Build them in React + TypeScript from the design tokens; keep this file and the components SKILL.md in sync.

import type * as React from 'react';

export type GlyphName = 'dot' | 'ring' | 'check' | 'cross' | 'pause' | 'half' | 'key' | 'queue' | 'q' | 'lock' | 'clock' | 'warn' | 'info';
export interface GlyphProps { name: GlyphName; size?: number; className?: string }
export declare function Glyph(props: GlyphProps): React.ReactElement;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: GlyphName;
}
export declare function Button(props: ButtonProps): React.ReactElement;

export type JobState = 'pending' | 'validating' | 'awaiting-approval' | 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'unknown';
export type HealthState = 'healthy' | 'degraded' | 'unhealthy' | 'stale';
export interface StatusPillProps { state: JobState | HealthState; label?: string; title?: string }
export declare function StatusPill(props: StatusPillProps): React.ReactElement;

export interface ProvenanceChipProps { source: 'terraform' | 'manual' | 'external' | 'unknown'; confidence?: 'high' | 'medium' | 'low'; detail?: string }
export declare function ProvenanceChip(props: ProvenanceChipProps): React.ReactElement;

export interface FreshnessStampProps { observedAt: string; source?: string; stale?: boolean }
export declare function FreshnessStamp(props: FreshnessStampProps): React.ReactElement;

/** envType 'mixed': the scope spans environments and includes production ("Includes production" tag). switchExpanded: the picker the Switch button opens is open. */
export interface ScopeBarProps { org: string; environment: string; envType: 'prod' | 'nonprod' | 'mixed'; account: string; region: string; onSwitch?: () => void; switchExpanded?: boolean }
export declare function ScopeBar(props: ScopeBarProps): React.ReactElement;

export interface PlanSummaryProps { create?: number; update?: number; replace?: number; destroy?: number }
export declare function PlanSummary(props: PlanSummaryProps): React.ReactElement;

export interface PlanDiffItem { action: 'create' | 'update' | 'replace' | 'destroy'; address: string; detail?: string }
export interface PlanDiffProps { items: PlanDiffItem[] }
export declare function PlanDiff(props: PlanDiffProps): React.ReactElement;

export interface ApprovalCheck { label: string; status: 'pass' | 'warn' | 'fail' }
export interface ApprovalPanelProps {
  title: string; requester: string; scope: string; planChecksum?: string; expiresIn?: string;
  summary?: PlanSummaryProps; checks?: ApprovalCheck[]; selfApproval?: boolean;
  onApprove?: () => void; onReject?: () => void;
}
export declare function ApprovalPanel(props: ApprovalPanelProps): React.ReactElement;

export interface DataTableColumn<R = any> { key: string; label: string; mono?: boolean; align?: 'left' | 'right' | 'center'; render?: (row: R) => React.ReactNode }
export interface DataTableProps<R = any> { columns: DataTableColumn<R>[]; rows: R[]; selectedId?: string; density?: 'comfortable' | 'compact'; caption?: string }
export declare function DataTable<R = any>(props: DataTableProps<R>): React.ReactElement;

/** The default for a list of records read one row at a time. Use DataTable only to compare values across rows. */
export interface Item {
  id: string;
  /** An Avatar (people) or IconTile (things). */
  lead?: React.ReactNode;
  title: React.ReactNode;
  /** Facts on one quiet line, joined by middots. Falsy entries are dropped. */
  meta?: ReadonlyArray<React.ReactNode>;
  /** One extra line of substance: a PlanSummary, role chips. */
  body?: React.ReactNode;
  /** Right-hand side, usually a StatusPill. */
  status?: React.ReactNode;
  /** Quiet text under the status: a time or duration. */
  aside?: React.ReactNode;
  /** Buttons, kept outside the row link so they stay separately focusable. */
  actions?: React.ReactNode;
  /** Makes the whole row a link. */
  to?: string;
}
export interface ItemListProps { items: readonly Item[]; label: string }
export declare function ItemList(props: ItemListProps): React.ReactElement;
export declare function Avatar(props: { name: string; tone?: 'plum' | 'neutral' }): React.ReactElement;
export declare function IconTile(props: { name?: string; children?: React.ReactNode; tone?: 'neutral' | 'action' }): React.ReactElement;

export interface MetricTileProps { label: string; value: React.ReactNode; unit?: string; trend?: number[]; delta?: string; deltaTone?: 'ok' | 'warn' | 'danger' | 'neutral'; footnote?: string; stale?: boolean }
export declare function MetricTile(props: MetricTileProps): React.ReactElement;

export interface CalloutProps { tone?: 'info' | 'warn' | 'danger' | 'approval' | 'unknown'; title?: string; children?: React.ReactNode }
export declare function Callout(props: CalloutProps): React.ReactElement;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { id: string; label: string; hint?: string; error?: string; sensitive?: boolean; mono?: boolean; required?: boolean }
export declare function Field(props: FieldProps): React.ReactElement;

export interface TagItem { key: string; value?: string; status?: 'ok' | 'missing' | 'invalid' }
export interface TagListProps { tags: TagItem[]; label?: string }
export declare function TagList(props: TagListProps): React.ReactElement;

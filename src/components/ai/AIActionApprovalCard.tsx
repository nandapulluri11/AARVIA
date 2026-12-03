import React from 'react';
import type { AIActionProposal } from '../../types/aarvia';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export interface AIActionApprovalCardProps {
  proposal: AIActionProposal;
  onApprove: (id: string) => void;
  onEdit?: (id: string) => void;
  onCancel: (id: string) => void;
}

/**
 * Enforces AARVIA's Propose -> Approve -> Execute -> Result interaction model.
 * Never displays an action as completed before explicit user approval and execution.
 */
export const AIActionApprovalCard: React.FC<AIActionApprovalCardProps> = ({
  proposal,
  onApprove,
  onEdit,
  onCancel,
}) => {
  const { state } = proposal;
  const isPending = state === 'suggested' || state === 'pending_approval';
  const isExecuting = state === 'approved' || state === 'executing';

  return (
    <div
      className="mt-4 rounded-[var(--radius-md)] border border-[rgba(6,214,255,0.35)] bg-[var(--surface-elevated)] p-4"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isPending && <Badge tone="info">Action Awaiting Approval</Badge>}
        {isExecuting && <Badge tone="info">Executing Approved Action…</Badge>}
        {state === 'completed' && <Badge tone="success">Action Completed</Badge>}
        {state === 'failed' && <Badge tone="error">Action Failed</Badge>}
        {state === 'cancelled' && <Badge tone="neutral">Cancelled</Badge>}

        {isPending && (
          <span className="text-xs font-medium text-[var(--status-warning-fg)]">
            ⚠ Not yet saved
          </span>
        )}
      </div>

      <ul className="mt-3 space-y-1.5">
        {proposal.changes.map((chg) => (
          <li key={chg.id} className="text-sm text-white">
            <span className="font-semibold text-[var(--color-cyan)]">{chg.summary}</span>
            <p className="text-xs text-[var(--text-secondary)]">{chg.details}</p>
          </li>
        ))}
      </ul>

      {state === 'completed' && proposal.resultMessage && (
        <p className="mt-3 text-xs font-medium text-[var(--status-success-fg)]">
          ✓ {proposal.resultMessage}
        </p>
      )}

      {state === 'failed' && (
        <p className="mt-3 text-xs font-medium text-[var(--status-error-fg)]">
          ✕ {proposal.errorMessage ?? 'Could not complete action. Please retry.'}
        </p>
      )}

      {(isPending || isExecuting || state === 'failed') && (
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Button
            size="sm"
            variant="primary"
            loading={isExecuting}
            onClick={() => onApprove(proposal.id)}
          >
            {state === 'failed' ? 'Retry Approval' : 'Approve & Add to Planner'}
          </Button>
          {onEdit && isPending && (
            <Button size="sm" variant="secondary" onClick={() => onEdit(proposal.id)}>
              Edit Times…
            </Button>
          )}
          {isPending && (
            <Button size="sm" variant="ghost" onClick={() => onCancel(proposal.id)}>
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

import { clsx } from 'clsx';
import { AlertTriangle, BadgeCheck, Clock } from 'lucide-react';
import type { ParcelStatus } from '../../api/types';
import { STATUS_LABELS } from '../../lib/format';

const styles: Record<ParcelStatus, string> = {
  verified: 'bg-green-50 text-green-700 ring-green-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  disputed: 'bg-red-50 text-red-700 ring-red-600/20',
};

const icons = { verified: BadgeCheck, pending: Clock, disputed: AlertTriangle };

export function StatusBadge({ status, short = false }: { status: ParcelStatus; short?: boolean }) {
  const Icon = icons[status];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap',
        styles[status],
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {short && status === 'pending' ? 'Pending' : STATUS_LABELS[status]}
    </span>
  );
}

export function SampleBadge() {
  return (
    <span
      className="inline-flex items-center rounded-full bg-accent-50 px-2 py-0.5 text-xs font-semibold text-accent-700 ring-1 ring-accent-500/20 ring-inset"
      title="Sample record created for demonstration. It is not a real survey record."
    >
      Sample data
    </span>
  );
}

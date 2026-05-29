import clsx from 'clsx';
import type { TicketStatus } from '../../types';

const tone: Record<TicketStatus, string> = {
  'À faire': 'border-brand-700/20 bg-brand-50 text-brand-700',
  'En cours': 'border-cyan-200 bg-cyan-50 text-cyan-700',
  'En révision': 'border-amber-200 bg-amber-50 text-amber-700',
  'Résolu': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Archivé': 'border-slate-200 bg-slate-100 text-slate-600',
};

export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold', tone[status], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}

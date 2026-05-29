import clsx from 'clsx';
import type { Priority } from '../../types';

const tones: Record<Priority, string> = {
  Haute: 'bg-red-500',
  Moyenne: 'bg-amber-500',
  Basse: 'bg-emerald-600',
};

export function PriorityDot({ priority, showLabel = true }: { priority: Priority; showLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-700">
      <span className={clsx('h-2.5 w-2.5 shrink-0 rounded-full', tones[priority])} aria-hidden="true" />
      {showLabel && <span>{priority}</span>}
      <span className="sr-only">Priorité {priority}</span>
    </span>
  );
}

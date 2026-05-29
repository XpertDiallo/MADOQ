import clsx from 'clsx';
import type { User } from '../../types';

export function Avatar({ user, size = 'md' }: { user: Pick<User, 'initials' | 'name'>; size?: 'sm' | 'md' | 'lg' }) {
  const dimensions = size === 'sm' ? 'h-7 w-7 text-[11px]' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs';
  return (
    <span title={user.name} className={clsx('inline-flex shrink-0 items-center justify-center rounded-full border border-brand-700/10 bg-brand-50 font-bold text-brand-700', dimensions)}>
      {user.initials}
    </span>
  );
}

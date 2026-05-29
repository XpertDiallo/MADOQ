import clsx from 'clsx';

export function Logo({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <img
      src={collapsed ? '/brand/madoq-icon.png' : '/brand/madoq-logotype.png'}
      alt="MADOQ"
      className={clsx(collapsed ? 'h-10 w-10 object-contain' : 'h-10 w-auto object-contain', className)}
    />
  );
}

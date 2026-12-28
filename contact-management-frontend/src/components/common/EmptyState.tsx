import type { ReactNode } from 'react';
import { cn } from '../../utils/classNames';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-sand-50/50 px-6 py-16 text-center',
        className,
      )}
    >
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-sand-100 text-charcoal-400">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-lg font-medium text-charcoal-800">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-charcoal-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

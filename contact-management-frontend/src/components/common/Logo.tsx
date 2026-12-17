import { BookUser } from 'lucide-react';
import { cn } from '../../utils/classNames';

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          'grid h-10 w-10 place-items-center rounded-xl',
          inverted ? 'bg-sand-100 text-charcoal-800' : 'bg-charcoal-800 text-sand-100',
        )}
      >
        <BookUser className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="leading-tight">
        <p className={cn('font-display text-lg font-semibold', inverted ? 'text-sand-50' : 'text-charcoal-800')}>
          Contact Management
        </p>
        <p className={cn('text-[11px] font-medium uppercase tracking-[0.18em]', inverted ? 'text-sand-300' : 'text-bronze-500')}>
          System
        </p>
      </div>
    </div>
  );
}

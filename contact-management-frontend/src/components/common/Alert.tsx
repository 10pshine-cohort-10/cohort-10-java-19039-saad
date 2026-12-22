import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../utils/classNames';

interface AlertProps {
  variant?: 'error' | 'success';
  children: string;
}

export function Alert({ variant = 'error', children }: AlertProps) {
  const Icon = variant === 'error' ? AlertCircle : CheckCircle2;
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
        variant === 'error'
          ? 'border-danger-600/20 bg-danger-50 text-danger-600'
          : 'border-success-600/20 bg-success-50 text-success-600',
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

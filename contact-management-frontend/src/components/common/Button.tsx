import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/classNames';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-[#E2CA76] text-[#212222] shadow-[10px_10px_24px_rgba(33,34,34,0.12),-8px_-8px_18px_rgba(255,255,255,0.28)] hover:bg-[#d8bb61] active:bg-[#c6a955]',
  secondary:
    'border border-[#212222]/10 bg-[#f8f1dc] text-[#212222] shadow-[inset_4px_4px_10px_rgba(33,34,34,0.05),inset_-4px_-4px_10px_rgba(255,255,255,0.5)] hover:bg-[#f2e6bf]',
  ghost: 'text-[#212222] hover:bg-[#f7eed6] hover:text-[#212222]',
};

export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  leadingIcon,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leadingIcon}
      {children}
    </button>
  );
}

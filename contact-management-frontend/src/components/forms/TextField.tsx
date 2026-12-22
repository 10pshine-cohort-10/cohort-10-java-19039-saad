import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/classNames';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, leadingIcon, trailing, className, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const hasDescription = Boolean(error ?? hint);

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-charcoal-700">
        {label}
      </label>
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasDescription ? descriptionId : undefined}
          className={cn(
            'block w-full rounded-xl border bg-white py-2.5 text-sm text-charcoal-800 shadow-sm transition',
            'placeholder:text-charcoal-400 focus:outline-none focus:ring-2',
            leadingIcon ? 'pl-10' : 'pl-3.5',
            trailing ? 'pr-11' : 'pr-3.5',
            error
              ? 'border-danger-600/60 focus:border-danger-600 focus:ring-danger-600/20'
              : 'border-sand-300 hover:border-sand-400 focus:border-bronze-500 focus:ring-bronze-500/25',
            className,
          )}
          {...rest}
        />
        {trailing && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error ? (
        <p id={descriptionId} className="mt-1.5 text-xs text-danger-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={descriptionId} className="mt-1.5 text-xs text-charcoal-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
});

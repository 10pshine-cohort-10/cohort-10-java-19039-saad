import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div>
      <div className="flex items-start gap-2.5">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-sand-400 accent-charcoal-800"
          {...rest}
        />
        <label htmlFor={inputId} className="cursor-pointer text-sm text-charcoal-600">
          {label}
        </label>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
});

import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES } from '../../schemas/authSchemas';
import { cn } from '../../utils/classNames';

export function PasswordStrength({ value }: { value: string }) {
  return (
    <ul
  className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2"
  aria-label="Password requirements"
  aria-live="polite"
>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const Icon = met ? Check : Circle;
        return (
          <li
            key={rule.id}
            className={cn('flex items-center gap-2 text-xs', met ? 'text-success-600' : 'text-charcoal-500')}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {rule.label}
              <span className="sr-only">{met ? ' (met)' : ' (not met)'}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

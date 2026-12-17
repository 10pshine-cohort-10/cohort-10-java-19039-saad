import { Eye, EyeOff, Lock } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { TextField, type TextFieldProps } from './TextField';

export const PasswordField = forwardRef<HTMLInputElement, Omit<TextFieldProps, 'type' | 'leadingIcon' | 'trailing'>>(
  function PasswordField(props, ref) {
    const [visible, setVisible] = useState(false);
    const ToggleIcon = visible ? EyeOff : Eye;

    return (
      <TextField
        ref={ref}
        {...props}
        type={visible ? 'text' : 'password'}
        leadingIcon={<Lock className="h-4 w-4" />}
        trailing={
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 transition-colors hover:bg-sand-100 hover:text-charcoal-700"
          >
            <ToggleIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        }
      />
    );
  },
);

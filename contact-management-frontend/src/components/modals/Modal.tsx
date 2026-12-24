import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { cn } from '../../utils/classNames';
import { useId, useRef } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const MAX_WIDTHS = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'lg',
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const titleId = useId();
const dialogRef = useRef<HTMLDivElement>(null);
const onCloseRef = useRef(onClose);

useEffect(() => {
  onCloseRef.current = onClose;
}, [onClose]);

// Focus management: move focus in, trap Tab, close on Escape, restore focus on close
useEffect(() => {
  if (!isOpen) {
    return;
  }
  const previouslyFocused = document.activeElement as HTMLElement | null;
  const dialog = dialogRef.current;
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const getFocusable = () => (dialog ? Array.from(dialog.querySelectorAll<HTMLElement>(selector)) : []);

  (getFocusable()[0] ?? dialog)?.focus();

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCloseRef.current();
      return;
    }
    if (e.key !== 'Tab') {
      return;
    }
    const focusable = getFocusable();
    if (focusable.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !dialog?.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !dialog?.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
    previouslyFocused?.focus();
  };
}, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
  ref={dialogRef}
  tabIndex={-1}
  className="fixed inset-0 z-50 overflow-y-auto outline-none"
  role="dialog"
  aria-modal="true"
  aria-labelledby={titleId}
>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="flex min-h-screen items-center justify-center p-4 text-center sm:p-0">
        <div
          className={cn(
            'relative w-full transform overflow-hidden rounded-2xl border border-sand-200 bg-white p-6 text-left shadow-2xl transition-all sm:my-8 sm:p-8',
            MAX_WIDTHS[maxWidth],
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-charcoal-900">{title}</h3>
              {description && (
                <p className="mt-1 text-xs text-charcoal-500">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-700"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Body Content */}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

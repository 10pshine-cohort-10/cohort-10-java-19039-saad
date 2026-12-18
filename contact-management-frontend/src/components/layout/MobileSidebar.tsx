import { X } from 'lucide-react';
import { useEffect } from 'react';
import { Sidebar } from './Sidebar';

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Close the drawer when the viewport reaches the desktop (lg) breakpoint,
  // so the hidden drawer cannot keep the body scroll lock.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        onClose();
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 flex max-w-full">
        <div className="relative flex w-[260px] flex-col bg-white shadow-2xl">
          {/* Close button inside drawer header */}
          <div className="absolute right-3 top-4 z-10">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="grid h-8 w-8 place-items-center rounded-lg text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-700"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <Sidebar onNavigate={onClose} className="border-r-0" />
        </div>
      </div>
    </div>
  );
}
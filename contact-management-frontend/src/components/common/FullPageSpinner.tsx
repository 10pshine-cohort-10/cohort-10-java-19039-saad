import { Loader2 } from 'lucide-react';

export function FullPageSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-3 text-charcoal-500">
        <Loader2 className="h-6 w-6 animate-spin text-bronze-500" aria-hidden="true" />
        <span className="text-sm">{label}…</span>
      </div>
    </div>
  );
}

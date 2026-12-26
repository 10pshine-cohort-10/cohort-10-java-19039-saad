import type { ReactNode } from 'react';
import { cn } from '../../utils/classNames';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  className?: string;
}

export function StatCard({ icon, label, value, subtitle, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'neo-card p-6 transition-transform duration-200 hover:-translate-y-0.5',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#4e4f4f]">{label}</span>
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f2e7bc] text-[#212222] shadow-[inset_4px_4px_8px_rgba(33,34,34,0.08),inset_-4px_-4px_8px_rgba(255,255,255,0.28)]">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <p className="font-display text-3xl font-semibold tracking-tight text-[#212222]">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-[#565757]">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

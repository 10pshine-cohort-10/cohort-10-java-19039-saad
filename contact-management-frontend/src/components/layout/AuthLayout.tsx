import { ShieldCheck, Search, Upload } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from '../common/Logo';

const HIGHLIGHTS = [
  { icon: ShieldCheck, title: 'Private by design', text: 'Every account sees only its own contacts.' },
  { icon: Search, title: 'Find anyone in seconds', text: 'Search by name, email, phone or company.' },
  { icon: Upload, title: 'Your data, portable', text: 'Bring contacts in and out with CSV.' },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-[#E2CA76] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-[#f5e8c3]/80 p-12 text-[#212222] shadow-[12px_12px_28px_rgba(33,34,34,0.07)] lg:flex xl:p-16">
        <Logo />
        <div className="max-w-md">
          <h2 className="font-display text-4xl font-medium leading-tight text-[#212222] xl:text-5xl">
            Every relationship, beautifully organised.
          </h2>
          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#E2CA76] text-[#212222] shadow-[inset_4px_4px_10px_rgba(33,34,34,0.08),inset_-4px_-4px_10px_rgba(255,255,255,0.18)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-[#212222]">{title}</p>
                  <p className="text-sm text-[#585959]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-[#4d4e4e]">© {new Date().getFullYear()} Contact Management System</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="neo-card p-7 sm:p-9">{children}</div>
        </div>
      </main>
    </div>
  );
}

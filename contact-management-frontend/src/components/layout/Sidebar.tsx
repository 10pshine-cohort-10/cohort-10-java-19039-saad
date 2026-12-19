import { LayoutDashboard, LogOut, UserCircle, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils/classNames';
import { initials } from '../../utils/format';
import { Logo } from '../common/Logo';

interface SidebarProps {
  onNavigate?: () => void;
  className?: string;
}

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/contacts',
    label: 'Contacts',
    icon: Users,
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: UserCircle,
  },
];

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    onNavigate?.();
    await logout();
  };

  return (
    <aside
      className={cn(
        'flex h-full w-[260px] flex-col border-r border-[#212222]/10 bg-[#f5e8c3]/80 backdrop-blur-sm',
        className,
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6">
        <Logo />
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main Navigation" className="flex-1 space-y-1 px-3 py-6">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-[#E2CA76] font-semibold text-[#212222] shadow-[inset_4px_4px_10px_rgba(33,34,34,0.08),inset_-4px_-4px_10px_rgba(255,255,255,0.22)]'
                    : 'text-[#4a4b4b] hover:bg-[#f7eed5] hover:text-[#212222]',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-[#212222]" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      {user && (
        <div className="border-t border-[#212222]/10 p-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7eed5] p-2.5 shadow-[inset_4px_4px_10px_rgba(33,34,34,0.06),inset_-4px_-4px_10px_rgba(255,255,255,0.36)]">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E2CA76] font-display text-xs font-semibold text-[#212222]">
                {initials(user.firstName, user.lastName)}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-medium text-[#212222]">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-[11px] text-[#5e6060]">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="grid h-8 w-8 place-items-center rounded-lg text-[#4a4b4b] transition-colors hover:bg-[#E2CA76] hover:text-[#212222]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

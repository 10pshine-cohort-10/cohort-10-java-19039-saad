import { LogOut, Menu, UserCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { initials } from '../../utils/format';

interface TopBarProps {
  title: string;
  onMenuClick: () => void;
}

export function TopBar({ title, onMenuClick }: TopBarProps) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#212222]/10 bg-[#f4e8bf]/80 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left side: Hamburger button (mobile) + Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="grid h-10 w-10 place-items-center rounded-2xl text-[#212222] hover:bg-[#f9f1d8] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="font-display text-lg font-medium text-[#212222] sm:text-xl">
          {title}
        </h1>
      </div>

      {/* Right side: User Profile dropdown */}
      {user && (
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="true"
            aria-label="User menu"
            className="flex items-center gap-2.5 rounded-full p-1 transition hover:ring-2 hover:ring-[#a3813e]/30"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E2CA76] font-display text-xs font-semibold text-[#212222] shadow-[inset_3px_3px_8px_rgba(33,34,34,0.08),inset_-3px_-3px_8px_rgba(255,255,255,0.22)]">
              {initials(user.firstName, user.lastName)}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-[#212222]/10 bg-[#f9f2df] p-1.5 shadow-[10px_10px_24px_rgba(33,34,34,0.12),-8px_-8px_18px_rgba(255,255,255,0.24)] focus:outline-none">
              <div className="border-b border-[#212222]/10 px-3 py-2.5">
                <p className="text-xs font-semibold text-[#212222]">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-[11px] text-[#5d5e5e]">{user.email}</p>
              </div>

              <div className="py-1">
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#333434] hover:bg-[#f0e6c3] hover:text-[#212222]"
                >
                  <UserCircle className="h-4 w-4 text-[#5b5d5d]" />
                  Your Profile
                </Link>
              </div>

              <div className="border-t border-[#212222]/10 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#b34b46] hover:bg-[#f7e2dc]"
                >
                  <LogOut className="h-4 w-4 text-[#b34b46]" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MobileSidebar } from './MobileSidebar';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

function getTitleFromPath(pathname: string): string {
  if (pathname.startsWith('/contacts')) return 'Contacts';
  if (pathname.startsWith('/profile')) return 'Profile';
  return 'Dashboard';
}

export default function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getTitleFromPath(location.pathname);

  return (
    <div className="min-h-screen bg-[#E2CA76] text-[#212222]">
      {/* Mobile Drawer */}
      <MobileSidebar
        open={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Desktop Fixed Sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <TopBar
          title={pageTitle}
          onMenuClick={() => setMobileSidebarOpen(true)}
        />
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

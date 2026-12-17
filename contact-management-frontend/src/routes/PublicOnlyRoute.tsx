import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageSpinner } from '../components/common/FullPageSpinner';
import { useAuth } from '../hooks/useAuth';

interface LocationState {
  from?: string;
}

/** Login / register are hidden from signed-in users, who are sent to where they were heading (or the dashboard). */
export function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <FullPageSpinner />;
  }
  if (status === 'authenticated') {
    const target = (location.state as LocationState | null)?.from;
    return <Navigate to={target && target.startsWith('/') ? target : '/dashboard'} replace />;
  }
  return <Outlet />;
}

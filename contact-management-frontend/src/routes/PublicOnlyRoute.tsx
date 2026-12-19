import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageSpinner } from '../components/common/FullPageSpinner';
import { useAuth } from '../hooks/useAuth';

/** Reads the return path from router state without trusting its shape. */
function getReturnPath(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return null;
  }
  const from = (state as { from?: unknown }).from;
  return typeof from === 'string' ? from : null;
}

/** Login / register are hidden from signed-in users, who are sent to where they were heading (or the dashboard). */
export function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <FullPageSpinner />;
  }
  if (status === 'authenticated') {
    const target = getReturnPath(location.state);
    return <Navigate to={target && target.startsWith('/') ? target : '/dashboard'} replace />;
  }
  return <Outlet />;
}

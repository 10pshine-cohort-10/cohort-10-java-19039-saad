
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { authApi } from '../features/authentication/authApi';
import {
  clearLocalSession,
  persistNewSession,
  refreshSession,
  revokeOnServer,
} from '../features/authentication/sessionService';
import type { LoginPayload, RegisterPayload, User } from '../types/api';
import { sessionEvents } from '../utils/sessionEvents';
import { tokenStorage } from '../utils/tokenStorage';
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  // Restore a previous session (if any) once on startup.
  useEffect(() => {
    let active = true;

    if (!tokenStorage.getRefreshToken()) {
      setStatus('unauthenticated');
      return undefined;
    }

    refreshSession()
      .then((session) => {
        if (active) {
          setUser(session.user);
          setStatus('authenticated');
        }
      })
      .catch(() => {
        if (active) {
          setStatus('unauthenticated');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // The Axios interceptor reports sessions it could not refresh.
  useEffect(
    () =>
      sessionEvents.onExpired(() => {
        setUser(null);
        setStatus('unauthenticated');
        toast.error('Your session has expired. Please sign in again.');
      }),
    [],
  );

  const login = useCallback(async (payload: LoginPayload, remember: boolean) => {
    const session = await authApi.login(payload);
    persistNewSession(session, remember);
    setUser(session.user);
    setStatus('authenticated');
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const session = await authApi.register(payload);
    persistNewSession(session, false);
    setUser(session.user);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = clearLocalSession();
    setUser(null);
    setStatus('unauthenticated');
    await revokeOnServer(refreshToken);
  }, []);

  // Publish updated user information to all context consumers.
  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, register, logout, updateUser }),
    [user, status, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

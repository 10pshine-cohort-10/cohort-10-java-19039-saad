type Listener = () => void;

const expiredListeners = new Set<Listener>();

/** Lets non-React code (Axios interceptors) tell the AuthProvider that the session is gone. */
export const sessionEvents = {
  onExpired(listener: Listener): () => void {
    expiredListeners.add(listener);
    return () => {
      expiredListeners.delete(listener);
    };
  },

  emitExpired(): void {
    expiredListeners.forEach((listener) => listener());
  },
};

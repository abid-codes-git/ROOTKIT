import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api, { registerAuthCallbacks } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const accessTokenRef = useRef(null);

  const applySession = useCallback(({ user: nextUser, accessToken: nextToken }) => {
    accessTokenRef.current = nextToken;
    setAccessToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerAuthCallbacks({
      getAccessToken: () => accessTokenRef.current,
      onSessionRefreshed: applySession,
      onAuthFailure: clearSession,
    });
  }, [applySession, clearSession]);

  const refreshSession = useCallback(async () => {
    try {
      const response = await api.post('/auth/refresh');
      const { user: refreshedUser, accessToken: refreshedToken } = response.data.data;
      applySession({ user: refreshedUser, accessToken: refreshedToken });
      return refreshedUser;
    } catch (_err) {
      clearSession();
      return null;
    }
  }, [applySession, clearSession]);

  useEffect(() => {
    let active = true;
    async function initAuth() {
      await refreshSession();
      if (active) {
        setLoading(false);
      }
    }
    initAuth();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      const { user: loggedInUser, accessToken: token } = response.data.data;
      applySession({ user: loggedInUser, accessToken: token });
      return loggedInUser;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await api.post('/auth/register', payload);
      const { user: registeredUser, accessToken: token } = response.data.data;
      applySession({ user: registeredUser, accessToken: token });
      return registeredUser;
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (_err) {
      // Clear client session even if cookie was already expired
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './useAuth.js';
import { api } from '../lib/api.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem('tm_token'));

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('tm_token');
    try {
      const data = token ? await api('/auth/me') : null;
      if (localStorage.getItem('tm_token') === token) setUser(data?.user || null);
    } catch (error) {
      if (localStorage.getItem('tm_token') !== token) return;
      if (error.status === 401) localStorage.removeItem('tm_token');
      else console.warn(error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let current = true;
    queueMicrotask(() => { if (current) refreshMe(); });
    return () => { current = false; };
  }, [refreshMe]);

  const setSession = useCallback((nextUser, token) => {
    if (token) {
      localStorage.setItem('tm_token', token);
    }
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(() => {
    api('/auth/logout', { method: 'POST' }).catch((error) => console.warn(error.message));
    localStorage.removeItem('tm_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, setSession, refreshMe, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

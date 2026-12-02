import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken, setActiveTenant } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [extra, setExtra] = useState({});
  const [ready, setReady] = useState(false);

  async function refresh() {
    if (!getToken()) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      const data = await api('/auth/me');
      setUser(data.user);
      if (data.user?.tenant_id) {
        setActiveTenant(data.user.tenant_id);
      }
      setExtra({ student: data.student, children: data.children, staff: data.staff });
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setReady(true);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    setToken(data.token);
    setUser(data.user);
    if (data.user?.tenant_id) {
      setActiveTenant(data.user.tenant_id);
    }
    await refresh();
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    setExtra({});
    setActiveTenant('1', 'hinok-academy');
  }

  return (
    <AuthContext.Provider value={{ user, extra, ready, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

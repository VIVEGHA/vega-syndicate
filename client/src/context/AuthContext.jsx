import { createContext, useContext, useEffect, useState } from 'react';
import api, { ADMIN_TOKEN_KEY, USER_TOKEN_KEY } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const userToken = localStorage.getItem(USER_TOKEN_KEY);
      const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);

      await Promise.all([
        userToken
          ? api
              .get('/auth/me')
              .then((res) => active && res.data.user?.role === 'user' && setUser(res.data.user))
              .catch(() => localStorage.removeItem(USER_TOKEN_KEY))
          : Promise.resolve(),
        adminToken
          ? api
              .get('/auth/me', { useAdminAuth: true })
              .then((res) => active && res.data.user?.role === 'admin' && setAdmin(res.data.user))
              .catch(() => localStorage.removeItem(ADMIN_TOKEN_KEY))
          : Promise.resolve()
      ]);

      if (active) setLoading(false);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  async function loginUser(email, password) {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem(USER_TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function registerUser(payload) {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem(USER_TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  function logoutUser() {
    localStorage.removeItem(USER_TOKEN_KEY);
    setUser(null);
  }

  async function loginAdmin(email, password) {
    const res = await api.post('/auth/admin/login', { email, password });
    localStorage.setItem(ADMIN_TOKEN_KEY, res.data.token);
    setAdmin(res.data.user);
    return res.data.user;
  }

  function logoutAdmin() {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdmin(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        loginUser,
        registerUser,
        logoutUser,
        loginAdmin,
        logoutAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

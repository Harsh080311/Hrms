import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('storerate_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('storerate_token'));
  const [store, setStore] = useState(() => {
    const saved = localStorage.getItem('storerate_store');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Sync session on mount
  useEffect(() => {
    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await api.me();
        setUser(data.user);
        setStore(data.store || null);
        localStorage.setItem('storerate_user', JSON.stringify(data.user));
        if (data.store) {
          localStorage.setItem('storerate_store', JSON.stringify(data.store));
        } else {
          localStorage.removeItem('storerate_store');
        }
      } catch (err) {
        console.warn('Session expired or invalid, logging out.');
        logout();
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    setUser(data.user);
    setToken(data.token);
    setStore(data.store || null);
    localStorage.setItem('storerate_token', data.token);
    localStorage.setItem('storerate_user', JSON.stringify(data.user));
    if (data.store) {
      localStorage.setItem('storerate_store', JSON.stringify(data.store));
    } else {
      localStorage.removeItem('storerate_store');
    }
    return data;
  };

  const register = async (userData) => {
    const data = await api.register(userData);
    setUser(data.user);
    setToken(data.token);
    setStore(null);
    localStorage.setItem('storerate_token', data.token);
    localStorage.setItem('storerate_user', JSON.stringify(data.user));
    localStorage.removeItem('storerate_store');
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setStore(null);
    localStorage.removeItem('storerate_token');
    localStorage.removeItem('storerate_user');
    localStorage.removeItem('storerate_store');
  };

  const changePassword = async (currentPassword, newPassword) => {
    return await api.changePassword({ currentPassword, newPassword });
  };

  const value = {
    user,
    token,
    store,
    loading,
    login,
    register,
    logout,
    changePassword,
    isAdmin: user?.role === 'ADMIN',
    isStoreOwner: user?.role === 'STORE_OWNER',
    isNormalUser: user?.role === 'USER',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

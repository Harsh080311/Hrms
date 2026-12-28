import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hrms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('hrms_token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('hrms_user', JSON.stringify(res.data));
        })
        .catch(() => {
          localStorage.removeItem('hrms_token');
          localStorage.removeItem('hrms_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('hrms_token', res.data.token);
    localStorage.setItem('hrms_user', JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('hrms_token', res.data.token);
    localStorage.setItem('hrms_user', JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isHrOrAdmin = user?.role === 'ADMIN' || user?.role === 'HR';
  const isManagerOrAbove = user?.role === 'ADMIN' || user?.role === 'HR' || user?.role === 'MANAGER';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isHrOrAdmin, isManagerOrAbove }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

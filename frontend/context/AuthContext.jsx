'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('campusloop_token') : null;
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await api.get('/auth/me');
      setUser(res.data?.data?.user || null);
    } catch {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('campusloop_token');
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) refreshUser();
    });
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedUser } = res.data.data;
    if (typeof window !== 'undefined') {
      localStorage.setItem('campusloop_token', token);
    }
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async payload => {
    const res = await api.post('/auth/register', payload);
    const { token, user: createdUser } = res.data.data;
    if (typeof window !== 'undefined') {
      localStorage.setItem('campusloop_token', token);
    }
    setUser(createdUser);
    return createdUser;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network error on logout
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('campusloop_token');
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

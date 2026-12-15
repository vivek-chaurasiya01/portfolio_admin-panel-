import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { api, getAuthToken, setAuthToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      const token = getAuthToken();
      if (!token) {
        if (active) setChecking(false);
        return;
      }

      try {
        const res = await api.auth.getProfile();
        if (active) setAdmin(res.data);
      } catch {
        setAuthToken('');
        if (active) setAdmin(null);
      } finally {
        if (active) setChecking(false);
      }
    };

    verifyToken();

    const handleUnauthorized = (e) => {
      setAuthToken('');
      setAdmin(null);
      toast.error(e.detail || 'Not authorized, please login again');
    };

    window.addEventListener('admin:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('admin:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    setAuthToken(res.token);
    setAdmin(res.data);
    return res.data;
  };

  const logout = () => {
    setAuthToken('');
    setAdmin(null);
  };

  const refreshProfile = (nextAdmin) => {
    setAdmin(nextAdmin);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin && getAuthToken()),
        checking,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

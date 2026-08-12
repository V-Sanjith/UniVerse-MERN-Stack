import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const TOKEN_KEY = 'universe_token';
const USER_KEY = 'universe_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [loading, setLoading] = useState(true);

  // On mount, verify the stored token is still valid
  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          const freshUser = res.data;
          setUser(freshUser);
          localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
        } catch (error) {
          // Token invalid / session reset — clear everything
          console.warn('[UniVerse]: Session invalid, logging out.', error?.response?.data?.message);
          _clearSession();
        }
      }
      setLoading(false);
    };
    verifySession();
  }, []);

  const _saveSession = (userToken, userData) => {
    localStorage.setItem(TOKEN_KEY, userToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
  };

  const _clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Also clear old keys from before the rename
    localStorage.removeItem('campushub_token');
    localStorage.removeItem('campushub_user');
    setToken(null);
    setUser(null);
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email: email.trim(), password });
    const { token: userToken, ...userData } = res.data;
    _saveSession(userToken, userData);
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { token: userToken, ...userData } = res.data;
    _saveSession(userToken, userData);
    return res.data;
  };

  const logout = () => {
    _clearSession();
  };

  const updateUserProfile = async (data) => {
    const res = await api.put('/auth/profile', data);
    const updated = res.data;
    setUser(updated);
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
    return updated;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

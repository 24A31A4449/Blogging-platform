// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate session from localStorage token on mount
  useEffect(() => {
    const token = localStorage.getItem('inkwell_token');
    if (!token) { setLoading(false); return; }
    api.auth.me()
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem('inkwell_token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { token, user } = await api.auth.login({ email, password });
    localStorage.setItem('inkwell_token', token);
    setUser(user);
    return user;
  }

  async function register(name, username, email, password) {
    const { token, user } = await api.auth.register({ name, username, email, password });
    localStorage.setItem('inkwell_token', token);
    setUser(user);
    return user;
  }

  function logout() {
    localStorage.removeItem('inkwell_token');
    setUser(null);
  }

  async function updateProfile(data) {
    const { user: updated } = await api.auth.updateMe(data);
    setUser(updated);
    return updated;
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

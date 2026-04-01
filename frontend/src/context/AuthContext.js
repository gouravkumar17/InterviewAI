import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const token = localStorage.getItem('token');

  if (token) {
    fetchUser();
  } else {
    setLoading(false);
  }

  // 🔥 fallback safety (prevents infinite loader)
  setTimeout(() => {
    setLoading(false);
  }, 3000);
}, []);

 const fetchUser = async () => {
  try {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
  } catch (err) {
    console.log("Auth error:", err); // 👈 ADD THIS
    localStorage.removeItem('token');
    setUser(null);
  } finally {
    setLoading(false);
  }
};

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data;
  };

  const register = async (name, email, password, skills) => {
    const { data } = await api.post('/auth/register', { name, email, password, skills });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    toast.success('Account created successfully!');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast('Logged out', { icon: '👋' });
  };

  const updateUser = (updated) => setUser(prev => ({ ...prev, ...updated }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

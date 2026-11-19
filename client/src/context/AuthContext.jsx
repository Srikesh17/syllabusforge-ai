import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEMO_SME_USER, authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('syllabusforge_demo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('syllabusforge_demo_user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('syllabusforge_demo_user');
    }
  }, [user]);

  const loginAsDemo = async () => {
    setLoading(true);
    const result = await authService.loginAsDemo();
    setUser(result.user);
    setLoading(false);
    return result;
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (name, department) => {
    setUser(prev => prev ? { ...prev, name: name || prev.name, department: department || prev.department } : null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isDemoUser: user?.isDemo || false,
        loading,
        loginAsDemo,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

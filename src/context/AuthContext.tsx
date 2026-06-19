import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session } from '../types';
import { getStoredSession, loginUser, logout as logoutService, registerUser } from '../services/authService';

interface AuthContextValue {
  session: Session | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restores the session on cold start -> persistent sessions requirement.
    getStoredSession()
      .then(setSession)
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const result = await loginUser(email, password);
    setSession(result);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const result = await registerUser(fullName, email, password);
    setSession(result);
  };

  const logout = async () => {
    await logoutService();
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

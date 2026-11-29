"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface User {
  email: string;
  name: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  user: null,
  login: () => false,
  register: () => false,
  logout: () => {},
});

const STORAGE_KEY = "dialabshm_user";
const ACCOUNTS_KEY = "dialabshm_accounts";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        setIsLoggedIn(true);
        setUser(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const getAccounts = (): Record<string, { name: string; password: string }> => {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const register = (name: string, email: string, password: string): boolean => {
    const accounts = getAccounts();
    if (accounts[email]) return false; // already exists
    accounts[email] = { name, password };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    // auto-login
    const u: User = { email, name };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setIsLoggedIn(true);
    setUser(u);
    return true;
  };

  const login = (email: string, password: string): boolean => {
    const accounts = getAccounts();
    const account = accounts[email];
    if (!account || account.password !== password) return false;
    const u: User = { email, name: account.name };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setIsLoggedIn(true);
    setUser(u);
    return true;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsLoggedIn(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

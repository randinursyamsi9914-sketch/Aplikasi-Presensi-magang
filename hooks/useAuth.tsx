
import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { User, UserRole } from '../types';
import { login as apiLogin, getInitialUsers, logout as apiLogout, addUser as apiAddUser, getUsers as apiGetUsers, deleteUser as apiDeleteUser } from '../services/mockAuthService';

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  addUser: (name: string, email: string, role: UserRole) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      getInitialUsers();
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setUsers(apiGetUsers());
    } catch (e) {
      setError('Gagal memuat data awal.');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const loggedInUser = await apiLogin(email, password);
      setUser(loggedInUser);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiLogout();
    setUser(null);
  };

  const addUser = async (name: string, email: string, role: UserRole) => {
      setError(null);
      try {
        await apiAddUser(name, email, role);
        setUsers(apiGetUsers());
      } catch (err: any) {
        setError(err.message);
        throw err;
      }
  };
  
  const deleteUser = async (userId: string) => {
      setError(null);
      try {
        await apiDeleteUser(userId);
        setUsers(apiGetUsers());
      } catch (err: any) {
        setError(err.message);
        throw err;
      }
  }

  const value = { user, users, login, logout, addUser, deleteUser, loading, error };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

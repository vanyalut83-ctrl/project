import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserWithPassword, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const register = (email: string, password: string, name: string): boolean => {
    const users: UserWithPassword[] = JSON.parse(localStorage.getItem('users') || '[]');

    if (users.find((u) => u.email === email)) {
      alert('Користувач з таким email вже існує');
      return false;
    }

    const newUser: UserWithPassword = {
      id: Date.now().toString(),
      email,
      password,
      name,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    const { password: _pw, ...publicUser } = newUser;
    localStorage.setItem('currentUser', JSON.stringify(publicUser));
    setUser(publicUser);

    return true;
  };

  const login = (email: string, password: string): boolean => {
    const users: UserWithPassword[] = JSON.parse(localStorage.getItem('users') || '[]');
    const found = users.find((u) => u.email === email && u.password === password);

    if (found) {
      const { password: _pw, ...publicUser } = found;
      localStorage.setItem('currentUser', JSON.stringify(publicUser));
      setUser(publicUser);
      return true;
    }

    alert('Невірний email або пароль');
    return false;
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};